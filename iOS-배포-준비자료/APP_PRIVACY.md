# 법인 iOS 앱의 데이터 처리 및 App Privacy 입력 근거

대상: `com.ahnpharm.modubokyak` / AhnPharm Inc. / Team `8C8C8SZG55` / ASC `6828423179`.
2026-10-30 보완. 사용자가 App Store Connect에 6종 초안을 저장한 상태이며, 이번에는 세부 입력안을 APP_PRIVACY_DECISIONS.md로 작성했다. 직접 게시하지 않았다. 현재 진행 결과는 READINESS_RESULT_2026-10-30.md를 우선한다.

## 데이터 목록

Apple의 데이터 유형은 현재 설문 명칭에 맞춰 선택한다. ‘추적 안 함’은 광고 등 다른 회사의 앱/웹 데이터와 결합하는 tracking이 없다는 뜻이며, 서버 로그를 전혀 수집하지 않는다는 뜻은 아니다.

| 처리 항목 | 수신자/저장 위치 | 목적 및 App Privacy 후보 | 계정 연결/확인 수준 |
|---|---|---|---|
| 직접 입력한 이름·동의 버전/시각 | Supabase `patients`; 기기의 이름/환자 ID 캐시 | 이름, 기타 사용자 콘텐츠 / 앱 기능 | 사용자 연결. 임시 계정으로 생성·조회 검증 |
| 이메일·비밀번호 | Supabase Auth; 기기에는 인증 세션 AsyncStorage | 이메일 주소, 사용자 ID / 계정 기능 | 사용자 연결. 가입/로그인/삭제 API 검증. 비밀번호는 Auth의 인증 처리이며 분석/AI로 보내지 않음 |
| 카카오 회원번호·닉네임·인가 코드 | Kakao → 중계 웹 → Supabase Edge Function/Auth | 사용자 ID, 이름 / 계정 기능 | 사용자 연결. 로컬 코드 확인. 실제 카카오 인증은 미실행 |
| Apple 회원 식별값·ID 토큰·허용한 이름 | Apple → 앱 → Supabase Auth; 이름을 user metadata에도 반영 | 사용자 ID, 이름 / 계정 기능 | 사용자 연결. 실제 법인 앱 로그인 미실행. 요청 scope가 FULL_NAME뿐이어도 토큰/기존 인증 계정에 이메일이 있을 가능성은 별도 확인 필요 |
| 약 이름·복용 시각·반복 요일·용량 | Supabase `schedules`; 기기 알람 일정 사본 | 건강 정보 / 앱 기능 | 사용자 연결. 실제 일정 저장 및 다른 계정/익명 조회 차단 검증 |
| 복용/미루기/건너뜀·예정/응답 시각 | Supabase `intake_records`; 기기 미전송 outbox | 건강 정보, 제품 상호작용 / 앱 기능 | 사용자 연결. 동일 슬롯 upsert 2회 후 1행·최신 상태 검증 |
| 1분 점검의 약/영양제·연령대·건강 상태 | Supabase `quick_check_v1` RPC, 기기 점검 초안 | 건강 정보 및 연령 관련 해당 설문 / 앱 기능 | 로그인 전에도 서버 전송. 로그인 후 저장하면 `quick_check_results`에서 사용자 연결. RPC 및 저장 API 확인 |
| 점검 결과 | Supabase `quick_check_results`; 기기 초안 | 건강 정보 / 앱 기능 | 사용자 연결. 실제 생성/격리 검증 |
| 약봉투/의약품 사진(Base64) | Supabase Edge Function `?op=ocr` → OpenAI | 사진 또는 비디오, 건강 정보 / 앱 기능 | 선택 기능·사진 전송 동의. 사진에 이름/처방전 내용이 포함될 수 있음. 코드에는 원본 사진 DB/Storage 저장 호출 없음. 제공자 로그/보관까지 ‘미수집’이라고 단정하지 않음 |
| AI 약 설명용 약 이름 | Supabase Edge Function `?op=druginfo` → OpenAI | 건강 정보 또는 해당 사용자 콘텐츠 / 앱 기능 | 새 코드에서는 버튼 선택 및 별도 `drug-info` 동의 후 전송. body는 `{name}` 한 항목, 인증은 공개 키. 이름 자체가 건강정보일 수 있으므로 계정 ID 미전송만으로 ‘사용자 연결 안 됨’ 확정 금지 |
| 사진/약 이름의 전송 동의 버전·시각 | 기기의 계정별·범위별 AsyncStorage | 로컬 동의 상태 / 앱 기능 | 서버 전송 코드 없음. 로그아웃/계정 전환/삭제 시 초기화. 오래된 동의 버전 재사용 안 함 |
| 알람 발생·응답·설정 완료 로그 | Supabase `alarm_events`, `voice_guide_events` | 제품 상호작용 / 분석 및 기능 개선 | alarm_events는 환자/일정 연결. voice_guide_events는 코드상 사용자 ID 없이 단계/횟수만 전송. 이름은 과거 호환이며 음성을 수집하지 않음 |
| 업데이트 설치별 식별값·직전 실행 오류 정보 | Expo Updates 서버 | 식별자(기기 ID 해당 여부 확인), 충돌/기타 진단 / 앱 기능·분석 | SDK 및 설정 근거. 실제 iOS 네트워크 캡처/Expo 서버 설정 미검증. 설치 ID가 광고 ID라는 뜻은 아님 |
| 제품 검색어·성분/금기 조회값 | Supabase 참조 테이블/Data API; 기기 약 구분·성분 캐시 | 검색 기록/건강 정보 등 실제 보관 방식에 맞춰 판단 / 앱 기능 | API 조회 코드 확인. 일괄 ‘보관 안 함’ 선언 불가. 기기 약 이름 캐시는 계정과 별개 키에 남을 수 있음 |
| IP·요청 메타데이터·서비스 로그 | Supabase/인증 제공자/Expo/OpenAI 등의 인프라 | 실제 제공자 설정에 따라 진단/기타 항목 검토 | 관리자 로그와 보관 지역/기간 미확인. 저장/보관 기간을 임의 확정하지 않음 |

## 새 코드에서 해결한 AI 전송 문제

- 이전: 약 상세 화면 진입 → `fetchDrugInfo(name)` 자동 실행 → Edge Function → OpenAI. 사진 전송 동의만 있고 약 이름용 동의는 없었음.
- 수정: 화면 진입 시 AI 요청 제거 → `AI 약 설명 보기` 버튼 → 수신자·항목·목적·거절 시 영향 설명 → 동의 저장 성공 후 네트워크 요청.
- 호출부를 우회하지 못하도록 `drugData.ts`의 `fetchDrugInfo` 자체에도 동의 게이트를 둠.
- 사진 동의로 약 이름 동의를 대신하지 않음. 동의 거절/보류/저장 실패 때 fetch가 호출되지 않는 회귀 테스트 통과.
- 동의창이 열린 동안 계정 전환/로그아웃하면 늦게 누른 동의를 무효화. 계정·범위별 재사용 및 정리 테스트 통과.
- 서버/빈 응답/네트워크 오류는 화면의 한국어 Alert 및 버튼 재시도로 연결.
- 이 변경은 **새 앱 클라이언트**의 전송 동작을 고친 것이다. 기존 개인 빌드나 배포된 Edge Function에 서버 차원의 동의 증빙 강제를 추가했다고 주장하지 않는다.

## 실제 검증 결과와 한계

- `live-data-verification.json`: 전용 임시 계정 두 개에 가상 데이터만 생성해 API 검증, 종료 시 계정 정리 완료. 기존 환자 데이터를 열람하지 않았다.
- 실제 확인: 이메일 가입/로그인, 환자/동의 행 생성, 일정과 `repeat_days=[]`, 복약 기록 중복 방지, 점검 결과/알람 로그 저장, 존재하는 테스트 데이터에 대한 익명 및 다른 계정 접근 차단, 다른 환자 ID로 일정 쓰기 차단, 계정 삭제 후 로그인 사용자 소멸 및 데이터 접근 불가.
- 직접 관리자 DB 조회 권한이 없어 물리적 cascade 삭제와 RLS 비노출은 구별하지 못했다. 백업·서비스 로그·외부 제공자 데이터 삭제까지 검증한 것은 아니다.
- 연결된 Supabase 플러그인의 프로젝트 목록은 비어 있었다. 따라서 관리 설정·로그·현재 RLS SQL·보관 정책/pg_cron·배포 Edge Function 소스를 관리자 권한으로 대조하지 못했다. 앱과 동일한 공개 API로 검증했다.
- 이전 `check:server`: 37건 통과, 1건 실패(`여드름약` unresolved). 이번 재실행은 20개 라벨 후 HTTP 500/57014 타임아웃으로 중단. 이후 단독 여드름약 조회는 HTTP 200이나 unresolved였다. 전체 검사가 현재 통과한다고 주장하지 않는다. 데이터를 임의로 보충하지 않았다.
- 코드상 `voice_guide_events` 등에 90일 자동 정리 마이그레이션이 있으나 현재 운영 스케줄이 실행되는지는 별도 관리자 확인 필요.
- 약 구분/성분 캐시(`care.medKind.v1`, `care.medIngredients.v1`)에는 약 이름이 키로 남으며 `clearLocalSession`에서 이 두 키를 직접 삭제하지 않는다. 계정 삭제 시 모든 기기 건강정보를 완전히 지운다는 설명은 이 잔존 데이터까지 정리한 뒤 확정해야 한다.
- 사진 OCR/실제 Apple·카카오 로그인/Expo 통신의 실기기 패킷 캡처는 하지 않았다. 개인정보가 없는 테스트 자료로 기기 검증 필요.

## App Store Connect 입력 시 주의

1. ‘데이터 수집 안 함’을 선택하지 않는다. 건강 정보·계정 정보·사용 로그가 실제 서버에 저장된다.
2. 계정의 이름/ID/이메일/일정/복약 기록/점검 결과 및 alarm_events는 사용자와 연결되는 데이터로 검토한다.
3. 목적은 계정/알림/점검 등 앱 기능과, 실제 알람 로그에 해당하는 분석이다. 광고/마케팅 목적의 코드 경로는 확인되지 않았다.
4. tracking은 현재 코드에서 확인되지 않았다. 최종 신고 전 실제 SDK/서비스 설정에서도 제3자 광고 목적 결합이 없는지 확인한다.
5. 사진/AI 약 이름은 원본 DB 저장 호출이 없다는 이유로 자동 면제하지 않는다. Apple의 collection 정의와 제공자 보관 설정을 확인한다.
6. 건강정보를 취급하는 앱으로 고지하고 진단·치료 효과/의료기기 인증/HealthKit 연동을 주장하지 않는다.
7. 새 법인 Bundle ID를 Supabase Apple provider의 허용 client ID/audience에 **추가**해야 하는지 관리자 화면에서 확인한다. 기존 개인 Bundle ID를 제거하지 않는다. 현재 provider 설정은 미확인이다.
8. 앱 내 개인정보처리방침의 AI 동의 문구는 수정했으나 공개 웹 정책은 이번 작업에서 배포하지 않았다. 공개 정책/시행일/보관·삭제 설명을 실제 운영과 대조한 뒤 일치시킨다.

공식 기준:
- https://developer.apple.com/help/app-store-connect/reference/app-information/app-privacy
- https://developer.apple.com/app-store/app-privacy-details/
- https://developer.apple.com/app-store/review/guidelines/ (5.1.2(i))
- https://supabase.com/docs/guides/auth/social-login/auth-apple
