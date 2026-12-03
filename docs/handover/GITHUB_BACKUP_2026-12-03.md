# 노트북 반납 전 GitHub 보존 기록

기준일: 2026-12-03. 기존 `Apple7575/ai-bokkyak` 주소는 GitHub API에서 공개 저장소 `modubokyak-com/app`으로 확인되었습니다. 로컬 origin도 현재 주소 `https://github.com/modubokyak-com/app.git`으로 정리했습니다.

## 보존 범위

현재 소스 변경, 법인 iPhone 빌드 설정, AI 전송 동의 수정·테스트, 배포/검증 도구, 기존 심사 조사, README, 포트폴리오·인수인계 문서 및 전달 ZIP을 Git 이력으로 보존합니다. 원격 main에 먼저 반영된 웹 이벤트 SQL·데이터 문서도 유지합니다.

공개 업로드용 배포 문서·감사 JSON·ZIP의 개인 이메일·전화번호는 `[PRIVATE_EMAIL]`, `[PRIVATE_PHONE]`로 가렸습니다. Apple 로그인 이메일은 EAS 설정에서 제거했고 인증 보조 스크립트는 `EXPO_APPLE_ID` 환경 변수를 요구합니다. 심사 연락처 저장 도구는 `REVIEW_CONTACT_FIRST_NAME`, `REVIEW_CONTACT_LAST_NAME`, `REVIEW_CONTACT_PHONE`, `REVIEW_CONTACT_EMAIL`을 요구합니다. 법인 앱·Team·Bundle 식별자는 유지합니다. API 키 본문·비밀번호는 포함하지 않습니다.

이전 2026-11-15 문서의 '커밋·push 미수행'은 당시 상태입니다. 이번 사용자의 GitHub 보존 요청에 따라 커밋과 원격 업로드를 진행하며 최종 결과는 GitHub main의 실제 이력으로 확인합니다. 과거 검증 날짜·빌드·심사 상태를 현재 승인 상태로 바꾸지 않습니다.

## 이번 확인

### 다른 브랜치·작업 폴더

사용자가 다른 브랜치까지 보존하도록 추가 요청했습니다. 아래 작업은 main에 기능 병합하지 않고 각 브랜치에 별도 저장합니다.

| 작업 폴더 | 브랜치 | 로컬 변경 |
| --- | --- | --- |
| 현재 폴더 | `main` | 법인 설정·동의 수정·문서·심사 조사·인수인계 |
| `pomfret` | `feat/quick-check-conditions` | 웹 실행용 Metro/Notifee shim·폰트 처리, lockfile, DB 검토 PDF·검수 시트 |
| `queenfish` | `feat/senior-friendly-redesign` | 기존 브랜치 이력과 로컬 lockfile |
| `sheepshead` | `sheepshead` | 기존 브랜치 이력과 로컬 lockfile |

조회 시 로컬 태그와 stash는 없었습니다. 원격에만 있는 기존 브랜치도 삭제하지 않습니다. main 이외 브랜치의 기능 검증을 이번에 새로 완료했다는 뜻은 아닙니다. 각 브랜치에 저장된 옛 Apple 설정은 현재 법인 배포 설정으로 사용하지 않습니다.

- 자동 테스트: Jest 53개 스위트·504개 통과.
- TypeScript: `npx tsc --noEmit` exit 0.
- 원본 로그: 로컬 `care-app/.expo/github-backup-2026-12-03-tests.log`, `github-backup-2026-12-03-types.log`.
- 앱 빌드·OTA·업로드·심사 제출·출시·서버 변경은 실행하지 않습니다.
- 기존 2026-11-15 인계 스냅샷은 날짜가 있는 과거 기록으로 보존합니다.

## GitHub에 넣지 않은 자료 — 반납 전 별도 이관 필수

| 자료 | 현재 로컬 위치 | 이관 방법 |
| --- | --- | --- |
| Apple API 개인키·배포 인증서·프로파일 | `care-app/.expo/ahnpharm-signing/` | 법인 소유자의 비공개 보관함 또는 암호화 저장장치 |
| 인증서 비밀번호 등 서명 설정 | `care-app/credentials.json` | 서명 자산과 함께 비공개 이관 |
| 로컬 서비스 비밀값 | `supabase.txt`, `landing/.env.local` 등 | 팀 비밀 관리 도구로 필요한 값만 이관 |
| 서비스 로그인·조직 접근 | Apple·Expo·Supabase·카카오·Vercel·OpenAI | 후임자 조직 초대, 소유자·결제 권한 확인 |
| 공개용 가림 처리 전 자료 | `care-app/.expo/pre-publish-originals-2026-12-03/` | 필요하면 내부 보관함 이관. 공개 저장소에 올리지 않음 |
| 로컬 APK·기타 빌드 산출물 | 루트 `care-mvp.apk`, `.expo/` 등 | 재현이 불가능하거나 필요한 파일만 별도 보관 |

`node_modules/`, 생성된 Android/iOS 디렉터리, 캐시와 로그는 Git 대상이 아닙니다. GitHub clone만으로 개인키·인증서 비밀번호·로그인 권한이 복원되지는 않습니다. 노트북 초기화·개인키 삭제·기존 계정 권한 회수는 이번 작업에서 하지 않습니다.
