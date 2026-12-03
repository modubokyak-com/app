# 법인 iPhone 전용 1.1.0 (2)

**완료:** EAS 빌드 및 Apple 업로드 성공, Apple VALID 확인, 스토어 1.1.0 초안의 빌드를 2로 교체하고 재조회했다. Apple build ID 4734fc60-fc6c-4946-88f8-673ed08f8fd4. 기존 빌드 1도 VALID/미만료 상태로 남아 있다. 심사·베타 심사 제출 및 출시는 하지 않았다. 최신 웹 지시문은 WEB_NEXT_STEPS.md다.

사용자 요청: 기존 개인 앱은 보존하고 iPad 전용 지원을 제외한 법인 빌드를 생성·업로드한다. App Review/베타 심사 제출 및 공개 출시는 하지 않는다.

고정 대상: AhnPharm Inc. / Apple Team 8C8C8SZG55 / com.ahnpharm.modubokyak / App Store Connect 6828423179 / Expo hey9991s-team/goodday.

변경: ios.supportsTablet=false, 버전 1.1.0 유지, 빌드 번호 2. 최종 IPA의 UIDeviceFamily=[1]을 확인해야 한다. iPad의 iPhone 호환 모드 실행까지 차단한다는 의미는 아니다.

로컬 검증: 53 suites / 504 tests 통과, TypeScript 검사 통과. 법인 인증서·프로파일·개인키 일치 및 업로드 키 준비 확인(signing-verification.json). 실기기 동작이나 기존 보관/삭제 미확인 사항까지 해결됐다는 뜻은 아니다.

진행 상태는 build-result.json, iphone-ipa-verification.json, submission 결과, asc-iphone-release-status.json을 우선한다. 파일이 없거나 빌드가 VALID가 아니면 업로드 완료로 보고하지 않는다. 기존 1.1.0(1)의 검증 보고서와 구분한다.

업로드 완료 후 웹 담당자는 기존 스토어 초안이 새 빌드 2를 가리키는지 확인한다. 기존 설명·스크린샷·개인정보 신고를 임의로 초기화하지 않는다. iPhone 캡처만 준비하며, 현재 App Store Connect 필수 슬롯과 비교한다.
