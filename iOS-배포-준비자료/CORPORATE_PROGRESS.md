# 법인 iOS 빌드 작업 상태

현재 확정 대상:

| 항목 | 값 |
|---|---|
| 법인 | AhnPharm Inc. |
| Apple ID | [PRIVATE_EMAIL] (사용자 최종 정정) |
| Apple Team ID | 8C8C8SZG55 |
| Bundle ID | com.ahnpharm.modubokyak |
| App Store Connect App ID | 6828423179 |
| SKU | MODUBOKYAK-IOS-001 |
| IPA에서 검증한 버전/빌드 번호 | 1.1.0 / 1 |
| 새 Expo 프로젝트 | @hey9991s-team/goodday / 9a2d6e1c-8def-4482-a528-a843f9271eb0 |
| EAS production 프로필 | production-ahnpharm |
| EAS Update 채널 | production-ahnpharm (기존 개인 빌드와 분리) |

## 완료

- app.json: 새 Bundle ID와 법인 Team ID 지정.
- eas.json: production 및 production-ahnpharm 제출 대상 6828423179, 법인 Team/Apple ID 지정. iOS buildNumber 자동 변경은 꺼서 최초 번호 1을 명시. 향후 재빌드 시 사용 여부 확인 후 증가 필요.
- 기존 개인 앱·빌드·인증서·프로파일은 삭제/철회하지 않음. 기존 개인 App ID 6797708328로 제출하지 않음.
- 약 이름 AI 무동의 자동 전송 제거 및 별도 동의·오류/재시도 구현.
- 53 suites / 504 tests 통과, TypeScript 통과.
- 실제 데이터 검증: live-data-verification.json 참조.
- 데이터 목록 및 App Privacy 근거: APP_PRIVACY.md 참조.

## 현재 빌드/업로드 상태

최종 확인(2026-10-30T09:26:49Z): Apple App Store Connect에서 앱 6828423179의 버전 **1.1.0 / 빌드 1**이 조회됐고 processingState는 **VALID**, expired=false이다. Apple build ID는 31fc2876-e970-4bcf-a024-59a89b7377d1. 재빌드·App Review 제출·공개 출시는 하지 않았다. 이후 웹 작업은 POST_UPLOAD_WEB_TASK.md를 우선 사용한다.

2026-10-30 최신 결과: Key ID YT9XM8CUGF의 팀 API 키로 Apple API의 법인 앱 6828423179와 Bundle/SKU를 실제 대조한 뒤, 기존 빌드를 EAS Submit으로 업로드했다. Submission 22e15b34-de4f-4eac-91e0-5cf9232178ae는 **FINISHED**, 오류 없음. Apple의 빌드 색인/처리 상태는 asc-build-status.json을 확인한다. 재빌드·심사 제출·공개 출시는 하지 않았다. 아래 API 키 미연결/업로드 차단 기록은 해결 전 이력이다.

`corporate-signing-verification.json`의 최근 EAS 조회에서 **buildSigningReady=true**, uploadKeyReady=false를 확인했다. 법인 인증서의 일련번호는 `4767A3A15D44957F6CFD4B50D047314C`이며, 프로파일 본문과 포함된 공개 인증서의 조직 단위가 모두 법인 Team ID와 일치한다. 유효기간은 2027-10-29이다.

2026-10-29 기존 Expo 소유 계정에서 무료 한도 소진으로 빌드가 거절됐다. 이후 사용자가 지정한 새 조직의 기존 프로젝트 `hey9991s-team/goodday`에 연결했으며, **2026-10-30 실제 법인 빌드가 성공했다.**

- 빌드 UUID: b3c83770-76fe-47d3-9e6c-fa95f7491725
- 완료: 2026-10-30T04:56:41.704Z (한국 13:56)
- 빌드 페이지: https://expo.dev/accounts/hey9991s-team/projects/goodday/builds/b3c83770-76fe-47d3-9e6c-fa95f7491725
- IPA: https://expo.dev/artifacts/eas/RSAKQlk_GQXU2hLJvI2JsDCgm1JJn6zCqKX_gzTvztQ.ipa
- IPA SHA256: E72BE27DB9D6BE728568796E92D3F0D559662AD5AC16C193FE9790392F75C123
- IPA 내부의 Info.plist/프로파일/실행 파일 서명 entitlements: 법인 Bundle ID/Team ID, 버전 1.1.0, 빌드 1 일치. certificate serial도 재사용한 법인 인증서와 일치.
- Xcode 26.0 (17A324), iPhoneOS 26.0 SDK. 마이크 사용 설명 없음.
- IPA JS 번들에 새 AI 설명 버튼과 약 이름 전송 동의 문구 포함 확인.
- 생성 바이너리 정적 검증 상세: corporate-ipa-verification.json.
- EAS Git 메타데이터는 마지막 커밋 210a479를 표시하지만 빌드는 이번 미커밋 작업 트리를 포함해 업로드했다. 아직 커밋/푸시는 하지 않았다.

새 Expo 프로젝트에서는 local credentials로 검증한 법인 인증서/P12를 재사용했다. 기존 프로젝트/빌드/개인 자격 증명은 보존했다. 유료 플랜 결제·App Review 제출·공개 출시는 하지 않았다. App Store Connect 업로드 상태는 최종 결과 보고서를 확인한다.

2026-10-30 추가 확인 및 업로드 시도: 법인 서명 검증은 계속 통과했지만 업로드용 API 키는 새 프로젝트에 연결되지 않았다. 정확한 빌드 UUID와 법인 제출 프로필로 `eas submit --non-interactive --no-wait`를 실행했고 `App Store Connect API Keys cannot be set up in --non-interactive mode`로 업로드 전에 종료됐다. App Review/출시 작업은 실행하지 않았다. 웹 AI로 키 준비 및 등록 초안을 진행하는 지시문은 APP_STORE_WEB_TASK.md에 있다.

로컬 iOS Hermes 번들은 `.expo/corporate-export`에 정상 생성했다(3325 modules). 이는 JavaScript 번들 검증이며 서명된 IPA 생성 성공이 아니다.

법인 Apple ID [PRIVATE_EMAIL]으로 사용자가 직접 비밀번호/2FA를 입력해 자격 증명 설정을 완료했다. 앞서 전달된 잘못된 Apple ID의 로그인은 완료하지 않았다. 비밀번호/2FA 코드를 문서에 저장하지 않았다.

## 이전 한도 문제와 대안 (현재 새 조직 빌드는 성공)

- 기존 Mac에서 Xcode·Node·CocoaPods·fastlane을 준비하고 `npx eas-cli build --platform ios --profile production-ahnpharm --local` 실행. EAS 클라우드 빌드 한도를 사용하지 않는다. Expo 로그인 후 저장된 법인 자격 증명을 가져올 수 있다.
- Windows에서 계속하려면 Expo 유료 플랜으로 전환하거나 11월 1일 무료 한도 초기화를 기다린다. 결제는 사용자 결정 사항이다.
- 다른 macOS CI도 가능하나 별도 서명/보안 설정과 해당 서비스의 사용 한도·비용을 확인해야 한다.
- Mac으로 옮길 때는 Git에 아직 커밋되지 않은 이번 변경도 함께 가져가야 한다. 원격 저장소만 clone하면 법인 설정과 AI 동의 수정이 빠질 수 있다.
- 공식 안내: https://docs.expo.dev/build-reference/local-builds/

## 인증 뒤 수행 순서

1. `01-법인-Apple-인증.ps1`: production-ahnpharm → 법인 Apple ID → 팀 8C8C8SZG55 → Build Credentials → All. 기존 인증서를 삭제/철회하지 않는다.
2. EAS 자격 증명을 읽기 전용 검사한다. 인증서 팀, 프로파일 팀/본문 TeamIdentifier/application-identifier, 유효기간, App Store 배포 유형을 모두 확인한다.
3. 통과 후에만 `eas build --platform ios --profile production-ahnpharm --non-interactive --no-wait`를 실행한다.
4. 완성된 IPA에서 Bundle ID/버전/빌드 번호, embedded provisioning profile 및 서명 entitlement의 Team ID를 확인한다. 빌드 로그의 Xcode/SDK도 확인한다.
5. 법인 제출 자격 증명과 대상 6828423179를 확인한 후 빌드 UUID를 명시해 `eas submit --platform ios --profile production-ahnpharm --id <법인-빌드-UUID>`로 업로드한다. `--latest`나 `--auto-submit`은 사용하지 않는다.
6. App Store Connect의 업로드 처리 결과를 확인하되 App Review 제출/출시는 하지 않는다.

## 남은 제품/운영 검증

- `여드름약` 서버 데이터 공백, 실제 iPhone/iPad 알람/사진/로그인/접근성 확인.
- Supabase Apple provider에 새 Bundle ID audience 추가 여부 확인. 기존 client ID는 유지.
- 공개 웹 개인정보처리방침과 앱 내 AI 전송 동의 설명 일치.
- 기존 로컬 약 이름 캐시의 계정 삭제 시 잔존 여부 및 삭제 설명 정합성.
- 보관 기간/백업/제3자 처리 지역 및 로그의 운영 관리자 확인.

인증 전에는 법인 서명 준비 완료/빌드 성공/업로드 성공이라고 보고하지 않는다.
