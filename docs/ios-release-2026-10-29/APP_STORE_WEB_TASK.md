# 웹 AI에 그대로 붙여 넣기 — 업로드 후 법인 앱 스토어 등록

2026-10-30 최신 확인: 법인 IPA 생성/정적 검증과 EAS Submit 업로드가 완료됐다. Submission 22e15b34-de4f-4eac-91e0-5cf9232178ae는 FINISHED/오류 없음. 아래 1번의 API 키 준비는 이미 끝난 참고 절차이므로 다시 키를 만들거나 IPA를 재업로드하지 않는다. Apple 빌드 처리 상태는 asc-build-status.json 및 실제 TestFlight 화면에서 확인한다.

## 사용 방법

아래 구분선 아래 전체를 웹 조작 AI에 붙여 넣고, `STORE_METADATA.md`, `APP_PRIVACY.md`, `asc-build-status.json`을 첨부한다. 개인키는 이미 로컬에 안전하게 구성됐으므로 재발급/공유할 필요 없다.

---

‘모두의 복약’ 법인 iOS 앱을 App Store에 등록하려고 한다. 빌드는 이미 완성됐으므로 새 앱/프로젝트/빌드를 만들지 말고, 아래의 웹 준비와 스토어 정보 입력을 진행해라.

**최신 상태: 업로드용 키 준비와 바이너리 업로드가 완료됐다. 아래 1번은 완료 이력이며 건너뛰고, 3번의 Apple 처리 상태 확인과 2번의 스토어 정보 입력을 진행해라.** 업로드 결과: https://expo.dev/accounts/hey9991s-team/projects/goodday/submissions/22e15b34-de4f-4eac-91e0-5cf9232178ae

### 고정 대상

- Apple ID: [PRIVATE_EMAIL]
- 법인/Provider: AhnPharm Inc. (Provider ID 129642585)
- Apple Team ID: 8C8C8SZG55
- App Store Connect 앱 ID: 6828423179
- Bundle ID: com.ahnpharm.modubokyak
- SKU: MODUBOKYAK-IOS-001
- 앱 표시명: 모두의 복약
- 앱 페이지: https://appstoreconnect.apple.com/apps/6828423179
- Expo 프로젝트: https://expo.dev/accounts/hey9991s-team/projects/goodday
- EAS 빌드 UUID: b3c83770-76fe-47d3-9e6c-fa95f7491725
- 완성 버전: 1.1.0 (빌드 1), App Store 배포용
- 빌드 페이지: https://expo.dev/accounts/hey9991s-team/projects/goodday/builds/b3c83770-76fe-47d3-9e6c-fa95f7491725
- 서명 검증 완료: IPA의 Bundle ID, 프로파일 및 실행 파일 entitlements가 위 법인 팀과 일치. Xcode 26.0 / iOS 26.0 SDK.

### 1. 완료 이력: 업로드용 법인 API 키 준비 (다시 실행하지 않음)

1. App Store Connect에 로그인하고 AhnPharm Inc. Provider를 선택해라. 개인 Sucheol Jang Provider를 선택하지 마라.
2. 법인 앱 6828423179를 열어 Bundle ID가 com.ahnpharm.modubokyak인지 실제 화면에서 확인해라.
3. 사용자 및 액세스(Users and Access) → 통합(Integrations) → App Store Connect API → 팀 키(Team Keys)로 이동해라.
4. 먼저 기존 키를 확인해라. 법인 키와 개인키 파일을 이미 안전하게 보관하고 있다면 재사용할 수 있다. 개인키를 다시 내려받을 수 없다고 기존 키를 임의 철회하지 마라.
5. 사용할 키가 없다면 팀 API 키를 생성해라. 이름은 `Modubokyak-EAS-Upload`, Access는 `App Manager`를 우선 사용하고 Admin 권한이 실제로 필요하다는 근거가 없으면 과도하게 높이지 마라. Team Key는 법인 계정의 여러 앱에 적용될 수 있으며 단일 앱 전용으로 제한됐다고 설명하지 마라.
6. API 접근 권한이 아직 없으면 Account Holder의 Request Access 절차가 필요하다. 실제 조건/화면을 보여 주고 계정 소유자가 필요한 동의를 진행하도록 해라. 이미 권한이 있으면 재신청하지 마라.
7. 생성한 Key ID와 Issuer ID를 기록하고 `AuthKey_<KEY_ID>.p8` 파일을 한 번 다운로드해 사용자가 안전하게 보관하도록 해라. 키 본문을 열어 채팅에 복사하거나 공개 첨부물/저장소에 넣지 마라. 비밀번호/2FA는 사용자가 직접 입력한다.
8. 사용자에게 로컬 작업자로 전달할 아래 세 항목만 정리해라.
   - Key ID
   - Issuer ID
   - 사용자의 PC에 저장된 .p8 파일 경로 (파일 본문 아님)
9. 바이너리 업로드는 로컬 작업자가 법인 앱 API 접근을 검증한 뒤 EAS Submit으로 수행한다. 웹에서 키만 준비됐는데 업로드 완료라고 보고하지 마라. IPA 재빌드는 불필요하다.

### 2. 바이너리 업로드를 기다리는 동안 스토어 정보 초안 저장

- 첨부 STORE_METADATA.md의 한국어 앱 이름·부제·설명·키워드·지원/정책 URL·심사 메모를 현재 앱에 맞춰 입력해라. 기존 유효한 입력은 비교 후 유지해라.
- 지원 메일: official@modubokyak.com
- 웹사이트: https://modubokyak.com/
- 정책: https://modubokyak.com/privacy/
- 삭제 안내: https://modubokyak.com/delete/
- 가격과 출시 국가는 기존 설정/사용자 의도를 확인해라. 초안은 무료·한국 우선이며 임의로 유료/전 세계 출시로 바꾸지 마라.
- 카테고리 후보는 의료 / 건강 및 피트니스. 연령 등급은 실제 건강정보 기능에 맞춰 현재 설문에 답하고 등급 숫자를 지어내지 마라.
- App Privacy는 APP_PRIVACY.md의 실제 계정·건강정보·사진·알람 로그·Expo 설치 식별/오류 정보 등을 대조해라. ‘수집 안 함’으로 신고하지 마라. 보관 기간/지역/사용자 연결/추적 여부를 확인하지 않고 단정하지 마라.
- 새 앱은 약 상세 화면을 열기만 해서는 OpenAI에 전송하지 않는다. AI 약 설명 버튼과 약 이름용 별도 동의가 있고, 사진 동의와 분리됐다. 공개 정책에 옛 무동의 전송 설명이 남아 있으면 변경 필요 사항을 기록해라.
- 기존 심사 계정을 활용해 로그인 필수 기능 접근을 확인하고, 계정 정보는 App Review 전용 보안 필드에만 입력해라. 심사 담당자의 실제 이름·이메일·전화가 없으면 누락 목록에 넣어라.
- 현재 iPad 지원이 켜져 있으므로 실제 iPhone/iPad 스크린샷을 준비해라. 현재 Apple 필수 슬롯 규격과 맞추고 가짜 UI·Android 화면·실제 환자 개인정보를 넣지 마라.
- 인증서/키 생성만으로 Supabase Apple 로그인이 검증된 것은 아니다. 새 Bundle ID가 Supabase Apple provider 허용 audience에 포함되는지 관리자 설정/실기기에서 확인해야 한다. 기존 개인 client ID를 제거하지 마라.

### 3. 로컬 작업자가 업로드한 뒤

1. 법인 앱의 TestFlight/빌드 목록에 1.1.0 (1)이 나타나는지와 처리 결과를 확인해라. 처리 중이면 상태를 그대로 보고하고 성공으로 바꾸지 마라.
2. 스토어 버전과 빌드를 연결할 때 버전 번호가 맞는지 확인하고, 다른 버전의 개인 빌드는 선택하지 마라.
3. 실제 iPhone/iPad에서 사진 전송 동의·AI 설명 거절/승인·로그인·삭제·알람을 점검한 뒤 심사 자료를 확정해라. 단위 테스트 504개 통과가 실기기 전체 성공을 뜻하지 않는다.
4. 라이브 점검에서 여드름약 라벨 1건이 미해석됐고, 물리적 DB 삭제/백업·보관 기간과 기기 약 이름 캐시 잔존은 별도 확인 사항이다. 미확인 기능을 검증 완료라고 쓰지 마라.
5. 필수 항목/처리 결과/미완료 운영 항목을 한 번에 정리해 사용자에게 보고해라. 기존 지시의 제한에 따라 App Review 심사 제출과 공개 출시는 누르지 마라. 먼저 제출 가능한 구체적인 상태와 남은 이슈를 보여 줘라.

### 보존

- 개인 App ID 6797708328, 기존 @shawn777/care-app, 기존 개인/법인 인증서·프로파일·API 키는 삭제·철회하지 마라.
- 새 법인 앱과 Expo 프로젝트는 이미 존재하므로 중복 생성하지 마라.
- 의료기기 인증·진단/치료 효과·보호자·음성 안내/음성 입력·알람 전달 보장을 주장하지 마라.

### 완료 보고 형식

1. 법인 Provider/앱 ID/Bundle ID를 실제로 확인한 값
2. 키 준비 결과: Key ID, Issuer ID, 사용자 보관 파일명/경로 (비밀 본문 없음)
3. 스토어에서 저장한 항목
4. 바이너리 처리 상태 및 연결된 버전/빌드 번호
5. 사용자에게 필요한 입력·기기 화면·운영 검증 목록
6. 심사 제출/공개 출시를 하지 않았다는 상태

공식 자료:
- API 키: https://developer.apple.com/help/app-store-connect/get-started/app-store-connect-api/
- 바이너리 업로드: https://docs.expo.dev/submit/ios/
- 심사 준비: https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-app
