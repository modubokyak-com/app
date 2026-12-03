# 모두의 복약 — Guideline 2.1 확인 보고서

조사일: 2026-11-03(KST). 대상: AhnPharm Inc., ASC `6828423179`, `com.ahnpharm.modubokyak`, **1.1.0 (2)**. Apple 요청 2~6번 원문에 맞춘 답변 초안은 `APPLE_RESPONSE_EN.md`, Notes 축약본은 `APP_REVIEW_NOTES_EN.txt`다. 실제 iPhone 영상은 팀원 준비 중이다. **이 조사에서는 앱 코드 수정·빌드·OTA·배포·Apple 정보 수정·심사 제출을 하지 않았다. 심사 계정은 로그인·수정·삭제하지 않았다.**

## 1. 제출 빌드와 현재 코드 구분

| 항목 | 확인 결과 | 근거 |
|---|---|---|
| 현재 Apple 연결 빌드 | `4734fc60-fc6c-4946-88f8-673ed08f8fd4`, 1.1.0/2, 처리 VALID. 버전 상태는 **REJECTED** | 이번 읽기 전용 Apple API 결과 `review-evidence.json`의 asc |
| EAS 빌드 | `924bfca3-8b89-40ba-b3ff-eb5994ceeac7`, STORE, production-ahnpharm, 2026-11-02 생성/완료 | `../ios-release-2026-11-02/build-result.json` |
| EAS 기록 Git SHA | `210a479c2430664fa562e2e1f7ea9becbf616882` | 위 EAS 메타데이터, 현재 `git rev-parse HEAD`와 일치 |
| 전체 제출 소스에 대응하는 단일 커밋/태그 | **확인 불가**. 해당 SHA는 베이스 커밋이다. 빌드 때 설정·AI 동의 등 미커밋 변경이 포함되었다. 검증 가능한 전체 소스 아카이브/불변 스냅샷을 확보하지 못했다. 현재 그 SHA에 붙은 태그도 없음 | 현재 git status 및 `review-evidence.json` identity/currentSourceHashes. `git show SHA:care-app/app.json`은 개인 Bundle `com.modoobokyak.app`, 빌드 43, supportsTablet=true이므로 SHA만 체크아웃해도 제출 빌드가 재현된다고 할 수 없음 |
| 제출 빌드의 네이티브 설정 | Team `8C8C8SZG55`, Bundle 법인값, 버전1.1.0/빌드2, UIDeviceFamily=[1], minimum iOS15.1, Apple 로그인 entitlement 있음, 마이크 권한 없음 | `../ios-release-2026-11-02/iphone-ipa-verification.json`, 이번 review-evidence.json binary |
| 보관 IPA SHA-256 | `B670BBB84F2F21EDB930F974BFAF7BB786A7F480EAABE7372ABC822E131566D1` — 이번에 원본 파일을 다시 해시해 일치 확인 | `care-app/.expo/ahnpharm-1.1.0-2.ipa`, review-evidence.json identity |
| IPA 내 Hermes JS SHA-256 | `162E5702D8A9218254551494EA0788C4C64639B149D603C7956C24798536C45D` | `care-app/.expo/ahnpharm-ipa-924bfca3/Payload/app.app/main.jsbundle` |
| JS 변경 가능 경로 | Expo Updates 활성, 시작 때 ALWAYS, runtime1.1.0, production-ahnpharm. 이번 EAS 읽기에서 연결 브랜치 업데이트 그룹과 iOS runtime1.1.0 업데이트 목록이 모두 비어 있음 | `eas-channel-readonly.json`, `eas-ios-runtime-updates-readonly.json` |

IPA에는 `drug-info`, `photo-ocr`, AI 버튼/약 이름 동의창 문구, quick_check_v1, delete_my_account, 의약품 테이블명, 카카오 callback 및 공유 URL이 포함됨을 확인했다. **문자열 포함은 실행 경로나 화면 동작 검증이 아니다.** 이하 소스 근거는 현재 로컬 구현이다. 앱 전체가 제출 JS와 바이트 단위로 동일하다고 단정하지 않는다. 서버 함수·DB·웹·제공자 설정은 앱 바이너리와 별도로 변경될 수 있으며 배포 버전은 미확인이다.

### 최신 원격 개발 코드와의 대조

작업 트리를 바꾸지 않고 origin/main을 fetch해 **최신 원격 `0282644eabd0e431db2e4659754b9954de725fe9`**도 확인했다. 로컬 HEAD `210a479`와의 차이는 `care-app/supabase/migrate-web-events.sql`, `web-events-funnel.sql`, `migrate-usage-retention.sql` 및 `docs/data-spec.md`다. **이 범위에서 앱 src/app.json/package.json 및 hff 수집 코드의 원격 변경은 없다.** 따라서 앱 구현 설명은 기존 로컬 코드+미커밋 동의/법인 설정을 근거로 했고, 새 웹 통계 SQL은 별도 개발 차이로 분류했다. merge/rebase/checkout/서버 적용은 하지 않았다.

새 SQL은 웹사이트 전용 web_events(무작위 visitor/visit ID, 페이지·단계·유입·ref_host)를 정의하고 90일 purge 함수에 웹 통계를 추가한다. 약 이름/건강조건/결과/IP를 그 표에 담지 않는 설계이며 **실제 운영 구현·인프라 로그 전체가 동일하다는 증거는 아니다.** 예전 purge SQL을 그대로 재적용하면 반환형 차이 오류가 날 수 있다는 최신 주석도 있다. 현재 규칙/삭제 함수의 관리자 조회 없이 옛 migration을 운영 사실로 확정하지 않는다. 커밋·파일 차이 근거는 `remote-development-comparison.json` 및 `git show 0282644:care-app/supabase/migrate-web-events.sql`이다.

현재 소스 설정은 `care-app/app.json`의 ios, `care-app/eas.json`의 production-ahnpharm이다. Build2는 local signing/Release/autoIncrement=false, 앱 버전1.1.0/빌드2, 새 Expo 프로젝트 URL/채널을 사용했다. 설정의 API 키 값은 보고서에 싣지 않는다. 파일별 SHA는 review-evidence.json에 보관했다.

## 2. 외부 서비스·SDK 전체 목록(확인된 범위)

| 서비스/도구 | 목적·사용 기능 | 전송/처리 데이터 | 현재 소스 근거·확인 한계 |
|---|---|---|---|
| Supabase Auth | 이메일 가입/비밀번호 로그인, Apple ID token 인증, 카카오 세션, 로그아웃 | 이메일·비밀번호(인증 요청), 로그인 제공자 식별값/토큰, 허용 이름, 세션 | `care-app/src/lib/auth.ts:57,117,151`, `src/lib/supabase.ts`; 이메일/Apple 활성은 공개 설정으로 재확인. Apple audience/운영 SMTP는 관리자 확인 필요 |
| Supabase Postgres/Data API/RPC | 환자·동의·일정·복약 기록·점검 결과 저장, 제품/성분 조회, 규칙 점검, 계정 삭제 | 환자/사용자 ID·이름·동의 시각·약·용량·시간·요일·복용 상태·연령대·선택 건강조건·검색어 | `account.ts`, `records.ts`, `quickCheckDraft.ts`, `drugData.ts`, `quickCheckServer.ts`; 대상 프로젝트 atzosfqrzsfrveympcfj는 연결 관리자 목록에 없어 RLS/FK/물리 삭제/리전/백업 직접 검증 불가 |
| Supabase Edge Function `ai` | 카카오 인증 코드 교환/세션 발급, 사진 OCR, AI 약 설명 | 사진 Base64, 선택 약 이름, 카카오 code/redirect URI; 인프라 요청 메타데이터 | `care-app/supabase/functions/ai/index.ts`, `src/lib/ocr.ts`, `drugData.ts`; 로컬 함수 소스이며 배포된 소스/시크릿/실제 모델 설정은 미대조 |
| Apple Sign in with Apple / AuthenticationServices | iOS Apple 로그인 | Apple 식별값·identity token·nonce·처음 허용한 이름. 이메일은 scope에 요구하지 않지만 ID token/기존 계정에 존재 가능 | `auth.ts:117`; 실제 법인 빌드의 Apple 로그인·재로그인은 실기기 검증 필요 |
| Kakao Login OAuth REST | 선택적 카카오 로그인 | OAuth code/state·redirect URI, 카카오 회원번호·닉네임, 서버 간 토큰 교환 | `authHelpers.ts:9`, `auth.ts:43`, Edge index.ts. scope=profile_nickname. Supabase Kakao provider를 쓰지 않음. 카카오 비즈앱 설정/account_email KOE205 제약으로 직접 연동한 구현. 운영 콘솔 현재 설정 미확인 |
| Vercel의 `modubokyak.vercel.app` | 카카오 웹 로그인에서 앱 scheme으로 복귀하는 중계 페이지 | URL의 code/state 또는 오류, 웹 접속 메타데이터(보관은 미확인) | `auth.ts:43`, `landing/kakao-callback.html`. 공개 callback HTTP200·앱 scheme 존재 확인. 실제 OAuth 완주와 운영 로그 보관은 미확인 |
| OpenAI API, 로컬 서버 소스상 gpt-4o-mini Chat Completions | 선택 사진의 약/일정 인식, 별도 AI 버튼의 일반 약 설명 | 동의한 사진, 약 이름·고정 system prompt; 이 약 설명 요청 본문에는 계정 이름/이메일/일정은 넣지 않음 | Edge index.ts:311~356, `ocr.ts`, `drugData.ts:88`. DB 규칙 점검 자체는 AI 호출 아님. 원본 DB 저장 호출 없음≠제공자 보관 없음. 조직 ZDR/MAM/실제 배포 모델 미확인 |
| Expo EAS Update/CDN 및 SDK | 앱 시작 때 업데이트 확인/전달, 업데이트 실패 복구 | 프로젝트/런타임/채널/OS 메타데이터, 설치별 무작위 EAS-Client-ID, 조건부 이전 fatal error(최대1024자) | IPA Expo.plist, `node_modules/expo-updates/ios/EXUpdates/AppLoader/FileDownloader.swift:283,299,307`. SDK 소스 근거이며 실제 패킷/서버 보관 미검증. 광고 ID와 구별 |
| Supabase 자체 제품 사용 지표 | 알람 발생/응답, 설정 완료·건너뜀 통계 | alarm_events의 환자/일정 ID·유형·예정시각·방식, voice_guide_events의 단계·횟수. 음성 녹음은 없음 | `analytics.ts:20,54`. 지표 저장 오류는 사용자 기능을 막지 않도록 무시. 90일 purge SQL 존재, 운영 실행 미확인 |
| Notifee + Apple 로컬 알림/iOS 알람 소리 | 기기에 알림 권한 요청, 시간 기반 알림 예약/미루기/취소 | 기기 내 알림 제목·약 이름·시각·일정 ID | **실제 예약 경로는 Notifee** `notifications.ts:54,181,302,330`. expo-notifications는 의존성과 소리 설정 플러그인에 있으나 앱의 push token 등록/Expo Push 요청은 검색에서 발견되지 않음. 원격 푸시 서비스로 단정하지 않음 |
| MFDS 식품안전나라 I0030/I2710 | 서버용 건강기능식품 제품·원료·주의/섭취량 데이터 적재 | 운영자 API/CSV 수집 요청; 사용자 약·프로필을 그 API로 전송하는 클라이언트 경로 없음 | `tools/hff/fetch_hff.py:1`, `tools/hff/sql/*`; 세부 서비스·권한은 DATA_SOURCES.md |
| HIRA ATC 매핑 공개 CSV 및 MFDS DUR 공개자료 | 서버 제품 검색·제품→성분·병용금기 테이블 적재 | 운영자 CSV 수집/변환, 사용자 입력은 앱→Supabase 조회에서 처리 | `scripts/prepare-drug-data.mjs:1`, `supabase/seed/*.csv`, `migrate-drug-data.sql`; 실시간 정부 DUR 진료시스템과 연결된 앱이 아님 |
| 자사 공개 웹 `modubokyak.com` | 이용약관·개인정보·삭제/지원 안내, 공유되는 별도 웹 점검 페이지 | 링크 열기/웹 요청 메타데이터, 사용자가 웹에서 새로 넣는 입력. 최신 원격 SQL에는 별도 web_events의 무작위 브라우저/방문 ID·페이지/단계/유입/참조 도메인도 있음 | `ConsentScreen.tsx:20`, `quickCheckShare.ts:10`, 원격 0282644의 migrate-web-events.sql. 웹 자체 통계는 앱 내 지표와 구분. 웹 정책의 옛 자동 AI 전송 설명이 이번에도 남아 있음 |
| React Native/Expo SDK/AsyncStorage/Camera·Photos/Share | UI, 기기 저장, 사진 선택, 시스템 공유시트, 내장 폰트/소리 | 기기 내 처리. 선택 사진은 동의 후 위 AI 경로로 전송 | package.json 및 각 lib. SDK 존재만으로 별도 클라우드 수신자를 추가하지 않음 |
| EAS Build/Submit, App Store Connect/TestFlight | 개발·배포 도구 | 빌드 소스/바이너리·서명 자료/개발자 메타데이터 | 사용자 런타임 서비스와 구별. 이번에는 읽기 조회만 수행 |

결제·구독·광고 SDK·Sentry/Firebase·HealthKit·전화번호/SMS 로그인·마이크/STT/TTS 호출 경로는 현재 앱 검색에서 발견되지 않았다. **서버 소스에는 parse/tts 및 옛 kakao-login 경로가 남아 있지만 현재 앱 화면에서 호출하는 기능으로 분류하지 않는다.** 외부 서비스 목록의 완전성은 조사한 저장소/IPA·접근 가능한 공개 API 범위다. 운영자 전용 로그·콘솔·별도 서버는 미확인이다.

## 3. 지역·언어·기기 설정 차이

- 현재 TS 앱/Edge 소스에서 국가/IP/언어별 기능 플래그나 GeoIP API는 발견하지 못했다. 이것이 전 세계 동작 보증은 아니다. App Store 국가별 배포 범위와 런타임 분기는 별개이며, 과거 대한민국만 배포 설정이었다는 기록은 있으나 이번에 국가별 판매 가능 목록은 재조회하지 않았다.
- UI·오류·점검 결과·AI prompt는 한국어 중심. 달력도 RecordScreen.tsx:18에서 ko 지정. 번역 리소스/언어 선택 기능을 찾지 못했다. **IPA CFBundleDevelopmentRegion=en은 영어 UI 지원 증거가 아니다.** 기기 권한/Apple·카카오 로그인 페이지는 OS·제공자 언어에 따라 달라질 수 있다.
- 제품 검색·DUR·건강기능식품 자료는 대한민국 허가/신고·유통 목록 중심이다. 해외 제품명/처방/규제 기준을 포괄하지 않는다. 해외 제품 미해석과 서버 장애를 ‘문제없음’으로 바꾸지 않는다.
- 알림은 `doseTimes.ts:8`의 기기 Date/setHours/getDay와 TIMESTAMP 예약을 사용한다. 기기 시간대/요일/DST/여행 중 시간대 변경에 따라 시각이 달라질 수 있다. 시차 변경 시 기예약 재산정·재실행 동작은 실기기 미검증. OS 알림 허용·무음/집중 모드 등도 영향을 준다.
- Apple 로그인은 Platform.OS/기기 사용 가능 여부를 확인한다. Kakao는 계정·OAuth redirect·시크릿/쿼터·제공자 장애/네트워크에 의존한다. 코드는 한국 전화번호를 필수 요구하지 않으며 ‘해외 사용자는 카카오 로그인 불가’라는 조건도 발견되지 않았다. 하지만 해외계정/해외망 완주 테스트는 하지 않았다. 이메일 로그인은 별도 접근 경로다.
- OpenAI 지원 국가/제공 정책, 프록시/DB/웹의 네트워크 접근성으로 선택 AI·로그인·서버 점검이 제한될 수 있다. 앱→Supabase→OpenAI 구조이므로 단순히 최종 사용자 IP가 OpenAI에 직접 연결되는 구조라고 쓰지 않는다. 특정 국가에서 실제 가능/불가를 시험하지 않았다.
- 제출 IPA는 iPhone device family [1], minimum iOS15.1. iPad 네이티브 지원 제외지만 iPhone 호환 모드 차단 보장은 아니다. 화면 크기·OS 버전별 검증은 팀 영상 및 실기기 결과가 필요하다.

## 4. 의약품 정보·점검의 생성 경로와 사용 권한

`DATA_SOURCES.md`에 기관·서비스·공식 URL·현재 조건·권한 증빙을 따로 정리했다. 핵심은 다음과 같다.

| 사용자 기능 | 실제 데이터·로직 | AI 여부/한계 |
|---|---|---|
| 약 이름 검색 | drugData.searchProducts → public.drug_product 부분일치, ATC CSV 기반 제품명·제조사·코드 | 비AI. 식약처 제품 허가사항 전체/실시간 갱신을 제공하는 것으로 설명하면 안 됨 |
| 성분 조회 | public.dur_product_ingredient 제품명 부분일치 최대40개 → 성분 합집합, 기기 캐시 | 비AI. 이름이 모호하면 여러 제품 성분이 합쳐질 수 있음. DUR 목록에 없는 제품의 성분 완전성을 보장하지 않음 |
| 내 약장/약 상세 병용 주의 | dur_contraindication 조회 → interactions.ts의 서로 다른 약 성분쌍 매칭 → reason/notice_no 표시 | 비AI, 공식자료를 성분 정규화·중복 통합한 파생 조회. 전체 상호작용/제형·용량·투여경로 예외를 재현하는 임상 DUR이 아님 |
| 1분 점검 | quick_check_v1: 칩→성분/계열→건기식→의약품 매핑 → interaction_rule/side/condition/limit 매칭 + DUR → 서버 문구 반환 | 비AI. migration은 is_active 규칙만 조회. 약사 승인 게이트는 설계 문서에 있으나 현 운영 DB의 승인 기록/자격·모든 근거 인용은 미검증 |
| 규칙 근거·상담 문구 | interaction.evidence, rule_evidence, evidence_expression 등 설계. summary/what_happens/what_to_do는 서버 저장문구 | 책·논문·고시의 정밀 서지 및 이용허락은 미확보. 근거 등급 표시가 저작권 허가/규제 인증은 아님 |
| 사진 등록 | 이미지 선택→사진 동의→Edge OCR prompt/model→JSON→parse.ts 검증→사용자 수정·저장 | AI 추출, 공식 처방이나 의사 검증 결과 아님 |
| AI 약 설명 | 약 상세에서 AI 버튼→약 이름 별도 동의→Edge druginfo→일반 설명 생성 | AI 생성. 로컬 서버 소스에 공식 자료 검색/검색결합(RAG)이나 인용 검증 없음. 공식 약품설명서로 표시하면 안 됨 |

검수 참고 문서 `docs/quick-check-rules.md`는 **미검수 초안·과거 내장 규칙 참고표**라고 명시되어 있다. 이를 현 운영 규칙의 검수 증명으로 사용하지 않는다. 현재 1분 점검은 서버 전용이며 연결 실패 시 로컬 규칙/AI로 대체하지 않는다.

## 5. 실제 화면 경로와 삭제 범위

아래는 **현재 소스에서 추적한 경로**다. 제출 빌드의 모든 화면을 직접 조작했다는 뜻은 아니다.

| 기능 | 한국어 화면 경로 | 근거 |
|---|---|---|
| 첫 이용/로그인 없는 점검 | 소개 넘기기 → 1분 점검하고 시작하기 → 영양제·약 선택 → 기본 정보 → 내 복용 분석하기 → 결과 | IntroScreen.tsx:329, QuickCheckInputScreen.tsx:208, QuickCheckAnalyzingScreen.tsx |
| 이메일 로그인/가입 | 로그인 또는 결과 저장 로그인 → 이메일로 계속하기 → 이메일로 로그인 / 처음이세요? 이메일로 가입하기 → 신규 사용자 이름·약관/개인정보/민감정보 동의 | LoginScreen.tsx:77, EmailLoginScreen.tsx:18, ConsentScreen.tsx:112, useSignIn.ts |
| Apple/Kakao | 같은 로그인 화면의 Apple/Kakao 버튼 → 제공자 인증 → 기존 환자 또는 신규 동의 → 앱 진입 | auth.ts:57,117, afterLogin.ts. 심사자는 저장된 이메일 계정을 이용하면 소셜 계정 없이 접근 가능 |
| 약 수동 등록/검색 | 내 약장 → 약 추가 → 직접 입력 / 약 이름으로 찾기 → 이름·시간·요일·용량 등 확인 → 저장 | CabinetScreen.tsx:99, RegisterMethodScreen.tsx:14, ButtonRegisterScreen.tsx, MedicineSearchScreen.tsx, DoseTimeScreen.tsx |
| 사진 등록 | 내 약장 → 약 추가 → 사진으로 등록 → 촬영/사진 선택 → 전송 동의 → 인식 후보 확인·수정 → 저장 | OcrRegisterScreen.tsx:64, ocr.ts. 개인정보 없는 샘플만 사용 |
| 알림/복약 기록 | 알림 허용, 가까운 미래 시각 예약 → 알림 탭 → 복용완료/미루기/건너뜀 → 하단 복약 기록 | AlarmPromptScreen.tsx, notifications.ts, AlarmScreen.tsx, RecordScreen.tsx, records.ts:34 |
| 결과 재조회/약 설명 | 더보기 → 내 복용분석 결과 보기 / 내 약장 → 약 상세 → AI 약 설명 보기 | SettingsScreen.tsx:19, MedicineDetailScreen.tsx:75. AI 거절해도 일정·알람 사용 가능 |
| 계정 삭제 | 더보기 → 이름/계정 관리 → 계정 삭제 → 확인. 또는 더보기 → 개인정보 설정 → 모든 데이터 삭제 | AccountScreen.tsx:72, PrivacyScreen.tsx:28 |

삭제 서버 경로는 `account.ts:140` → `delete_my_account` RPC → additive migration:121의 로그인 소유자 검사 → patients 삭제 → 자식 FK cascade → auth.users 삭제다. schema.sql 및 migrate-quick-check/alarm-events가 관련 cascade를 정의한다. **현 운영 함수·FK의 실제 일치/백업 물리 파기는 관리자 권한 부족으로 미확인**이다.

서버 RPC 성공 후 `clearLocalSession`은 Notifee.cancelAllNotifications, patient ID/이름·일정 캐시/outbox/AI 동의/점검 초안·세션 정리를 호출한다. Notifee는 전체 알림 취소 API를 제공하지만 이 경로는 취소/저장소 오류를 일부 catch로 무시한다. 그래서 코드 호출 존재와 실제 iPhone에서 모든 예약이 취소된 사실을 구분한다.

잔존/미확인: medStore의 `care.medKind.v1`, `care.medIngredients.v1`에는 약 이름이 남을 수 있고 위 경로가 삭제하지 않는다. Expo 설치 ID/제공자 로그·백업은 앱 계정 삭제로 지운다는 근거가 없다. Apple REST 토큰 철회/카카오 unlink 호출도 현재 삭제 경로에서 발견되지 않았다. auth.users 제거가 외부 제공자 동의 철회와 같다고 쓰지 않는다. Apple 계정 삭제 요구사항은 소유자/서버 담당자가 검토해야 한다.

공식 기준: [Apple 계정 삭제 안내](https://developer.apple.com/support/offering-account-deletion-in-your-app/)는 Sign in with Apple 사용 시 사용자 토큰 철회를 안내한다. [OpenAI API 데이터 제어](https://developers.openai.com/api/docs/guides/your-data)와 [지원 국가](https://developers.openai.com/api/docs/supported-countries), [Expo 데이터 설명](https://expo.dev/privacy-explained)은 제공자 정책 근거이며 실제 법인 조직/운영 설정의 검증을 대신하지 않는다.

공개 피드/게시·댓글/DM·보호자 계정 공유·사용자 간 복약 데이터 열람 기능은 확인되지 않았다. 단, QuickCheckResultScreen.tsx:195의 시스템 Share는 **고정 문장+https://modubokyak.com/check/#invite=1**을 공유한다. 개인 약/결과/계정 ID는 이 메시지에 넣지 않는다. 결제/구독/IAP 흐름이나 SDK는 확인되지 않았다.

## 6. 검증 수준 및 결과

| 수준 | 실제 수행·결과 | 하지 않은 것 |
|---|---|---|
| 이번 빌드 정적 검사 | 보관 IPA 해시 재확인, plist/JS 문자열·업데이트 설정, EAS 기록·Apple 연결 빌드 확인 | 실기기 실행·전체 JS 디컴파일/모든 분기 재현 |
| 이번 현재 코드 검사 | 53 Jest suites/504 tests 및 tsc 통과, 파일별 해시/경로 보관 | 이 테스트를 서명 IPA에서 실행한 것으로 표현하지 않음 |
| 이번 읽기 전용 서버 검사 | 참조 테이블3종 HTTP200/행 존재; 철분+갑상선약 RPC200/2개 해석/규칙 반환; 여드름약 RPC200/unresolved; 공개 auth Apple/email 활성; callback/정책 HTTP200 | 실제 사진 OpenAI 전송, Apple/Kakao 로그인, 사용자 데이터 열람·쓰기·삭제 |
| 이번 전체 라벨 점검 | check:server **실패**: HTTP500, PostgreSQL57014 statement timeout | 단독 성공만으로 전체 데이터 완전성 주장 금지 |
| 과거 검증(2026-10-29) | 별도 임시 계정2개 가입/저장/중복 upsert/다른 계정 격리/삭제 후 계정 및 데이터 접근 불가. 보고서에 cleanup 기록 | 현시점 재실행 아님, 관리자 물리삭제/백업 증명 아님 |
| 과거 심사 계정(2026-11-02) | 서버 이메일 로그인/환자 조회 성공 기록 있음 | 이번 조사에서 재로그인·비밀번호 변경·계정 삭제하지 않음. iPhone 앱 로그인 성공 증거 아님 |

증거: 이번 `review-evidence.json`, `jest.log`, `typecheck.log`, `server-check.log`; 이전 `docs/ios-release-2026-10-29/live-data-verification.json`, `store-readiness-audit.json`(checkedAt 확인). 관리자 Supabase 연결에는 다른 프로젝트만 보이므로 **대상 운영 프로젝트에 대한 권한이 있다고 간주하지 않았다**.

## 7. 발견 사항·필요 수정(아직 적용 안 함)

| 우선 | 원인/위험 | 필요한 조치 |
|---|---|---|
| 재심사 전 | 국가 전면 동일/제3자 자료 전면 허가/비의료기기 법적 면제 증빙 없음 | 영어 답변에서 단정 제거. DATA_SOURCES.md 체크리스트대로 실제 약관·파일 버전·허가서/검수 증빙·규제 검토 확보 |
| 재심사 전 | 공개 정책에 ‘약 상세 화면을 여실 때마다’ 자동 전송 문구 잔존 | 기존 PUBLIC_POLICY_PATCH에 따라 실제 소스 담당자가 정식 수정/배포. 이번에는 배포하지 않음 |
| 다음 수정 검토 | Apple 로그인 계정 삭제 시 토큰 철회 경로 미발견 | 서버에서 Apple authorization code 교환·안전한 토큰 관리·revoke 절차 설계 후 폐기용 계정으로 검증. 계정 DB 삭제만으로 완료라고 쓰지 않음 |
| 다음 수정 검토 | 약 이름 캐시 전역 키 미정리, 늦은 비동기 쓰기 가능 | 계정별 namespace/세대 가드, 로그아웃·삭제·전환 시 삭제 및 오류 처리, 늦은 쓰기 재생성 회귀 검증 |
| 다음 수정 검토 | cancelAllNotifications 등의 실패 무시 | 취소 실패 식별/재시도·예약 잔존 확인과 사용자 안내, 삭제 성공/로컬 정리 실패 상태 구별. 실기기 확인 |
| 서버/데이터 담당 | 전체 점검 타임아웃·여드름약 미해석·신장/간/연령 규칙 공백 | DB 실행계획/규칙 데이터 점검. 약사 근거 없이 약물/상호작용 매핑을 지어내지 않음. 현재 UI의 미점검 고지 유지 |
| 데이터 담당 | 성분 부분검색 합집합·DUR 복합제/경로 예외 축약·염 정규화 | 정확한 제품코드 기반 매핑/버전 고정/의학적 검수. 모든 조합 탐지·임상 판단 보장 금지 |
| 재현성 | 베이스 SHA+미커밋 소스로 빌드 | 다음 릴리스부터 실제 소스 스냅샷·해시·설정·서버 데이터 버전 기록. 기존 빌드에 소급 태그를 붙여 정확한 제출 커밋이라고 주장하지 않음 |

실제 수정·새 빌드·운영 SQL·심사 제출은 이번 작업 범위가 아니다. 남은 업무와 Apple 제출 전 체크리스트는 `REMAINING.md`를 본다.
