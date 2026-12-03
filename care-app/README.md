# 모두의 복약 모바일 앱 개발 안내

실제 제품 앱은 이 폴더의 React Native + Expo 프로젝트입니다. [프로젝트 소개](../README.md)와 [후임자 인수인계](../docs/handover/README.md)를 함께 확인하세요.

## 준비·실행

- Expo SDK 54 호환 Node.js/npm. 이번 자동 테스트·타입 검사는 Windows의 Node 24.18.0/npm 11.17.0에서 통과했습니다. 네이티브 빌드 검증 환경과는 구분합니다. 저장소에 Node 버전 고정 파일이 없으므로 팀의 정상 구동 버전을 기록하세요.
- Android: Android Studio·SDK·에뮬레이터 또는 USB 디버깅 기기.
- iOS 로컬 실행: macOS·Xcode·서명 권한·iPhone. Windows에서는 iOS 로컬 빌드 불가.
- Notifee가 필요하므로 전체 기능은 Expo Go 대신 개발 빌드에서 확인합니다.

```bash
cd care-app
npm ci
npm run android
# macOS에서 iOS를 실행할 때
npm run ios
```

이미 설치한 개발 빌드에 Metro를 연결하려면 `npm run start:dev`를 사용합니다. 네이티브 실행 명령은 네이티브 디렉터리를 생성할 수 있으므로 실행 후 Git 변경을 확인하세요.

## 설정

앱은 `app.json`의 `expo.extra`에서 Supabase URL·anon 키를 읽습니다(`src/lib/supabase.ts`). 개발에는 승인된 개발용 프로젝트를 사용하세요. 운영 설정을 그대로 복제해 가입·삭제·적재 테스트를 하지 않습니다.

| 구성 | 위치 | 확인 항목 |
| --- | --- | --- |
| Supabase | `src/lib/supabase.ts`, `supabase/` | Auth·RLS·RPC·서버 SQL 배포 상태 |
| Apple | `src/lib/auth.ts` | Team·Bundle ID·audience·서명 권한 |
| 카카오 | `src/lib/auth.ts`, `supabase/functions/ai/`, `../landing/` | 직접 OAuth → 서버 교환 → Supabase 세션 |
| OpenAI | `supabase/functions/ai/index.ts` | 서버 시크릿과 전송 동의 |
| 알림 | `src/lib/notifications.ts`, `plugins/withAlarmReceiver.js` | Notifee·OS 권한·기기 설정 |
| EAS | `eas.json`, `app.json` | 개발용과 법인 production 프로필 구분 |

서버 시크릿 이름은 `OPENAI_API_KEY`, `KAKAO_REST_KEY`, `KAKAO_CLIENT_SECRET`입니다. Supabase 기본 서버 환경 변수도 함수에서 읽습니다. 값·Apple 키·인증서·프로파일·`credentials.json`을 문서나 커밋에 복사하지 않습니다. 앱 anon 키와 서버 service-role 키는 용도가 다릅니다.

## 검증

```bash
npm test -- --runInBand
npx tsc --noEmit
# 네트워크 사용, 연결 서버를 읽기 전용으로 조회
npm run check:server
```

2026-11-15 현재 작업 트리에서 Jest 53개 스위트·504개 테스트 및 타입 검사가 통과했습니다. 서버 검사는 이번에 재실행하지 않았으며, 과거 전체 검사에서 RPC timeout이 기록되어 있습니다.

자동 테스트는 실제 알림 전달·로그인 콘솔 설정·임상 타당성·운영 SQL 배포 일치를 보증하지 않습니다. [실기기·서버 검증표](../docs/handover/VALIDATION_AND_NEXT_STEPS.md)를 별도로 수행하세요.

## 변경 시 지켜야 할 규칙

1. `repeat_days=[]`는 매일이며 요일은 0=일요일부터 6=토요일입니다.
2. 복약 기록은 `onConflict: "schedule_id,scheduled_for"` upsert로 저장합니다.
3. 복약 확인은 화면 터치입니다. 보호자 역할·TTS·STT를 추가하지 않습니다.
4. 알림 동기화는 계정과 revision을, Outbox 확인 응답은 계정과 항목 토큰을 대조합니다.
5. 디자인은 `src/theme/tokens.ts` 기준입니다. 소리·저장 때문에 버튼 선택을 잠그지 않습니다.

상세 규칙은 [AGENTS.md](../AGENTS.md)를 따릅니다. 오래된 `voice*` 파일·테스트와 서버 `tts` op는 현재 앱이 음성 입출력을 제공한다는 뜻이 아닙니다.

## 배포·DB 변경

법인 iOS 프로필은 `production-ahnpharm`입니다. [배포·접근 권한 인수인계](../docs/handover/OPERATIONS.md)에서 대상을 먼저 확인하세요. 업로드·OTA·심사 제출은 별도 작업입니다. SQL 파일을 이름순으로 일괄 실행하거나 `schema.sql`로 운영 DB를 초기화하지 않습니다.
