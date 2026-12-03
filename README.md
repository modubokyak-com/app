# 모두의 복약 · Modubokyak

고령층이 약·영양제를 등록하고 복약 알림·기록·조합 점검을 이용하는 한국어 모바일 앱입니다. 기획, 사용자 흐름·UI 설계, 앱 개발, Supabase 백엔드 구성, 테스트, 법인 iOS 빌드·심사 대응까지 단독으로 수행했습니다.

| 구분 | 내용 |
| --- | --- |
| 역할 | 단독 기획·설계·개발, 기여도 100% |
| 앱 | TypeScript · React Native 0.81 · Expo SDK 54 · React Navigation |
| 서버 | Supabase Auth · PostgreSQL · RLS · RPC · Edge Functions |
| 기기 기능 | Notifee 로컬 알림 · AsyncStorage · Apple 로그인 · 사진 선택 |
| AI | 서버 프록시를 통한 OpenAI 사진 추출·약 설명, 기능별 전송 동의 |
| 자동 검증 | 2026-11-15 작업 트리: Jest **53개 스위트 / 504개 테스트 통과**, TypeScript 검사 통과 |
| iOS 단계 | 법인 iPhone용 **1.1.0 (2)** 업로드·Apple 빌드 처리 완료. 버전 심사 상태 **REJECTED**, 승인·공개 출시 전 |

## 주요 기능

<img src="docs/portfolio/images/quick-check.png" width="280" alt="모두의 복약 1분 점검 약 선택 화면" />

App Store Connect 등록 원본 중 개인 이름이 없는 화면입니다. 2026-11-15 내려받았으며 이번 작업에서 새로 실행한 실기기 테스트를 의미하지 않습니다.

| 흐름 | 구현 |
| --- | --- |
| 로그인 전 1분 점검 | 약·영양제와 배경 정보를 선택하고 서버 규칙으로 조합 점검 |
| 가입·로그인 | 이메일/비밀번호, Apple, 카카오 직접 OAuth. 저장·알림부터 로그인 |
| 내 약장 | 수동·검색·선택적 사진 등록, 복용 시간·요일 설정 |
| 알림·기록 | 로컬 알림, 복용 완료·미복용·재알림, 날짜별 기록·이행률 |
| 오프라인 기록 | 계정별 미전송 변경 보관 및 재전송 |
| 선택적 AI | 사진과 약 이름 전송 동의 분리, 약 설명은 명시적 버튼으로 요청 |
| 계정 관리 | 프로필·동의·로그아웃·계정 삭제 경로 |

환자 본인이 사용하는 앱이며 보호자 열람 기능은 없습니다. TTS·STT·마이크 입력 없이 화면 글자·터치와 알람 소리로 안내합니다. 조합 점검을 진단·처방으로 표현하지 않습니다.

## 구조

```mermaid
flowchart LR
  User[사용자] --> App[React Native / Expo]
  App --> Local[AsyncStorage · 복약 Outbox · 알림 스냅샷]
  App --> Alarm[Notifee / iOS·Android 로컬 알림]
  App --> Auth[Supabase Auth]
  Auth --> Login[이메일 · Apple · 카카오 세션]
  App --> DB[PostgreSQL / RLS / RPC]
  DB --> Rules[참조 데이터 · 조합 점검 규칙]
  App --> Consent[기능별 AI 전송 동의]
  Consent --> Edge[Supabase Edge Function]
  Edge --> AI[OpenAI · 사진 추출 / 약 설명]
```

규칙 기반 점검과 생성형 AI의 역할을 분리했습니다. 참조 데이터의 판본·이용 권한 및 의료기기 분류 검토는 별도 확인 과제입니다.

## 핵심 구현

- **중복 기록 방지:** 복약 시각 복합 고유 제약과 upsert로 재탭·재전송을 처리했습니다.
- **오프라인 큐:** 최신 변경을 보관하고 항목 토큰을 비교해 오래된 성공 응답이 새 입력을 지우지 않게 했습니다.
- **알림 동기화:** 로컬 revision 비교로 서버 조회 중 추가·삭제한 일정을 보존합니다.
- **플랫폼별 알림:** iOS 48시간 예약 창과 Android 알람 권한별 예약 경로를 구성했습니다.
- **계정별 AI 동의:** 기능·계정·동의 세대를 확인해 로그아웃 중 도착한 늦은 동의가 다른 계정에 적용되지 않게 했습니다.
- **고령층 UI:** 본문 18px·주요 터치 영역 56px 이상 기준으로 디자인 토큰을 구성했습니다.

문제·해결·회귀 테스트는 [상세 사례](docs/portfolio/PROJECT_CASE_STUDY_KO.md), 수치와 검증 범위는 [검증 근거](docs/portfolio/EVIDENCE.md)에 정리했습니다.

## 저장소 안내

| 경로 | 역할 |
| --- | --- |
| [`care-app/`](care-app/README.md) | 실제 모바일 앱·테스트·SQL/Edge Function·네이티브 플러그인 |
| `src/` · 루트 `package.json` | 초기 React/Vite 화면 프로토타입. 모바일 앱과 별도 |
| [`landing/`](landing/README.md) | 기존 카카오 콜백과 웹 주소 리다이렉트 유지 |
| [`docs/`](docs/README.md) | 데이터 설계·개발 기록·인수인계·포트폴리오 |
| `docs/superpowers/` · `docs/voice-guide/` | 과거 설계 기록. 현재 앱 사양과 구분 |

회사 사이트·웹 점검은 별도 저장소 [modubokyak-com/web](https://github.com/modubokyak-com/web)에서 관리합니다.

## 실행·검증

```bash
cd care-app
npm ci
npm test -- --runInBand
npx tsc --noEmit
```

전체 기능은 Notifee 네이티브 모듈을 포함한 개발 빌드가 필요합니다. [앱 실행 안내](care-app/README.md)를 확인하세요. 루트 `npm run dev`는 초기 웹 프로토타입 실행 명령입니다.

## 포트폴리오·인수인계

- [포트폴리오 자료 모음](docs/portfolio/README.md)
- [이력서에 붙여넣을 문구](docs/portfolio/RESUME_KO.md)
- [설계·문제 해결 사례](docs/portfolio/PROJECT_CASE_STUDY_KO.md)
- [발표·면접 답변](docs/portfolio/INTERVIEW_QA_KO.md)
- [후임자 인수인계 시작](docs/handover/README.md)

자동 테스트·서버 검사·실기기 검증·출시 상태는 구분해 기록합니다. 사용자 수·복약 개선율·성능 향상 비율은 측정 근거 없이 기재하지 않았습니다. 기존 [자산 출처](ATTRIBUTIONS.md)를 보존하며, 외부 데이터·폰트·이미지의 권리는 단독 개발 기여도와 별개입니다.
