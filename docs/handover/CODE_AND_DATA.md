# 코드·데이터 지도

## 화면에서 코드 찾기

모든 화면 경로는 `care-app/src/screens/` 기준입니다. 문구·네비게이션은 실제 현재 앱에서도 확인하세요.

| 기능 | 화면 | 주요 모듈 |
| --- | --- | --- |
| 소개·로그인 | IntroScreen, LoginScreen, EmailLoginScreen, ConsentScreen | auth, authHelpers, account |
| 1분 점검 | QuickCheckInput/Analyzing/ResultScreen | quickCheckServer, quickCheckRules, conditionAliases |
| 저장 결과 | QuickCheckHistoryScreen | quickCheckHistory, quickCheckHydration |
| 약장·등록 | CabinetScreen, RegisterMethodScreen, ButtonRegisterScreen, MedicineSearchScreen | medStore, medicineIdentity, drugData |
| 사진 등록 | OcrRegisterScreen | ocr, parse, healthTransferConsent |
| 약 설명 | MedicineDetailScreen | drugData, healthTransferConsent |
| 시간·알림 | DoseTimeScreen, AlarmPromptScreen, AlarmScreen, SnoozePickerScreen | notifications, alarmSync, localAlarmSchedules, iosAlarmWindow, snooze |
| 복약 기록 | RecordScreen | records, intakeOutbox, adherence |
| 계정·삭제 | SettingsScreen, AccountScreen, PrivacyScreen | account, storage, logoutSafety |

`voice*` 파일이나 과거 설계의 이름을 보고 음성 기능을 다시 연결하지 않습니다. 현재 제품은 화면 터치 입력·알람 소리만 사용합니다. 보호자 역할도 없습니다.

## 읽으면 좋은 순서

1. `care-app/App.tsx`에서 앱 진입·상태 초기화·네비게이션 연결을 확인합니다.
2. `src/lib/auth.ts`, `account.ts`, `supabase.ts`에서 세션·환자 소유 관계를 확인합니다.
3. `medStore.ts` → `alarmSync.ts` → `notifications.ts`로 저장과 예약을 따라갑니다.
4. `records.ts` → `intakeOutbox.ts`와 테스트로 입력·재전송·확인 응답을 확인합니다.
5. `quickCheckServer.ts`, `supabase/migrate-quick-check-rpc.sql`, `docs/data-spec.md`로 점검을 확인합니다.
6. `healthTransferConsent.ts` → `drugData.ts`/`ocr.ts` → `supabase/functions/ai/index.ts`로 AI 전송을 확인합니다.

## 데이터 불변 조건

| 조건 | 의미 | 변경 시 확인 |
| --- | --- | --- |
| `repeat_days=[]` | 매일 | 문자열 정규화, 요일 정렬·중복 제거, 다음 복용 계산 |
| `unique(schedule_id, scheduled_for)` | 같은 슬롯의 중복 행 방지 | 모든 기록 쓰기가 upsert인지 확인 |
| `patients.user_id` | Auth 사용자와 본인 환자 연결 | 계정 전환·삭제·RLS·서버 함수 |
| Outbox 계정+슬롯+토큰 | 최신 입력 보존 | 늦은 ack, logout 중 flush, 다른 계정 입력 |
| 로컬 알림 revision | 서버 조회 중 변경 보존 | 추가·삭제·정상 빈 응답·조회 실패 |
| AI 기능별 동의·generation | 기능·계정 경계 | 동의 거부·저장 실패·늦은 응답 |

DB의 주요 관계는 Auth 사용자 → patients → schedules/intake_records/quick_check_results입니다. 초기 `schema.sql`에는 과거 필드가 남아 있을 수 있습니다. 파일 하나만 현재 DB 전체 스키마라고 간주하지 말고 [data-spec](../data-spec.md), 개별 migration, 읽기 전용 운영 조회를 대조합니다.

## SQL·데이터 적재

`care-app/supabase/`에는 초기 스키마와 여러 시점의 수동 migration이 있습니다. 파일명순 일괄 실행용 마이그레이션 체계가 아닙니다. 현재 적용 여부를 확인한 뒤 개발 DB에서 의존성과 롤백 방안을 검토합니다.

특히 `migrate-auth-1-additive.sql`은 기존 앱 호환 정책 추가, `migrate-auth-2-lockdown.sql`은 기존 anon 정책 제거 단계입니다. '출시했겠지'라고 가정해 2단계를 실행하지 않습니다. 옛 빌드 호환과 실제 운영 정책을 먼저 확인해야 합니다.

데이터 준비·적재 도구는 `scripts/prepare-drug-data.mjs`, `load-drug-data.mjs`, 서버 별칭 검사는 `check-server-labels.mjs`입니다. 적재 도구는 운영 DB를 변경할 수 있으므로 대상·원본 판본·사용 권한·중복 처리·건수를 확인한 뒤 별도 승인 범위에서 사용합니다.

## 외부 호출 지도

| 서비스 | 경로·역할 | 데이터·인계 확인 |
| --- | --- | --- |
| Supabase | Auth·REST/RPC·Edge | 인증·프로필·동의·일정·기록·이벤트. RLS/보관/삭제 실제 상태 |
| Apple | 로그인 | ID token·nonce. Bundle ID/audience·키·팀 |
| 카카오+Vercel 콜백 | 직접 OAuth·인가 코드 교환 | 회원 식별·닉네임·코드. Redirect URI와 콘솔 설정 |
| OpenAI | Edge `ocr`, `druginfo` 등 | 선택 사진·약 이름, 동의·모델·운영 조직 보관 설정 |
| 한국 의약품 참조 데이터 | 서버 사전 적재·규칙 | HIRA ATC, MFDS DUR, 식품안전나라 I0030/I2710의 실제 원본·판본·이용 권한 |
| Notifee/OS | 기기 로컬 알림 | 서버 푸시와 구분. 기기 권한·예약 수 |
| Expo | 빌드·업데이트 | 프로젝트·channel·runtime·업데이트/설치 오류 메타데이터 |

서버에는 옛 빌드용 `kakao-login`, 현재 앱 미호출 `tts` 등의 코드가 남아 있습니다. 미사용으로 보인다는 이유로 즉시 삭제하지 말고 기존 바이너리 호환을 검토합니다.
