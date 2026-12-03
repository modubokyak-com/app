-- 프로젝트 atzosfqrzsfrveympcfj의 권한 있는 관리자만, 검토 후 블록별 실행.
-- 개인정보·API 키·인증 행·책 원문 인용은 조회하지 않는다. 서버를 수정하지 않는다.
-- 로컬 docs/data-spec.md의 설계에 따른 조회안. 운영 스키마가 다르면 오류를 보고하고 수정하지 않는다.

-- 규칙별 인용 목록/승인 상태(영업비밀/서지 링크 공개 범위는 담당자가 검토)
select r.id, r.code, r.is_active, r.review_status,
       e.source_type, e.citation, e.locator, e.url, re.relation
from interaction.interaction_rule r
left join interaction.rule_evidence re on re.rule_id=r.id
left join interaction.evidence e on e.id=re.evidence_id
where r.is_active
order by r.id, e.id;

-- 서버 RPC/계정 삭제 정의를 실행하지 않고 읽기
select n.nspname, p.proname, pg_get_functiondef(p.oid) as definition
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in ('quick_check_v1','delete_my_account');

-- cascade/슬롯 중복 방지 제약 정의
select conrelid::regclass as table_name, conname, pg_get_constraintdef(oid) as definition
from pg_constraint
where conrelid in ('public.patients'::regclass,'public.schedules'::regclass,
 'public.intake_records'::regclass,'public.quick_check_results'::regclass,'public.alarm_events'::regclass)
order by table_name, conname;

-- 90일 purge 함수 실행 금지. 예약/실행 상태만 확인.
select jobid, jobname, schedule, active from cron.job where jobname='purge-usage-stats';
select d.jobid, d.status, d.start_time, d.end_time
from cron.job_run_details d join cron.job j on j.jobid=d.jobid
where j.jobname='purge-usage-stats' order by d.start_time desc limit 10;
