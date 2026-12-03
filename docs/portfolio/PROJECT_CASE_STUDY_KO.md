# 모두의 복약 — 복약 기록과 알림의 일관성 설계

## 프로젝트·담당 범위

약·영양제 일정과 기록을 관리하고 선택한 조합을 점검하는 한국어 모바일 앱입니다. 특히 고령층이 복잡한 설정과 반복 입력 없이 핵심 기능에 접근하도록 설계했습니다.

기획, 요구사항, UX/UI, 앱 아키텍처, React Native 구현, Supabase 데이터·인증·함수, 테스트, 법인 iOS 빌드·심사 대응을 단독 수행했습니다. 이 기여도는 설계·개발 범위이며 외부 의약품 자료의 원저작권이나 의료 자격을 뜻하지 않습니다.

## 문제를 기능으로 바꾸기

| 문제 | 결정 | 구현 |
| --- | --- | --- |
| 가입 전에는 앱 가치를 경험하기 어려움 | 점검은 비로그인, 저장·알림부터 로그인 | QuickCheck, Login/Consent 화면 |
| 작은 글자·입력 부담 | 큰 글자·버튼, 선택형 입력, 수동 등록 대안 | 디자인 토큰, 약 선택·등록·시간 화면 |
| 통신 실패·재탭의 기록 유실·중복 | 영속 Outbox + DB 고유 제약 | intakeOutbox, records, schema |
| 지연된 서버 응답이 최신 일정을 덮어씀 | 계정·로컬 revision 비교 | alarmSync |
| 사용자가 의도하지 않은 AI 전송 | 명시적 버튼 + 기능별 동의 | healthTransferConsent, drugData |
| 미지원 입력을 정상 점검으로 오해 | 미해석·데이터 공백을 표시 | quickCheckServer, 서버 검사 |

## 아키텍처

화면은 `src/screens/`, 도메인 로직은 `src/lib/`에 배치했습니다. Supabase는 Auth·PostgreSQL·RLS·RPC·Edge Function을 담당하며 기기에는 세션·동의·알림 스냅샷·미전송 복약 변경을 보관합니다.

```mermaid
sequenceDiagram
  participant U as 사용자
  participant A as 앱
  participant Q as 계정별 Outbox
  participant S as Supabase
  U->>A: 복용 상태 선택
  A->>Q: 최신 변경과 항목 토큰 영속화
  A->>S: 복약 슬롯 upsert
  alt 네트워크 실패
    S--xA: 요청 실패
    A->>Q: 보관 후 재전송
  else 저장 성공
    S-->>A: 성공 응답
    A->>Q: 동일 계정·슬롯·토큰만 확인 처리
  end
```

Auth 사용자와 `patients.user_id`를 연결하고 인증·내 환자·로그아웃·삭제를 `auth.ts`, `account.ts`에 모았습니다. 운영 RLS 배포 상태는 소스만으로 확정하지 않습니다.

## 1. 재탭·재전송과 늦은 응답에서도 기록 보존

**문제:** 같은 복약 알림을 다시 누르거나 요청을 재전송하면 중복 행이 생길 수 있습니다. 저장 성공 응답이 늦는 동안 사용자가 다시 변경하면 오래된 응답이 최신 작업을 지울 수도 있습니다.

**해결:** `(schedule_id, scheduled_for)` 고유 제약과 upsert로 복약 슬롯을 단일 행으로 유지합니다. Outbox는 환자 소유자·슬롯 키·항목 토큰을 기록하고 동일 슬롯의 최신 변경으로 교체합니다. 성공 응답은 계정·키·토큰이 일치하는 항목만 제거하며 저장소 read-modify-write도 직렬화합니다.

근거: [records.ts](../../care-app/src/lib/records.ts), [intakeOutbox.ts](../../care-app/src/lib/intakeOutbox.ts), [schema.sql](../../care-app/supabase/schema.sql). 회귀 테스트: [Outbox](../../care-app/src/__tests__/intakeOutbox.test.ts), [기록 전송](../../care-app/src/__tests__/recordsOutbox.test.ts), [로그아웃 경계](../../care-app/src/__tests__/logoutSafety.test.ts).

**범위:** 복약 변경의 오프라인 보관을 지원합니다. 서버 의존 점검까지 앱 전체가 오프라인인 것은 아닙니다.

## 2. 서버 조회 중 추가·삭제한 일정 보존

**문제:** 서버 조회 중 약을 추가·삭제하면 뒤늦은 응답이 새 로컬 일정을 덮어쓸 수 있습니다.

**해결:** 조회 전 로컬 revision을 읽고 적용 시 같은 revision인지 비교합니다. 변경이 있으면 최신 로컬 일정으로 예약합니다. 정상 빈 응답과 조회 실패를 구분하고 실패 시 같은 계정의 캐시만 사용합니다.

근거: [alarmSync.ts](../../care-app/src/lib/alarmSync.ts), [localAlarmSchedules.ts](../../care-app/src/lib/localAlarmSchedules.ts). 테스트: [스냅샷 경쟁 상태](../../care-app/src/__tests__/alarmSyncSnapshotRace.test.ts), [로컬 동기화](../../care-app/src/__tests__/alarmSyncLocal.test.ts).

**배운 점:** 응답의 성공과 최신성은 별개입니다. 결과를 적용하는 시점에도 유효성을 확인해야 합니다.

## 3. 플랫폼별 제약을 반영한 로컬 알림

**문제:** OS는 예약 개수·백그라운드 실행·정확한 알람 권한에 제약이 있습니다.

**해결:** Notifee를 알림 계층에 모으고 iOS는 48시간 창 안에서 남은 예약 개수를 고려합니다. 기본 알림과 추가 알림이 최초 시각에 중복되지 않도록 순수 계획 함수를 분리했습니다. Android는 정확한 알람 허용 상태를 조회해 일반 트리거 대안을 선택합니다.

근거: [notifications.ts](../../care-app/src/lib/notifications.ts), [iosAlarmWindow.ts](../../care-app/src/lib/iosAlarmWindow.ts), [네이티브 플러그인](../../care-app/plugins/withAlarmReceiver.js). 테스트: [iOS 예약 계획](../../care-app/src/__tests__/iosAlarmWindow.test.ts), [알림 응답](../../care-app/src/__tests__/alarmResponse.test.ts).

**한계:** OS 집중 모드·무음·장기간 미실행·시간대 이동은 별도 실기기 검증 대상입니다. 알림 전달률 100%를 주장하지 않습니다.

## 4. AI 전송 동의의 기능·계정 경계

**문제:** 상세 화면 진입이 AI 호출과 결합되면 의도하지 않은 전송이 발생합니다. 동의창이 열린 동안 계정이 바뀌면 늦은 동의가 새 계정에 적용될 위험도 있습니다.

**해결:** 약 설명은 버튼으로 요청하고 호출 함수에서도 동의를 확인합니다. `photo-ocr`, `drug-info`를 구분하고 계정·버전별로 저장합니다. 동의 처리 전후 계정과 generation을 확인해 거부·저장 실패·계정 변경 시 전송을 차단합니다.

근거: [healthTransferConsent.ts](../../care-app/src/lib/healthTransferConsent.ts), [drugData.ts](../../care-app/src/lib/drugData.ts), [MedicineDetailScreen.tsx](../../care-app/src/screens/MedicineDetailScreen.tsx). 테스트: [동의 경계](../../care-app/src/__tests__/healthTransferConsent.test.ts), [약 설명 전송](../../care-app/src/__tests__/drugInfoConsent.test.ts).

**한계:** 현재 개발 소스의 로직 검증입니다. 제출 바이너리와의 완전한 매핑·서버 보관·OpenAI 운영 설정까지 검증했다는 의미는 아닙니다.

## 5. 외부 인증 권한 제약에 맞춘 세션 통합

카카오 이메일 권한 제약에 대응해 닉네임 범위의 직접 OAuth를 사용했습니다. 앱이 받은 인가 코드를 엣지 함수가 교환해 카카오 회원에 대응하는 Supabase 계정과 세션을 제공합니다. Apple은 ID token, 이메일은 비밀번호 인증을 이용하며 이후 동일한 환자 소유 모델을 사용합니다.

카카오 중계 주소는 로그인 경로의 일부이므로 회사 사이트 이전과 별개로 유지합니다. 근거: [auth.ts](../../care-app/src/lib/auth.ts), [account.ts](../../care-app/src/lib/account.ts), [Edge Function](../../care-app/supabase/functions/ai/index.ts), [카카오 세션 테스트](../../care-app/src/__tests__/kakaoSessionEdge.test.ts).

## 6. 조합 점검과 생성형 설명 분리

점검은 PostgreSQL RPC·참조 데이터·규칙에 기반합니다. AI는 선택적 사진 추출·약 설명에 사용합니다. 미해석 입력과 데이터 공백은 별도로 드러내며 AI가 임의 결과로 메우지 않습니다.

근거: [quickCheckServer.ts](../../care-app/src/lib/quickCheckServer.ts), [점검 RPC](../../care-app/supabase/migrate-quick-check-rpc.sql), [서버 라벨 검사](../../care-app/scripts/check-server-labels.mjs), [데이터 설계](../data-spec.md).

한국 제품 중심이며 해외 제품·모든 입력을 포괄하지 않습니다. 원본 판본·이용 조건·가공 및 재배포 권리·규칙 검수 기록은 확보 과제이며 의료기기 분류도 임의로 단정하지 않습니다.

## 검증·배포 결과

| 구분 | 결과 | 범위 |
| --- | --- | --- |
| 현재 코드 | 2026-11-15, 53개 스위트·504개 통과, 타입 검사 exit 0 | 로직·타입 검증 |
| 법인 iOS | 1.1.0 (2), 빌드 처리 VALID | 업로드·처리 완료 |
| 스토어 버전 | 2026-11-15 조회 REJECTED | 심사 보완, 출시 전 |
| 제출 소스 | 정확한 커밋 매핑 미확보 | 현재 테스트를 제출 바이너리 검증으로 혼용하지 않음 |
| 서버 전체 검사 | 이번 미실행, 과거 RPC timeout | 전체 서버 정상으로 표시하지 않음 |
| 실기기 수용 테스트 | 추가 증빙 필요 | 자동 테스트와 구분 |

세부 근거는 [EVIDENCE.md](EVIDENCE.md)에 있습니다. 사용자 수·사업 성과·개선 비율은 측정하지 않아 넣지 않았습니다.

## 회고·후속 과제

우선순위는 실기기 로그인·알림·삭제 확인, RPC timeout·데이터 공백 점검, 원본 데이터 권리 증빙, 제출 소스와 아티팩트 식별 체계입니다.

핵심 설계 기준은 사용자의 마지막 선택이 통신 실패와 계정 전환 뒤에도 보존되는가였습니다. DB 고유 제약만으로 큐의 늦은 응답 문제를, 계정 확인만으로 조회 중 변경 문제를 해결할 수 없습니다. 고유 제약·큐 토큰·로컬 revision·동의 generation을 필요한 경계에 각각 배치했습니다.
