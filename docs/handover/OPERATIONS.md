# 운영 계정·배포 인수인계

이 문서는 내부용입니다. 자격 증명 값은 포함하지 않습니다. 실제 권한 이전은 소유자가 후임자를 초대하고 후임자가 접근을 확인하는 별도 작업입니다.

## 접근 권한 인계표

| 대상 | 후임자에게 필요한 항목 | 확인 방법 |
| --- | --- | --- |
| Git 저장소 | 원격 읽기/쓰기·리뷰 권한, 현재 작업 보존 브랜치 | 원격·브랜치·PR 접근 확인 |
| Expo/EAS | `hey9991s-team/goodday` 조직·프로젝트 역할, 결제 담당 | 프로젝트 설정·빌드·channel 열람 |
| Apple Developer | AhnPharm Inc. 법인 팀 초대, 인증서 접근 역할 | Team ID 대조 |
| App Store Connect | 기존 법인 앱 접근·필요 역할·계약 담당 | 앱 ID·Bundle ID·버전·연결 빌드 확인 |
| Supabase | 조직·운영/개발 프로젝트·DB/함수 권한 | project ref·Auth·SQL·함수 설정 열람 |
| 카카오 | 앱 소유/팀 권한, Redirect URI·동의 항목 | 닉네임 직접 OAuth 설정 확인 |
| Vercel·도메인 | 기존 콜백과 새 회사 사이트 각각의 프로젝트·DNS 권한 | 실제 배포 주소·콜백 접근 확인 |
| OpenAI | 운영 조직·프로젝트 역할·사용량/보관 설정 | Edge가 쓰는 키의 소속 확인, 값은 출력 금지 |
| 데이터 제공기관 | 신청자 계정·승인·원본·이용 조건 | 정확한 판본·가공 범위·허가 기록 |
| 비공개 보관함 | 서명 자격 증명·심사 계정·연락처·계약 | 팀 보관함 접근과 소유자 지정 |

GitHub·Expo·Supabase 등 계정 공유보다 조직 초대를 사용합니다. 소유자·결제·장애 대응 연락 담당은 팀의 비공개 문서에 지정해야 합니다. 이 문서만으로 이전 완료로 처리하지 않습니다.

## 법인 iOS 대상 — 반드시 대조

| 항목 | 값 |
| --- | --- |
| 법인 | AhnPharm Inc. |
| Apple Team ID | `8C8C8SZG55` |
| Bundle ID | `com.ahnpharm.modubokyak` |
| ASC 앱 ID | `6828423179` |
| SKU | `MODUBOKYAK-IOS-001` |
| Expo 프로젝트 | `https://expo.dev/accounts/hey9991s-team/projects/goodday` |
| EAS 프로필·channel | `production-ahnpharm` |
| 현재 앱 버전·빌드 | `1.1.0 (2)` |
| 기기 | `ios.supportsTablet=false`, 기존 IPA 검사 `UIDeviceFamily=[1]` |
| EAS 빌드 | `924bfca3-8b89-40ba-b3ff-eb5994ceeac7` |
| ASC 연결 빌드 | `4734fc60-fc6c-4946-88f8-673ed08f8fd4` |

개인 앱 ID `6797708328`은 업로드 대상이 아닙니다. 기존 개인 앱·빌드·인증서·프로파일을 삭제하거나 철회하지 않습니다. 법인 팀·대상이 확인되지 않으면 서명·업로드를 중단합니다. 기존 법인 앱을 중복 생성하지 않습니다.

## 서명·빌드·업로드 구분

`eas.json`의 법인 프로필은 현재 `credentialsSource: local`, iOS `autoIncrement: false`, CLI `appVersionSource: local`입니다. 새 빌드 시 `app.json`의 iOS buildNumber를 기존 업로드와 겹치지 않게 관리해야 합니다. `package.json` 버전은 스토어 버전의 기준이 아닙니다.

로컬 `.expo/ahnpharm-signing/`과 `credentials.json` 등은 저장소에 포함되지 않는 서명 자산입니다. 새 PC에 Git clone만 해서는 production 서명을 재현할 수 없습니다. 소유자가 승인한 비공개 보관함으로 인계하고 인증서 만료·개인키 대응·프로파일 Team/Bundle을 확인합니다.

ASC API 키 파일·Key/Issuer 식별 정보는 현재 로컬 설정과 안전한 보관함을 대조합니다. 공개 문서·ZIP·로그에 키 본문을 넣지 않습니다. 기존 개인 팀의 인증서를 법인 앱 서명에 재사용하지 않습니다.

새 배포가 별도로 승인되면 다음 결과를 릴리스 명세에 기록합니다.

1. 소스 커밋·작업 트리 변경 여부·lockfile 해시·Node/npm/EAS 버전.
2. 프로필·channel·runtimeVersion·버전·buildNumber·Team·Bundle·ASC 대상.
3. 테스트·타입·서버·실기기 결과의 각각의 범위.
4. 빌드 ID·IPA SHA256·서명 Team·Bundle·기기 지원 범위 검사.
5. 업로드 결과·Apple 처리 상태·버전에 연결한 빌드.
6. 심사 제출 여부·공개 출시 여부. 업로드가 이 둘을 의미하지 않음.

기존 `care-app/scripts/*release*.cjs`, `prepare-asc-upload.cjs` 등은 실제 빌드·업로드·스토어 변경을 수행할 수 있습니다. `audit` 이름만 보고 실행하지 말고 소스·인자·대상을 먼저 읽으세요. 이번 인수인계 작업에서 이들 변경 동작을 실행하지 않았습니다.

## OTA와 서버 변경

배포 바이너리·EAS Update·서버 SQL/함수는 별도로 바뀔 수 있습니다. 현재 로컬 코드가 심사 중 빌드에서 실행된다고 가정하지 않습니다. `app.json`의 runtimeVersion 정책과 `eas.json`의 channel, 실제 EAS update 목록을 함께 확인합니다.

OTA는 네이티브 모듈·권한·서명·iPad 지원 변경을 대신하지 못합니다. 장애 복구는 이미 확인된 호환 빌드/업데이트·DB 백업 및 변경 이력을 기준으로 계획하며, 검증되지 않은 롤백 명령을 운영에 실행하지 않습니다.

## 웹 경로 유지

`landing/kakao-callback.html`과 `modubokyak.vercel.app`은 기존 카카오 로그인 중계 경로입니다. 회사 사이트는 별도 `modubokyak-com/web` 저장소의 `modubokyak.com`입니다. 중계를 옮기려면 카카오 Redirect URI·앱 auth 코드·새 바이너리 및 구버전 호환을 함께 확인합니다. 현재 경로를 먼저 삭제하지 않습니다.
