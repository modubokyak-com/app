# 웹 AI에 그대로 붙여 넣기 — 업로드 완료 후 스토어 등록

아래 구분선 아래를 복사하고 STORE_METADATA.md, APP_PRIVACY.md, asc-build-status.json을 함께 첨부하세요. API 키/인증서 파일은 첨부할 필요 없습니다.

---

모두의 복약의 새 법인 iOS 앱 등록 초안을 준비해 줘. **바이너리 업로드와 Apple 처리까지 끝났으므로 재빌드·재업로드·API 키 발급은 하지 마라.**

확정 대상:
- Apple ID: [PRIVATE_EMAIL]
- 법인/Provider: AhnPharm Inc. / 129642585
- Apple Team ID: 8C8C8SZG55
- App Store Connect 앱 ID: 6828423179
- Bundle ID: com.ahnpharm.modubokyak
- SKU: MODUBOKYAK-IOS-001
- 앱 페이지: https://appstoreconnect.apple.com/apps/6828423179
- TestFlight: https://appstoreconnect.apple.com/apps/6828423179/testflight/ios
- 업로드된 버전/빌드: 1.1.0 (1)
- Apple build ID: 31fc2876-e970-4bcf-a024-59a89b7377d1
- 2026-10-30 Apple API 확인 결과: processingState=VALID, expired=false
- EAS 업로드: https://expo.dev/accounts/hey9991s-team/projects/goodday/submissions/22e15b34-de4f-4eac-91e0-5cf9232178ae

작업:
1. AhnPharm Inc. Provider를 선택하고 앱의 ID/Bundle ID를 확인해라. 개인 앱 6797708328이나 개인 Sucheol Jang Provider로 작업하지 마라.
2. TestFlight에서 1.1.0 (1)을 확인하고 경고/누락 항목을 읽어라. 업로드를 다시 하지 마라. 수출 규정 질문은 실제 HTTPS 및 ITSAppUsesNonExemptEncryption=false 설정과 현재 질문을 대조해 답해라.
3. App Store 배포 버전의 버전 번호와 해당 빌드가 연결 가능한지 확인해라. 버전이 다르면 개인 앱을 수정하거나 버전을 지어내지 말고 차이를 보고해라.
4. 첨부 STORE_METADATA.md의 한국어 이름·부제·설명·키워드·심사 메모를 검토해 초안으로 저장해라. 이미 유효한 값은 비교 후 유지해라.
5. 지원 URL은 https://modubokyak.com/ 에 실제 지원 안내가 있는지 확인해 사용하고, 정책 URL https://modubokyak.com/privacy/ 와 문의 official@modubokyak.com을 확인해라. 삭제 안내는 https://modubokyak.com/delete/ 이다.
6. 무료/한국 우선 배포는 제안이므로 기존 가격·국가 설정과 사용자 의도를 확인해라. 카테고리 후보는 의료/건강 및 피트니스. 현재 연령 등급 설문에는 실제 건강 관련 기능에 맞춰 답해라.
7. APP_PRIVACY.md를 실제 App Privacy 설문과 대조해라. 이름·이메일/사용자 ID·건강정보·사진·알람 사용 로그·Expo 설치 식별/오류 정보 등 실제 항목을 검토하고, ‘수집 안 함’으로 신고하지 마라. 사용자 연결/추적/보관 기간/처리 지역은 확인된 근거대로만 입력해라.
8. 새 앱은 AI 약 설명 버튼과 약 이름용 별도 전송 동의 뒤에만 OpenAI에 전송한다. 사진 동의와 별개다. 공개 정책이 이 동작과 일치하는지 확인하고 불일치를 기록해라.
9. 기존 심사 계정을 활용해 실제 로그인을 확인하고 App Review 보안 필드에 입력해라. 비밀번호는 공개 문서/스크린샷/채팅에 남기지 마라. 담당자 실제 성명·전화·이메일이 빠지면 누락 목록에 넣어라.
10. iPad 지원이 켜져 있다. 현재 Apple 필수 슬롯 규격에 맞는 실제 iPhone/iPad 캡처를 사용해라. 실제 환자 데이터·Android 화면·가짜 UI를 제출하지 마라.
11. 운영 확인이 남아 있다: Supabase Apple provider의 새 Bundle ID audience 허용, 실제 iPhone/iPad 로그인·삭제·알람·AI 동의 거절/승인, 공개 정책 정합성, 여드름약 서버 미해석 1건, 기기 약 이름 캐시 잔존과 보관/삭제 설명. 기존 개인 client ID는 제거하지 말고, 미검증 항목을 완료라고 쓰지 마라.
12. 의료기기 인증·치료 효과·보호자·TTS/음성 입력·알람 전달 보장을 주장하지 마라. 안내는 글자와 알람 소리, 입력은 화면 터치다.
13. 앱/키/인증서/Provisioning Profile을 삭제·철회하거나 중복 생성하지 마라. **App Review 심사 제출과 공개 출시는 누르지 마라.** 제출 가능한 구체적인 준비 결과와 남은 항목을 먼저 보고해라.

완료 보고:
- 확인한 법인 Provider, 앱 ID, Bundle ID, 선택 버전/빌드
- 저장한 스토어 항목과 App Privacy 답변 요약
- 사용자에게 필요한 스크린샷/담당자/심사 계정 입력
- 해결이 필요한 운영·실기기 검증 항목
- 심사 제출/공개 출시를 하지 않은 상태
