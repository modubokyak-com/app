최신 상태(2026-11-02): iPhone 전용 법인 1.1.0 (2) 업로드·Apple VALID·스토어 연결 완료. WEB_NEXT_STEPS.md와 iPhone전용-1.1.0-2 폴더를 우선합니다. 아래 과거 지시의 빌드 1/iPad 캡처 요구는 최신 요청으로 대체됩니다.

# 모두의 복약 법인 iOS 배포 자료

**지금 전달할 파일은 WEB_GPT_ONLY.md이다.** 2026-10-30 후속 작업 결과는 READINESS_RESULT_2026-10-30.md에 있다. 심사 연락처는 저장 완료했고, 심사 계정 서버 로그인도 검증했다. 공개 정책 배포·App Privacy 게시·실기기 검증/캡처·관리자 운영 확인은 남아 있다. 오래된 WEB_AGENT_PROMPT/APP_STORE_WEB_TASK/POST_UPLOAD_WEB_TASK보다 최신 WEB_GPT_ONLY를 우선한다.

2026-10-30 법인 빌드/IPA 검증 및 EAS Submit 업로드 완료(FINISHED/오류 없음). Apple 측에서도 1.1.0 (1)의 processingState=VALID를 확인했다. 심사 제출·출시는 하지 않았다.

| 항목 | 확정값 |
|---|---|
| 법인 / Apple ID | AhnPharm Inc. / [PRIVATE_EMAIL] |
| Apple Team ID | 8C8C8SZG55 |
| Bundle ID | com.ahnpharm.modubokyak |
| App Store Connect App ID / SKU | 6828423179 / MODUBOKYAK-IOS-001 |
| Expo 프로젝트 | https://expo.dev/accounts/hey9991s-team/projects/goodday |
| owner / slug | hey9991s-team / goodday |
| projectId | 9a2d6e1c-8def-4482-a528-a843f9271eb0 |
| EAS Update URL | https://u.expo.dev/9a2d6e1c-8def-4482-a528-a843f9271eb0 |
| 빌드/제출 프로필 | production-ahnpharm |
| 설정 및 검증된 IPA 버전/빌드 번호 | 1.1.0 / 1 |

## 파일

- WEB_GPT_ONLY.md: 웹 GPT가 수행할 최신 작업. 이 파일을 가장 먼저 사용한다.
- APP_PRIVACY_DECISIONS.md: 기존 6종 및 사진/설치 ID/진단의 목적·연결·추적 세부 입력안.
- PUBLIC_POLICY_PATCH.md: iCloud 원본 담당자에게 전달할 공개 정책 수정안. 미배포.
- DEVICE_CHECKLIST.md: 실기기 검증 및 iPhone/iPad 캡처 목록.
- BACKEND_READONLY_CHECKS.sql: 운영자용 RLS/삭제 제약/자동 삭제 조회. 운영 데이터 삭제 없음.
- READINESS_RESULT_2026-10-30.md 및 감사 JSON 3개: 이번 결과와 한계.
- POST_UPLOAD_WEB_TASK.md: 과거 작업 지시문. 이미 완료된 단계가 포함되어 있으므로 새 지시에는 사용하지 않는다.
- APP_STORE_WEB_TASK.md: 웹 AI에 맡길 업로드 후 빌드 확인·스토어 입력 지시문. 키 준비/업로드 완료 단계는 건너뛴다.
- APP_PRIVACY.md: 실제 데이터 처리·전송 목록, App Privacy 후보, 검증 한계.
- live-data-verification.json: 임시 계정 두 개로 실행한 실제 Supabase API 검증 결과(계정 정리 완료).
- new-project-link.json: 새 프로젝트 연결 및 재사용한 법인 인증서/개인키 일치 검증.
- STORE_METADATA.md: 스토어 설명·부제·키워드·심사 메모·스크린샷 초안.
- WEB_AGENT_PROMPT.md: 새 법인 앱 대상 웹 조작 지시문.
- CORPORATE_PROGRESS.md: 작업 경과. 실제 최신 빌드 상태는 결과 JSON/EAS 상태를 우선.

## 완료 및 남은 항목

- 테스트 53 suites / 504 tests, 타입 검사, iOS Hermes JS 번들 생성 통과. JS 번들은 서명된 IPA와 다름.
- 약 상세 화면의 무동의 자동 AI 전송 제거. 버튼과 약 이름용 별도 동의 후 전송하며 거절/오류/계정 전환을 테스트.
- 실제 API의 저장·중복 upsert·익명/다른 계정 격리·삭제 후 접근 불가 검증. 관리자 DB 물리 삭제/백업·보관 기간은 미검증.
- 이전 check:server는 37건 성공/여드름약 1건 미해석. 이번 전체 재실행은 타임아웃 중단, 단독 재조회에서도 여드름약 미해석.
- 공개 정책의 새 AI 고지 반영, Supabase Apple provider의 새 Bundle ID audience 추가 여부, 실제 iPhone/iPad 검증 및 스크린샷은 확인 필요.

## 보존과 서명

기존 @shawn777/care-app과 개인 App ID 6797708328은 보존한다. 새 법인 앱에 기존 개인 빌드를 업로드하지 않는다. App Review 제출/공개 출시는 허용되지 않았다.

새 프로젝트의 첫 빌드는 검증한 법인 인증서(4767A3A15D44957F6CFD4B50D047314C)와 프로파일을 local credentials로 재사용한다. care-app/credentials.json과 .expo/ahnpharm-signing/에는 민감한 서명 자료가 있으며 Git 및 소스 아카이브에서 제외했다. 공유용 자료/ZIP에 포함하지 않는다. 다른 PC에는 이 서명 자료가 자동으로 생기지 않는다.
