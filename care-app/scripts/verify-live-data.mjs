// 전용 임시 계정 두 개의 가상 데이터만 만들고 finally에서 계정을 삭제한다.
// 토큰/비밀번호/기존 사용자 데이터는 출력하거나 파일에 저장하지 않는다.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const { extra } = JSON.parse(readFileSync(new URL("../app.json", import.meta.url), "utf8")).expo;
const makeClient = () => createClient(extra.supabaseUrl, extra.supabaseAnonKey, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});
const results = [];
const accounts = [];
const check = (label, details = {}) => {
  results.push({ label, status: "PASS", ...details });
  console.log(`PASS ${label}`);
};
const value = ({ data, error }) => { if (error) throw error; return data; };
let failed = false;

try {
  const anon = makeClient();
  const absentId = randomUUID();
  for (const table of ["patients", "schedules", "intake_records", "quick_check_results", "alarm_events"]) {
    const { data, error } = await anon.from(table).select("id").eq("id", absentId);
    assert.ok(error || data?.length === 0);
    check(`익명 ${table}: 임의 ID 조회에서 사용자 행 미노출`, { denied: !!error });
  }
  const findings = value(await anon.rpc("quick_check_v1", {
    p_names: ["철분", "갑상선약"], p_age: null, p_conditions: [],
  }));
  assert.ok(findings.findings.some((item) => item.code === "iron_levothyroxine_absorption"));
  check("로그인 전 점검 RPC: 철분+갑상선약 규칙 응답");

  for (let i = 0; i < 2; i++) {
    const client = makeClient();
    const email = `qa-release-${randomUUID()}@example.com`;
    const password = `${randomUUID()}Aa!9`;
    const signed = value(await client.auth.signUp({ email, password }));
    if (signed.user) accounts.push({ client, userId: signed.user.id });
    // 확인 메일 설정이 켜져 있으면 자동 로그인 검증과 안전한 자체 삭제가 불가능하다.
    assert.ok(signed.session && signed.user, "가입 세션이 없습니다. autoconfirm 설정 확인이 필요합니다.");
    value(await client.auth.signInWithPassword({ email, password }));
    check(`임시 계정 ${i + 1}: 이메일 가입/로그인`);
    const patient = value(await client.from("patients").insert({
      name: "배포검증용 가상 사용자", user_id: signed.user.id,
      consent: { version: "release-qa-2026-10-29", terms: true, privacy: true, sensitive: true, agreedAt: new Date().toISOString() },
    }).select("id").single());
    accounts[i].patientId = patient.id;
  }

  const [owner, other] = accounts;
  const schedule = value(await owner.client.from("schedules").insert({
    patient_id: owner.patientId, medicine_name: "배포검증 가상약 (실제 약 아님)",
    time_of_day: "morning", hour: 9, minute: 0, repeat_days: [], dose_amount: "테스트", active: true,
  }).select("id,repeat_days").single());
  assert.deepEqual(schedule.repeat_days, []);
  check("복약 일정 저장: 매일 repeat_days=[] 보존");
  for (const status of ["completed", "skipped"]) {
    value(await owner.client.from("intake_records").upsert({
      patient_id: owner.patientId, schedule_id: schedule.id,
      scheduled_for: "2026-10-29T00:00:00.000Z", status, response_method: "버튼",
      responded_at: new Date().toISOString(),
    }, { onConflict: "schedule_id,scheduled_for" }));
  }
  const records = value(await owner.client.from("intake_records").select("id,status")
    .eq("schedule_id", schedule.id));
  assert.equal(records.length, 1);
  assert.equal(records[0].status, "skipped");
  check("복약 기록 upsert: 동일 슬롯 2회 응답 후 1행/최신 상태");

  value(await owner.client.from("quick_check_results").insert({
    patient_id: owner.patientId, items: { names: ["가상약"], profile: {} }, findings: [],
  }));
  value(await owner.client.from("alarm_events").insert({
    patient_id: owner.patientId, schedule_id: schedule.id,
    scheduled_for: "2026-10-29T00:00:00.000Z", event_type: "skipped", method: "버튼",
  }));
  check("점검 결과/알람 이벤트 저장");

  for (const table of ["patients", "schedules", "intake_records", "quick_check_results", "alarm_events"]) {
    const filter = table === "patients" ? "id" : "patient_id";
    const anonymous = await anon.from(table).select("id").eq(filter, owner.patientId);
    assert.ok(anonymous.error || anonymous.data?.length === 0, "익명 요청에 실제 테스트 행이 노출됐습니다.");
    check(`익명 ${table}: 존재하는 테스트 데이터 조회 차단`, { denied: !!anonymous.error });
    const data = value(await other.client.from(table).select("id").eq(filter, owner.patientId));
    assert.equal(data.length, 0);
    check(`다른 계정의 ${table} 조회 차단`);
  }
  const foreignWrite = await other.client.from("schedules").insert({
    patient_id: owner.patientId, medicine_name: "잘못된 소유자 테스트", time_of_day: "morning",
    hour: 9, minute: 0, repeat_days: [],
  });
  assert.ok(foreignWrite.error, "다른 환자에게 일정 쓰기가 허용됐습니다.");
  check("다른 계정의 환자 ID로 일정 쓰기 차단");

  value(await owner.client.rpc("delete_my_account"));
  owner.deleted = true;
  for (const table of ["patients", "schedules", "intake_records", "quick_check_results", "alarm_events"]) {
    const filter = table === "patients" ? "id" : "patient_id";
    const data = value(await owner.client.from(table).select("id").eq(filter, owner.patientId));
    assert.equal(data.length, 0);
  }
  const deletedUser = await owner.client.auth.getUser();
  assert.ok(deletedUser.error || !deletedUser.data.user);
  check("계정 삭제 후 로그인 사용자 소멸/본인 데이터 접근 불가", {
    limitation: "직접 DB 관리자 조회 권한 없이 물리적 cascade 삭제와 RLS 비노출을 구별하지 못함",
  });
} catch (error) {
  failed = true;
  const message = typeof error?.message === "string" ? error.message : "검증 실패";
  results.push({ label: "실행", status: "FAIL", message });
  console.error(`FAIL ${message}`);
} finally {
  for (const [index, account] of accounts.entries()) {
    if (account.deleted) continue;
    const { error } = await account.client.rpc("delete_my_account");
    if (error) {
      failed = true;
      results.push({ label: `임시 계정 ${index + 1} 정리`, status: "FAIL", userId: account.userId, message: error.message });
      console.error(`FAIL 임시 계정 ${index + 1} 정리: 관리자 확인 필요`);
    } else {
      check(`임시 계정 ${index + 1} 정리 완료`);
    }
  }
  const reportPath = process.argv[2];
  if (reportPath) writeFileSync(reportPath, JSON.stringify({
    checkedAt: new Date().toISOString(), project: new URL(extra.supabaseUrl).hostname,
    results, passed: !failed,
  }, null, 2));
}
if (failed) process.exitCode = 1;
