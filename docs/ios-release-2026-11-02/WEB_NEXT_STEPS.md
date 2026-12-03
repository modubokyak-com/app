# 웹 GPT에 전달 — iPhone 전용 새 빌드 업로드 완료

2026-11-02 최신 결과다. 기존 지시문의 1.1.0 (1) 및 iPad 캡처 요구보다 아래를 우선한다.

- 대상: AhnPharm Inc. / Apple Team 8C8C8SZG55 / ASC 앱 6828423179 / com.ahnpharm.modubokyak.
- 새 버전/빌드: **1.1.0 (2)**. Apple build ID **4734fc60-fc6c-4946-88f8-673ed08f8fd4**.
- Apple 처리 VALID, 스토어 1.1.0 초안에 새 빌드 2 연결 완료. 상태 PREPARE_FOR_SUBMISSION, 출시 MANUAL.
- EAS build: https://expo.dev/accounts/hey9991s-team/projects/goodday/builds/924bfca3-8b89-40ba-b3ff-eb5994ceeac7
- EAS upload: https://expo.dev/accounts/hey9991s-team/projects/goodday/submissions/c80e3f0b-1eef-4881-b23e-f88452250008 (FINISHED).
- IPA 검증: Team 8C8C8SZG55, UIDeviceFamily=[1], supportsTablet=false. iPad 전용 지원 제외. iPad의 iPhone 호환 모드까지 차단하는 설정은 아니다.
- 기존 1.1.0 (1), 개인 앱 6797708328, 개인/법인 서명 자격 증명은 삭제하지 않았다.

## 이제 웹에서 확인할 항목

1. https://appstoreconnect.apple.com/apps/6828423179 에서 법인 Provider, 스토어 초안의 선택 빌드 **2**를 확인하고 유지한다. 재빌드/재업로드하지 않는다.
2. 기존 이름·설명·가격·지역·연령·심사 연락처·로그인 정보·개인정보 신고를 유지한다. 앞서 저장한 iPhone 캡처 6장의 필수 슬롯 충족 여부를 확인한다. iPad 캡처는 이번 범위에서 제외한다.
3. 기존 App Privacy 9종 초안 및 정책/제공자 보관 설정 확인은 별개로 남아 있다. 공개 정책의 옛 자동 AI 전송 문구와 실제 동의를 일치시킨다. 기존 개인정보 세부 입력 자료를 따른다.
4. TestFlight에 새 빌드 2가 표시되는지 확인한다. 업로드와 테스터 설치 가능 상태는 다르다. 외부 테스터 [PRIVATE_EMAIL]의 초대는 별도의 베타 승인 상태를 확인해야 하며, 승인 전 설치 가능/메일 발송 완료로 보고하지 않는다. 테스터에게 법인 관리 권한을 임의로 부여하지 않는다.
5. **App Review/베타 심사 제출·공개 출시·유료 플랜 구매는 하지 않는다.** 사용자에게 현재 상태와 남은 항목을 보고한다.

## 검증 결과

로컬 53 suites / 504 tests 및 TypeScript 통과. 완성 IPA의 버전/빌드/서명 Team/프로파일/Bundle/Apple 로그인 entitlement/업데이트 URL/UIDeviceFamily 확인. Apple 업로드 및 VALID, 스토어 빌드 연결 재조회 완료. 실기기 알람·Apple 로그인·AI 동의 등 이전 미검증 항목은 자동으로 해결됐다는 뜻이 아니다.
