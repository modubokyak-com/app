# 웹 조작에 붙여 넣을 최종 지시문

아래 구분선 아래를 복사하고 STORE_METADATA.md, APP_PRIVACY.md와 최신 빌드 결과를 함께 첨부하세요.

---

‘모두의 복약’ 법인 iOS 앱의 스토어 등록 초안을 준비해 줘. 법인 계정과 앱은 이미 생성돼 있고 심사 계정도 보유 중이다. 새 앱 중복 생성, 개인 앱 이전, 법인 가입은 하지 마라.

확정 대상:
- AhnPharm Inc. / Apple ID [PRIVATE_EMAIL] / Team 8C8C8SZG55
- Bundle ID com.ahnpharm.modubokyak
- App Store Connect App ID 6828423179 / SKU MODUBOKYAK-IOS-001
- https://appstoreconnect.apple.com/apps/6828423179
- 새 Expo 프로젝트 https://expo.dev/accounts/hey9991s-team/projects/goodday
- EAS projectId 9a2d6e1c-8def-4482-a528-a843f9271eb0
- 앱 표시명은 모두의 복약. Expo slug goodday와 혼동하지 마라.
- 문의 official@modubokyak.com / 정책 https://modubokyak.com/privacy/ / 삭제 안내 https://modubokyak.com/delete/

진행:
1. 선택 Apple Team이 8C8C8SZG55, Provider가 AhnPharm Inc.인지 확인해라. 다르면 중단해라.
2. App ID 6828423179의 Bundle ID를 실제 화면에서 대조하고 바이너리 처리/버전/빌드 번호를 확인해라. 설정 파일만 보고 업로드 완료라고 하지 마라. 기존 개인 빌드 1.1.0(43)은 법인 앱에 사용하지 마라.
3. STORE_METADATA.md의 설명·부제·키워드·심사 메모를 실제 빌드에 맞춰 저장해라. 의료기기 인증, 치료 효과, 음성 안내/입력, 보호자, 알람 전달 보장을 주장하지 마라.
4. APP_PRIVACY.md를 Apple의 현재 데이터 유형/목적/사용자 연결/추적 설문과 대조해라. 계정·건강정보·사진·알람 로그·Expo 식별/오류 정보를 빠뜨리지 말고 ‘수집 안 함’으로 신고하지 마라. 운영 보관 기간/지역/백업을 지어내지 마라.
5. 새 코드에서는 AI 약 설명 버튼과 약 이름용 별도 동의 뒤에만 OpenAI로 전송한다. 사진 전송 동의와 분리됐으며 약 상세 진입만으로 보내지 않는다. 공개 정책이 이 동작과 일치하는지 확인하고 차이를 기록해라.
6. 심사 계정은 보유 중인 계정을 활용하고 로그인 성공을 확인해라. 비밀번호는 보안 필드에만 입력하고 공개 문서/스크린샷에는 남기지 마라.
7. iPad 지원이 켜져 있다. 실제 iPhone/iPad 화면 캡처와 담당자 연락처를 준비해라. 현재 Apple 필수 스크린샷 슬롯 규격을 확인해라.
8. Supabase Apple provider의 허용 audience에 새 Bundle ID가 포함되는지 관리자 확인이 필요하다. 기존 개인 client ID는 제거하지 마라.
9. 테스트는 504개/타입 검사/iOS JS 번들이 통과했고 실제 Supabase API 저장·격리·삭제 후 접근 불가도 확인했다. 물리 DB 삭제/백업·보관 기간과 실기기 전체 검증은 미완료다. 라이브 라벨 대조는 37건 성공/여드름약 1건 미해석이다.
10. 기존 개인 앱 6797708328, @shawn777/care-app의 빌드/채널/자격 증명은 삭제·변경·철회하지 마라. 심사 제출/공개 출시는 하지 말고, 저장한 초안·실제 빌드 처리 상태·누락 항목을 보고해라.
