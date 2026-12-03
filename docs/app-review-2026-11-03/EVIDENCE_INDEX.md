# 근거 파일 찾아보기

루트: `C:/Users/SSAFY/Desktop/ai-bokkyak`. 아래 줄 번호는 2026-11-03 조사 당시 기준이다. 보고서 표에서 `src/`, `supabase/`, `scripts/`만 쓴 항목은 `care-app/` 아래다. 이번 감사 스크립트는 `care-app/scripts/audit-review-evidence.cjs`이며 출력 파일에는 비밀값 없이 존재 여부·메타데이터·해시만 저장한다.

## 제출 바이너리와 소스의 구분

- `docs/ios-release-2026-11-02/build-result.json`: EAS 빌드 ID, 베이스 Git SHA, profile/버전/빌드/상태/생성 시각·fingerprint. SHA가 전체 미커밋 소스의 불변 스냅샷이라는 증거는 아님.
- `docs/ios-release-2026-11-02/iphone-ipa-verification.json`: 당일 검증한 IPA 서명/team/deviceFamily/해시.
- `docs/app-review-2026-11-03/ipa-identity-rechecked.json`: 이번 정적 identity 재검사.
- `care-app/.expo/ahnpharm-1.1.0-2.ipa`: 보관 IPA(공유 문서 ZIP에는 포함 안 함).
- `care-app/.expo/ahnpharm-ipa-924bfca3/Payload/app.app/Info.plist`, `Expo.plist`, `embedded.mobileprovision`, `main.jsbundle`: 제출 artifact의 네이티브/업데이트/프로파일/JS 확인 원본. 자격 증명·프로파일 원문은 자료에 첨부하지 않음.
- `review-evidence.json`: 현재 Apple 연결 빌드·상태, IPA/JS 해시, 문자열 존재, 현재 소스 파일별 해시, 공개 API 점검. 심사 계정은 presence boolean만 저장.
- `eas-channel-readonly.json`, `eas-ios-runtime-updates-readonly.json`: 현재 production-ahnpharm 채널 및 runtime1.1.0 iOS 업데이트 목록. OTA 게시 없음.
- `remote-development-comparison.json`: fetch로 확인한 origin/main 0282644와 로컬 HEAD의 차이. 앱 src는 변경 없고 웹 통계/보관 SQL 및 문서가 추가됨. 해당 원격 파일은 `git show 0282644:경로`로 조회 가능. 로컬 소스 병합/운영 적용은 하지 않음.

## 기능별 소스 경로

| 대상 | 경로/진입점 |
|---|---|
| 앱/서명/제출 설정 | care-app/app.json (ios/updates), care-app/eas.json (production-ahnpharm) |
| 로그인/가입 | care-app/src/lib/auth.ts:57(Kakao), :117(Apple), :151(email); care-app/src/lib/authHelpers.ts:9(scope); care-app/src/navigation/useSignIn.ts; care-app/src/navigation/afterLogin.ts |
| 카카오 중계/서버 | care-app/src/lib/auth.ts:43; landing/kakao-callback.html; care-app/supabase/functions/ai/index.ts:99,111; care-app/supabase/functions/ai/kakaoSession.ts |
| 메뉴/사용 흐름 | care-app/src/navigation/RootNavigator.tsx; care-app/src/screens/IntroScreen.tsx:329; LoginScreen.tsx:77; EmailLoginScreen.tsx:18; ConsentScreen.tsx:112; SettingsScreen.tsx:19 |
| 약 등록 | care-app/src/screens/RegisterMethodScreen.tsx:14; ButtonRegisterScreen.tsx; MedicineSearchScreen.tsx; DoseTimeScreen.tsx; OcrRegisterScreen.tsx:64 |
| 데이터 검색·AI | care-app/src/lib/drugData.ts:21(성분), :60(금기), :73(검색), :88(AI); care-app/src/lib/ocr.ts:11; care-app/src/lib/healthTransferConsent.ts:19; care-app/src/screens/MedicineDetailScreen.tsx:75 |
| 서버 AI | care-app/supabase/functions/ai/index.ts:311~356(druginfo/OCR). 배포 버전은 미확인 |
| 서버 점검 | care-app/src/lib/quickCheckServer.ts:49; care-app/src/lib/quickCheckRules.ts:1; care-app/src/lib/conditionAliases.ts:14; care-app/supabase/migrate-quick-check-rpc.sql:42,145,180,220 |
| DUR 비교·출처 표시 | care-app/src/lib/interactions.ts:43; care-app/src/screens/QuickCheckResultScreen.tsx:77; care-app/src/screens/InteractionScreen.tsx:116 |
| CSV 수집·변환 | care-app/scripts/prepare-drug-data.mjs:1,98,122,146; care-app/scripts/load-drug-data.mjs; care-app/supabase/migrate-drug-data.sql; care-app/supabase/seed/drug_product.csv, dur_product_ingredient.csv, dur_contraindication.csv |
| 건기식 API·매핑 | tools/hff/fetch_hff.py:1; tools/hff/build_rawmtrl_map.py; tools/hff/build_limits_sql.py; tools/hff/sql/load-hff-2-transform.sql |
| 규칙 서지/검수 설계 | docs/data-spec.md:384,553,583; docs/erd-study-guide.md:254; docs/quick-check-rules.md:3(과거 미검수 참고표) |
| 알람·시각 | care-app/src/lib/notifications.ts:54,181,302,330; care-app/src/lib/doseTimes.ts:8; care-app/src/lib/alarmSync.ts; care-app/src/lib/alarmRinger.ts |
| 복약 upsert | care-app/src/lib/records.ts:34; care-app/supabase/schema.sql (unique schedule_id,scheduled_for) |
| 사용 지표 | care-app/src/lib/analytics.ts:20,54; care-app/supabase/migrate-usage-retention.sql:16,44 |
| 계정 삭제 | care-app/src/lib/account.ts:123,140; care-app/supabase/migrate-auth-1-additive.sql:121; care-app/src/screens/AccountScreen.tsx:72; care-app/src/screens/PrivacyScreen.tsx:28 |
| 로컬 잔존 키 | care-app/src/lib/medStore.ts:12; care-app/src/lib/storage.ts(clearAll); account.ts:123 |
| 링크 공유 | care-app/src/lib/quickCheckShare.ts:10; care-app/src/screens/QuickCheckResultScreen.tsx:195 |
| Expo 설치/오류 헤더 | care-app/node_modules/expo-updates/ios/EXUpdates/AppLoader/FileDownloader.swift:283,299,307; care-app/node_modules/expo-eas-client/ios/EASClient/EASClientID.swift |
| 자산 | care-app/App.tsx:49(폰트); care-app/assets/illustrations/README.md(생성 기록); care-app/node_modules/lucide-react-native/LICENSE; care-app/assets/sounds/*.mp3 |

## 실제/과거 검증

- 이번 `jest.log`: 53 suites/504 tests 통과, `typecheck.log`: 출력 없음/exit0.
- 이번 `server-check.log`: 일부 라벨 통과 후 HTTP500/57014 타임아웃으로 exit1.
- 이번 `review-evidence.json`: 철분+갑상선약·여드름약 단독 읽기 RPC, 참조 표/공개 인증설정·callback/정책 HTTP 조회. 사용 데이터/심사 계정의 쓰기/삭제 없음.
- `docs/ios-release-2026-10-29/live-data-verification.json`: checkedAt 2026-10-29, 폐기용 계정으로 저장/격리/upsert/삭제 후 접근 불가 검증과 정리 기록. 이번 실험으로 재포장하지 않음.
- `docs/ios-release-2026-10-29/store-readiness-audit.json`: checkedAt 2026-11-02, 당시 심사 계정 서버 로그인 성공. 이번에는 계정 변경/로그인하지 않음.
- `atc-current-public-metadata.json`: 이번 공식 ATC 메타데이터 조회. 이전 적재본의 허가서 아님.

위 소스는 현재 코드/문서이며, 서버 배포본과 제출 JS 전체의 동일성까지 보증하지 않는다. 각 결과가 증명하는 범위를 REPORT_KO.md에서 확인한다.
