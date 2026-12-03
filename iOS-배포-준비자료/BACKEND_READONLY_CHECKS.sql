-- Supabase SQL Editor: 프로젝트 atzosfqrzsfrveympcfj 확인 후 관리자만 실행.
-- 각 블록은 독립 조회. 운영 환자 행/비밀키를 조회하지 않는다.
-- 없는 확장/테이블은 오류로 남기며 생성하거나 마이그레이션하지 않는다.
-- purge_usage_stats() 실행, cron.schedule, DELETE/UPDATE를 추가하지 않는다.

-- 1. 운영 RLS 상태 및 정책 (실제 저장 행 없이 정의만 확인)
select c.relname, c.relrowsecurity, c.relforcerowsecurity
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname in
('patients','schedules','intake_records','quick_check_results','alarm_events','voice_guide_events');
select tablename, policyname, roles, cmd, qual, with_check
from pg_policies where schemaname='public' and tablename in
('patients','schedules','intake_records','quick_check_results','alarm_events','voice_guide_events')
order by tablename, policyname;

-- 2. 계정 삭제 cascade 및 슬롯 중복 방지: FK/unique 제약 정의
select conrelid::regclass as table_name, conname, contype, pg_get_constraintdef(oid) as definition
from pg_constraint where conrelid in
('public.patients'::regclass,'public.schedules'::regclass,'public.intake_records'::regclass,
'public.quick_check_results'::regclass,'public.alarm_events'::regclass)
order by table_name, conname;

-- 3. 함수 정의: 호출하지 않음. 실제 delete 경로와 90일 기준 대조
select p.proname, pg_get_functiondef(p.oid) as definition
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in ('delete_my_account','purge_usage_stats');

-- 4. 자동 삭제 활성/일정과 최근 성공 여부. 웹 통계 보관은 별도 작업도 확인
select jobid, jobname, schedule, active from cron.job
where jobname ilike '%purge%' or jobname ilike '%retention%';
select d.jobid, d.status, d.start_time, d.end_time
from cron.job_run_details d join cron.job j on j.jobid=d.jobid
where j.jobname='purge-usage-stats' order by d.start_time desc limit 10;

-- 5. 과거 전화번호 필드가 남아 있는지 정의만 확인 (값은 조회하지 않음)
select column_name, data_type from information_schema.columns
where table_schema='public' and table_name='patients' and column_name='phone';

-- 결과 판단: 파일에 90일 삭제 SQL이 있다는 것만으로 운영 성공으로 표시하지 않는다.
-- 기존 개인 빌드 정책을 즉시 lockdown으로 바꾸지 않는다. RLS 전환은 별도 호환 검토가 필요하다.
