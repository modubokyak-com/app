# 기술 주장과 검증 근거

기준일: 2026-11-15. 이 문서는 코드 확인, 자동 테스트, 서버·스토어 조회, 실기기 검증을 구분합니다.

## 이번 확인

| 항목 | 방법 | 결과 |
| --- | --- | --- |
| 자동 테스트 | `care-app`에서 `npm test -- --runInBand --silent` | exit 0, 53개 스위트·504개 테스트 통과 |
| 타입 검사 | `npx tsc --noEmit` | exit 0 |
| 스토어 상태 | App Store Connect API GET, 2026-11-15T14:34:22.749Z | 1.1.0 REJECTED / 연결 빌드 2 VALID / MANUAL 출시 설정 |
| 화면 | App Store Connect 등록 이미지 원본 내려받기 | 개인 이름 없는 1분 점검 화면 선별 |
| 앱 소스 버전 | 작업 트리 직접 열람 | 기존 미커밋 변경 포함. 제출 빌드와 동일하다고 판단하지 않음 |

원본 테스트·조회 로그는 로컬 `care-app/.expo/portfolio-2026-11-15-tests.log`, `portfolio-2026-11-15-types.log`, `portfolio-store-inspection.json`에 있습니다. `.expo/`는 커밋·대외 ZIP 대상이 아니므로 재검증은 위 명령을 사용합니다. 공유 가능한 결과는 [요약 JSON](verification-2026-11-15.json)에 기록했습니다.

## 주장별 코드·테스트

| 주장 | 구현 근거 | 회귀 테스트 |
| --- | --- | --- |
| 동일 슬롯 중복 기록 방지 | [records](../../care-app/src/lib/records.ts), [고유 제약](../../care-app/supabase/schema.sql) | [recordsOutbox](../../care-app/src/__tests__/recordsOutbox.test.ts) |
| 최신 변경을 지키는 영속 큐 | [intakeOutbox](../../care-app/src/lib/intakeOutbox.ts) | [intakeOutbox](../../care-app/src/__tests__/intakeOutbox.test.ts) |
| 서버 조회 중 일정 변경 보존 | [alarmSync](../../care-app/src/lib/alarmSync.ts) | [snapshot race](../../care-app/src/__tests__/alarmSyncSnapshotRace.test.ts) |
| iOS 예약 창 계획 | [iosAlarmWindow](../../care-app/src/lib/iosAlarmWindow.ts), [notifications](../../care-app/src/lib/notifications.ts) | [iosAlarmWindow](../../care-app/src/__tests__/iosAlarmWindow.test.ts) |
| 기능·계정별 AI 동의 | [healthTransferConsent](../../care-app/src/lib/healthTransferConsent.ts), [drugData](../../care-app/src/lib/drugData.ts) | [consent](../../care-app/src/__tests__/healthTransferConsent.test.ts), [drugInfoConsent](../../care-app/src/__tests__/drugInfoConsent.test.ts) |
| 카카오 세션 브리지 | [auth](../../care-app/src/lib/auth.ts), [서버 함수](../../care-app/supabase/functions/ai/index.ts) | [kakaoSessionEdge](../../care-app/src/__tests__/kakaoSessionEdge.test.ts) |
| 규칙 기반 점검 | [quickCheckServer](../../care-app/src/lib/quickCheckServer.ts), [RPC](../../care-app/supabase/migrate-quick-check-rpc.sql) | [quickCheckServer](../../care-app/src/__tests__/quickCheckServer.test.ts) |
| 고령층 UI 기준 | [tokens](../../care-app/src/theme/tokens.ts) | 토큰 정의 확인. 전 화면 접근성 수용 테스트와 다름 |

## 과거 증거와 현재 의미

- 2026-10-29 별도 임시 계정으로 가입·복약 저장·중복 upsert·접근 격리·삭제 후 접근 불가를 확인한 기록이 있습니다. 이번 테스트를 재실행한 것은 아니며 DB 물리 삭제·백업·외부 제공자 삭제까지 확인한 증거로 쓰지 않습니다.
- 2026-11-02 법인 iPhone 빌드의 식별자·서명·기기 지원 범위 검사와 업로드 기록이 있습니다. 현재 API에서도 빌드 2의 VALID·연결 상태를 재확인했습니다.
- 2026-11-03 전체 서버 라벨 검사는 RPC timeout 기록이 있습니다. 일부 직접 조회가 성공해도 전체 데이터·운영 성능이 정상이라는 결론은 내리지 않습니다.

내부 원본 경로: `docs/ios-release-2026-10-29/live-data-verification.json`, `docs/ios-release-2026-11-02/iphone-ipa-verification.json`, `docs/app-review-2026-11-03/validation-summary.json`. 운영·심사 자료 전체는 대외 배포 묶음에 포함하지 않습니다.

## 확인되지 않은 주장

제출 빌드와 현재 소스의 정확한 일치, 전 기기 알림 전달, 전 로그인 제공자 실기기 수용, 완전한 계정·캐시·외부 토큰 삭제, 의료기기 해당 여부, 원본 데이터 권리, 임상 정확도, 사용자 수·유지율·복약 개선율은 이 자료로 입증하지 않습니다.

화면에는 실제 앱 UI를 사용했지만 새로 수행한 테스트나 특정 제출 바이너리 재현이라는 의미는 없습니다. 단독 설계·개발 범위는 본인 진술을 반영했습니다.
