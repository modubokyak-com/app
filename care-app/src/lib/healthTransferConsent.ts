import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "react-native";
import { getPatientId } from "./storage";

// OpenAI로 전송하는 사진과 약 이름은 범위별로 명시 동의를 받는다.
// 자체 Supabase 검색/1분 점검은 이 선택 기능의 AI 전송 동의와 구분한다.
export type HealthTransferScope = "photo-ocr" | "drug-info";

export const HEALTH_TRANSFER_CONSENT_VERSION = "2026-10-29.1";
const KEY = "care.healthTransferConsent.v1";
const ANONYMOUS_SUBJECT = "anonymous";

type ConsentEntry = { version: string; agreedAt: string };
type ConsentStore = {
  subject: string;
  scopes: Partial<Record<HealthTransferScope, ConsentEntry>>;
};

const DISCLOSURES: Record<HealthTransferScope, { title: string; message: string }> = {
  "drug-info": {
    title: "약 이름의 AI 전송 동의",
    message: [
      "전송 항목: 설명을 조회할 약 이름 (복용 중인 약에 관한 건강정보)",
      "목적: AI가 약의 일반적인 설명을 생성",
      "수신자: (주)안팜이 이용하는 Supabase Edge Function 및 OpenAI",
      "",
      "이름·이메일·복약 일정은 이 요청에 포함하지 않습니다.",
      "동의하지 않으면 약 이름을 전송하지 않으며, 일정과 알람은 계속 이용할 수 있습니다.",
    ].join("\n"),
  },
  "photo-ocr": {
    title: "약 사진 전송 동의",
    message: [
      "전송 항목: 방금 선택하거나 촬영한 약봉투·의약품 사진",
      "목적: 사진에서 약 이름과 복약 일정을 인식하고 제품명 후보 확인",
      "수신자: (주)안팜이 이용하는 Supabase 서버·Edge Function 및 OpenAI",
      "",
      "동의하지 않으면 사진을 전송하지 않습니다.",
    ].join("\n"),
  },
};

let storageChain: Promise<unknown> = Promise.resolve();
let consentGeneration = 0;
const pendingPrompts = new Map<string, Promise<boolean>>();

function locked<T>(work: () => Promise<T>): Promise<T> {
  const next = storageChain.then(work, work);
  storageChain = next.then(() => undefined, () => undefined);
  return next;
}

function parseStore(raw: string | null): ConsentStore | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<ConsentStore>;
    if (typeof value.subject !== "string" || !value.scopes || typeof value.scopes !== "object") return null;
    return { subject: value.subject, scopes: value.scopes };
  } catch {
    return null;
  }
}

async function currentSubject(): Promise<string> {
  try {
    return (await getPatientId()) ?? ANONYMOUS_SUBJECT;
  } catch {
    return ANONYMOUS_SUBJECT;
  }
}

// 남아 있는 동의 범위 목록 — 테스트와 문서가 참조한다.
export const DISCLOSURE_SCOPES: Readonly<Record<HealthTransferScope, true>> = { "photo-ocr": true, "drug-info": true };

export function healthTransferDisclosure(scope: HealthTransferScope): { title: string; message: string } {
  return DISCLOSURES[scope];
}

export async function hasHealthTransferConsent(scope: HealthTransferScope, subject?: string): Promise<boolean> {
  const expected = subject ?? await currentSubject();
  return locked(async () => {
    const store = parseStore(await AsyncStorage.getItem(KEY));
    return store?.subject === expected && store.scopes[scope]?.version === HEALTH_TRANSFER_CONSENT_VERSION;
  });
}

export async function clearHealthTransferConsents(): Promise<void> {
  consentGeneration += 1;
  await locked(() => AsyncStorage.removeItem(KEY));
}

async function rememberConsent(scope: HealthTransferScope, subject: string, generation: number): Promise<boolean> {
  return locked(async () => {
    if (generation !== consentGeneration || await currentSubject() !== subject) return false;
    const existing = parseStore(await AsyncStorage.getItem(KEY));
    const scopes = existing?.subject === subject ? existing.scopes : {};
    await AsyncStorage.setItem(KEY, JSON.stringify({
      subject,
      scopes: {
        ...scopes,
        [scope]: { version: HEALTH_TRANSFER_CONSENT_VERSION, agreedAt: new Date().toISOString() },
      },
    } satisfies ConsentStore));
    return generation === consentGeneration && await currentSubject() === subject;
  });
}

export async function requestHealthTransferConsent(scope: HealthTransferScope): Promise<boolean> {
  const subject = await currentSubject();
  const generation = consentGeneration;
  if (await hasHealthTransferConsent(scope, subject)) {
    return generation === consentGeneration && await currentSubject() === subject;
  }

  const promptKey = `${generation}:${subject}:${scope}`;
  const existing = pendingPrompts.get(promptKey);
  if (existing) return existing;

  const disclosure = healthTransferDisclosure(scope);
  const pending = new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (value: boolean) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };
    Alert.alert(disclosure.title, disclosure.message, [
      { text: "동의하지 않음", style: "cancel", onPress: () => finish(false) },
      {
        text: "동의하고 계속",
        onPress: () => { void rememberConsent(scope, subject, generation).then(finish, () => finish(false)); },
      },
    ], { cancelable: true, onDismiss: () => finish(false) });
  }).finally(() => pendingPrompts.delete(promptKey));

  pendingPrompts.set(promptKey, pending);
  return pending;
}
