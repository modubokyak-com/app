# 이번 작업 결과와 남은 담당

## 직접 완료

- Apple API 재확인: 법인 앱 6828423179의 1.1.0에 기존 빌드 1(31fc2876-e970-4bcf-a024-59a89b7377d1)이 연결되어 VALID. PREPARE_FOR_SUBMISSION / MANUAL 출시 유지.
- 사용자가 지정한 **안석찬 / [PRIVATE_PHONE] / official@modubokyak.com** 심사 연락처를 API로 저장하고 다시 읽어 일치 확인. 심사 로그인 값은 변경하지 않았다.
- 저장된 심사 계정으로 실제 Supabase 이메일 로그인 HTTP 200, 본인 환자 프로필·동의 조회 HTTP 200. 테스트에서 만든 세션만 로그아웃. 앱 실기기 로그인은 별도다.
- Supabase 공개 설정에서 Apple/email provider 활성, email autoconfirm 확인. 허용 Apple audience는 이 API로 확인 불가.
- 여드름약 단독 RPC: HTTP 200이나 unresolved. 철분+갑상선약: 둘 다 해석되고 iron_levothyroxine_absorption 결과 확인.
- 서명된 IPA의 Expo 업데이트 URL/채널/자동 확인 설정 및 PrivacyInfo 12개 점검. SDK의 설치별 UUID/조건부 fatal error 전송 경로를 확인하고 개인정보 세부 입력안 작성.
- 공개 정책의 자동 AI 전송 문구 불일치 확인, 생성 원본 경로 조사, 교체 문안 작성. 공개 페이지는 아직 배포하지 않았다.
- 캐시 2종의 로그아웃/삭제 시 잔존 확인. 운영 보관·삭제 관리자 조회 SQL과 실기기 검증표 작성.

## 현재 미완료와 담당

| 작업 | 담당/필요 조건 |
|---|---|
| App Privacy 세부값 보완·검증 후 게시 | 웹 GPT + 서비스 운영자의 제공자 보관 설정 확인 |
| 공개 정책 원본 수정·생성·배포 | 팀 iCloud 원본 접근 가능한 담당자. 웹 GPT에는 수정 문안 전달 |
| Apple audience, cron 성공, 삭제 FK, 리전/로그/백업 확인 | Supabase 관리자 웹. 연결 플러그인에는 관리 권한 없음 |
| iPhone/iPad 로그인·알람·AI 동의·삭제 및 스크린샷 | 실기기 담당자. 현재 한국어 스토어 캡처 0개 |
| 여드름약 서버 미해석 수정 | 의약품 규칙 데이터 담당자. 임의 성분/규칙 추정 금지 |
| 로컬 약 이름 캐시 삭제 동작 개선 | 다음 앱 변경 과제. 현재 1.1.0 (1)은 수정되지 않았고 웹 입력으로 해결 불가 |
| 콘텐츠 사용 권한·의료기기 상태·계약 | 법인 책임자 근거 확인 및 필요한 직접 동의 |

이번에는 새로운 앱 런타임 변경, 재빌드, 재업로드, OTA, 심사 제출, 공개 출시를 하지 않았다. 기존 개인 앱/빌드/서명 자료도 보존했다.

## 검증 한계

- 기존 빌드 준비 때의 53 suites/504 tests 및 tsc 통과는 이전 기록이다. 이번에는 앱 소스를 추가 변경하지 않아 전체 테스트를 반복하지 않았다. 새 감사 스크립트 구문 검사와 실제 API 조회/저장 검증을 수행했다.
- 이번 전체 check:server 재실행은 20개 라벨 통과 후 HTTP 500 / 57014(statement timeout)로 중단됐다. 이후 단독 여드름약 조회는 정상 응답했지만 미해석이었다. 이전 전체 실행의 37통과/1실패와 구분하며, 현재 전체 검사 통과로 보고하지 않는다.
- 계정 삭제 후 API 접근 불가는 검증했으나 관리자 DB 물리 삭제·백업·OpenAI/Expo 로그 삭제까지 확인한 것은 아니다.
- 현재 앱은 사용자 전화번호 입력/로그인/전송 경로가 없다. patients.phone 컬럼/타입만 과거 흔적으로 남아 있다. 역사적 운영 데이터의 존재까지 미수집이라고 단정하지 않는다. **Apple 심사 담당자 연락처는 앱 사용자 수집과 별개**이며 App Review 정보는 고객에게 공개되지 않는다.

근거: store-readiness-audit.json, review-contact-save.json, release-runtime-audit.json, live-data-verification.json.
