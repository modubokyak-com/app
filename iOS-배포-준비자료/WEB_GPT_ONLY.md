# 웹 조작 GPT 전용 — 현재 남은 작업

이 파일과 APP_PRIVACY_DECISIONS.md, PUBLIC_POLICY_PATCH.md, DEVICE_CHECKLIST.md를 첨부한다. 키·인증서·심사 계정 비밀번호는 첨부하지 않는다.

---

모두의 복약의 **기존 법인 앱** 스토어 준비를 마무리해 줘. 아래 완료된 작업을 반복하지 마라.

## 대상과 금지 사항

- Apple ID [PRIVATE_EMAIL] / Provider AhnPharm Inc. (129642585)
- Team 8C8C8SZG55 / Bundle com.ahnpharm.modubokyak
- 앱 https://appstoreconnect.apple.com/apps/6828423179 / SKU MODUBOKYAK-IOS-001
- 기존 버전 1.1.0 / 빌드 1, Apple build ID 31fc2876-e970-4bcf-a024-59a89b7377d1
- API 재확인: 빌드 VALID, 버전에 연결됨, PREPARE_FOR_SUBMISSION, MANUAL 출시.
- **재빌드·재업로드·OTA 업데이트·키 발급·앱 중복 생성·심사 제출·공개 출시 금지.**
- 개인 앱 6797708328과 개인 팀, 기존 개인/법인 인증서·프로파일은 수정·삭제·철회하지 마라. 법인 대상이 다르면 중단하고 보고해라.

## App Store Connect에서 할 일

1. 법인 Provider와 위 앱 ID/Bundle을 먼저 확인한다. 기존 이름·부제·설명·키워드·URL, 무료/대한민국, 저장된 16+ 등급은 현재값을 보존한다. 새로운 경고가 있으면 원문을 기록한다.
2. 심사 연락처는 사용자 지정값으로 이미 저장·재조회 검증됐다: 안석찬 / [PRIVATE_PHONE] / official@modubokyak.com. 다시 입력할 필요 없이 표시값을 확인하고 유지한다. 앱 사용자 전화번호 수집과 혼동하지 않는다.
3. 저장된 심사 이메일/비밀번호는 유지한다. 로컬 검증에서 실제 Supabase 로그인 및 환자 프로필 조회가 HTTP 200이었다. 이것을 iPhone 앱 로그인 성공으로 쓰지 않는다. 비밀번호를 채팅·문서·스크린샷에 노출하지 않는다. 심사 계정 삭제 테스트도 하지 않는다.
4. APP_PRIVACY_DECISIONS.md에 따라 기존 6종 초안의 목적/연결/추적 세부값을 확인하고 사진·기기 ID·충돌/진단 항목을 보완해 저장한다. 보관 미확인 사항은 별도로 기록한다. 선택 기능이라는 이유로 사진을 제외하거나 무작위 설치 ID를 무조건 익명이라고 답하지 않는다. 공개 정책과 운영 확인이 끝나기 전에는 App Privacy 게시를 완료했다고 보고하지 않는다. 조건 충족 후 App Privacy의 게시만 진행할 수 있으며 앱 심사 제출/출시와 구별한다.
5. 사용자가 제공한 **실제 법인 앱 iPhone/iPad 캡처**만 필수 슬롯에 업로드한다. 현재 한국어 슬롯은 0개다. DEVICE_CHECKLIST.md의 캡처 순서와 Apple 현재 규격을 참고한다. 캡처가 없으면 목록을 요청하고 이 단계만 남긴다. Android/웹 화면이나 합성 UI로 대신하지 않는다.
6. 앱 정보의 콘텐츠 권한 항목은 의약품 데이터·이미지·텍스트 등의 사용 권한 근거를 소유자에게 확인한 뒤 답한다. 출처 URL만으로 사용 허가를 단정하지 않는다. 의료기기 상태는 실제 기능·의도된 용도·관련 신고/인증 자료에 따라 소유자가 확인해야 한다. 앱의 면책 문구만으로 법적 상태를 확정하지 않는다.
7. 개발자 계정/Business의 계약 상태와 법인 계정 경고를 확인하고 계약명·상태·요구 조치를 기록한다. 법적 계약 동의는 Account Holder가 내용을 검토해 직접 처리하도록 남긴다. 결제 플랜을 새로 구매하지 않는다.

## 웹에서 운영자가 확인할 일

- 공개 정책 https://modubokyak.com/privacy/ 는 아직 자동 전송이라고 설명한다. PUBLIC_POLICY_PATCH.md를 원본 담당자에게 적용한다. `modubokyak-com/web`의 HTML은 생성물이므로 브라우저 GitHub 편집으로 직접 고치지 않는다. 원본 iCloud 접근과 생성/배포가 안 되면 미완료로 보고한다.
- Supabase 프로젝트 atzosfqrzsfrveympcfj의 Authentication → Sign In / Providers → Apple에서 허용 client ID/audience에 com.ahnpharm.modubokyak이 있는지 확인한다. Apple provider Enabled만으로는 부족하다. 누락이면 기존 값과 개인 앱 client ID를 유지하면서 새 Bundle ID만 추가 후 저장한다. 비밀키·client secret·JWT는 출력하지 않는다. 최종 성공은 실기기 Apple 로그인으로 확인한다.
- Supabase 관리 권한이 있으면 BACKEND_READONLY_CHECKS.sql의 조회를 실행하고, 리전·로그/백업 보관 정책·배포된 Edge Function의 OpenAI 저장 옵션도 확인한다. 마이그레이션, purge 함수 실행, 운영 데이터 삭제는 하지 않는다. 권한이 없으면 확인 불가로 남긴다.
- OpenAI 조직의 Data Controls에서 승인된 ZDR/MAM 및 실제 사용 엔드포인트의 적용 여부를 확인한다. 설정에 접근 못 하면 기본 보관 가능성을 유지한다. 법적 약속을 임의로 바꾸지 않는다.

## 완료 보고 형식

법인/앱/버전/빌드 → 저장한 항목 → App Privacy 유형별 목적/연결/추적 → 공개 정책 배포 URL/검증 결과 → 운영 확인 → 미완료와 담당자 순으로 보고한다. 저장/게시/기기 테스트를 구별한다. 심사 제출과 출시를 하지 않았음을 명시한다.

웹 AI만으로 완료할 수 없는 작업: 실제 iPhone/iPad 앱 조작·알람/AI 동의/계정 삭제 테스트·원본 캡처, 접근 불가능한 iCloud 원본 수정/빌드, 소유자의 법적 판단·계약 동의. 이 작업을 완료로 표시하지 마라.
