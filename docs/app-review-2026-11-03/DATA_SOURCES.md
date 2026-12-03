# 데이터 출처·사용 권한 증빙 현황

2026-11-03 조사. **공식 제공 페이지를 찾은 것과 법인 앱의 실제 적재·변환·표시 방식에 대한 이용권한이 입증된 것은 다르다.** 아래 ‘현재 공식 조건’을 예전 수집 파일에도 자동 적용하지 않는다. 비밀키·사용자 자료·책 원문은 이 문서에 포함하지 않았다.

## 출처별 확인

| 자료/공식 제공자 | 공식 URL·서비스 | 앱에서 쓰는 경로 | 현재 확인한 이용 조건·표시 의무 | 확보 자료 / 미확보 증빙 |
|---|---|---|---|---|
| 건강보험심사평가원 ATC코드 매핑 목록 | https://www.data.go.kr/data/15118958/fileData.do — CSV 및 파일데이터 변환 API. 코드에는 정부 API 런타임 호출이 아니라 CSV 적재가 있음 | scripts/prepare-drug-data.mjs의 ATC 입력 → drug_product 및 성분군 추론 | 공식 카탈로그 현재 **공공누리 제3유형: 출처표시+변경금지**, 무료. ‘무료’와 ‘변경 자유’는 다름. 데이터명·기관·공식 상세 URL·수집판/이용유형 표시를 준비 | 확보: 정제 스크립트·파생 CSV·현재 공식 메타데이터 atc-current-public-metadata.json. 미확보: 실제 원본 파일·다운로드일/버전·당시 약관, 법인 사용 범위, 변경/발췌/정규화·계열 파생 허용 판단/추가 허락. 현재 공개판의 날짜/행수와 과거 seed가 동일하다는 증거 없음 |
| 식품의약품안전처 의약품안전사용서비스(DUR) 병용금기 자료 | 관련 공식 API: https://www.data.go.kr/data/15059486/openapi.do / https://apis.data.go.kr/1471000/DURPrdlstInfoService03 | prepare-drug-data.mjs의 ‘병용금기 품목리스트’ CSV → dur_product_ingredient, dur_contraindication. 성분 염 표기 제거·쌍 정렬·중복 통합·사유 선택. 앱은 Supabase에서 조회 | **관련 공식 API**의 현재 카탈로그는 ‘이용허락범위 제한 없음’(catalog/15059486/openapi.json에서 확인). 단, 이 조건을 이름이 비슷한 과거 CSV에 대신 적용할 수 없음. 고시번호는 일부 화면에서 표시됨 | 확보: 스크립트·seed CSV·정부 API 메타데이터/공식 고시 출처 경로. 미확보: **실제 사용한 CSV의 정확한 다운로드 공식 URL/판본/이용조건은 확인 불가**. 이 API가 원본이라는 증거도 없음. 원수집 담당자가 일치 자료/허락을 확보해야 함 |
| 식약처 식품안전나라 I0030 | https://www.foodsafetykorea.go.kr/api/openApiInfo.do?svc_no=I0030 — 건강기능식품 품목제조 신고사항 현황 | tools/hff/fetch_hff.py → load-hff SQL → interaction.hff_product/hff_product_ingredient → RPC 이름/원료 매핑 | 공식 이용방법에 회원·서비스 신청·이용약관 동의·개인/기업·용도 기재 절차가 있음. 현 운영 법인의 신청·승인·동의 여부는 미확인. 구체적인 저작권 유형/표시 조건은 실제 서비스 약관·데이터별 조건 대조 필요 | 확보: 소스·SQL, 공식 서비스/신청 안내. 미확보: 법인 서비스 신청 증빙(키 가림), 사용한 CSV/변경일·판본·약관·필요한 출처 표시 확인 |
| 식약처 식품안전나라 I2710 | https://www.foodsafetykorea.go.kr/api/openApiInfo.do?menu_grp=MENU_GRP31&menu_no=661&show_cnt=10&start_idx=1&svc_no=I2710 — **건강기능식품 품목분류정보**(코드의 ‘원료별 정보’ 명칭에 해당) | fetch_hff.py, build_limits_sql.py → substance_limit, 원료/섭취량 자료 | I0030과 같은 서비스 신청/약관 확인 필요. 수집/공식 갱신 주기와 앱 DB의 실제 최신성은 별개 | 확보: 수집·변환 소스와 limits SQL. 미확보: 신청·약관·실제 수집본/정확한 버전·현재 DB 대조 |
| interaction 규칙 DB의 책·논문·고시·자체 작성문 | docs/data-spec.md:583의 evidence(citation/locator/url/source_type), rule_evidence 설계. 공식/원문 URL은 **개별 evidence 행 확인 전에는 확인 불가** | interaction_rule summary_ko/what_happens_ko/what_to_do_ko 및 조건·등급 → quick_check_v1 → 화면 | 저작권 있는 문장/표/DB를 출처만 붙여 자유 이용한다고 주장할 수 없음. 원문 구매나 약사 검수만으로 복제/파생/배포 허락이 입증되는 것도 아님 | 확보: schema 설명·RPC migration·과거 검수 참고표. 미확보: 실제 evidence 인용 목록, 책 제목/판본/쪽, 권리자/저작권 허락·계약, 작성자 권리 귀속, 활성 규칙별 약사 검수자·자격·승인 기록. docs/quick-check-rules.md는 미검수 참고표라 검수 증명 아님 |
| OpenAI AI 출력 | https://developers.openai.com/api/docs/guides/your-data — 로컬 서버는 Chat Completions/gpt-4o-mini | 선택 사진 OCR, AI 약 설명. 로컬 druginfo에는 공식 데이터 검색/인용 검증 로직 없음 | 공식 데이터/임상 검수문과 구별. 기본 API 입력/출력은 학습에 사용하지 않으나 오남용 로그 보관 가능(기본 최대30일, 예외 있음). 실제 조직 동의/데이터 제어 적용은 미확인 | 확보: 프롬프트·호출/동의 코드. 미확보: 실제 법인 조직/계약·모델/배포 설정·ZDR/MAM 적용·출력 검수/의료 주장 근거. OpenAI API 사용이 의료기기 승인이나 정부 데이터 사용 허가는 아님 |

ATC의 WHO 분류를 사용한다고 해서 이 앱이 WHO의 직접 승인이나 라이선스를 받았다고 쓰지 않는다. HIRA 데이터의 제공조건 및 제3자 권리 조건을 확인해야 하며, 직접 WHO DB를 호출하는 클라이언트 경로는 발견되지 않았다.

## 보호되는 기타 자산

- **Pretendard 폰트**: App.tsx:49에서 로컬 OTF4개를 로드. 공식 [Pretendard LICENSE](https://github.com/orioncactus/pretendard/blob/main/packages/pretendard/dist/LICENSE.txt)는 SIL OFL1.1, 재배포 시 저작권/라이선스 포함 등 조건이 있다. 현재 assets/fonts에서 별도 LICENSE/OFL 문서를 찾지 못했지만 폰트의 내부 name/라이선스 메타데이터·IPA의 충족 여부는 별도 검증해야 한다. 누락 위반으로 단정하지 않는다. 실제 파일의 원 배포판/라이선스 고지를 확보할 것.
- **Lucide 아이콘**: node_modules/lucide-react-native/LICENSE에 ISC 및 Feather 파생 아이콘 관련 고지가 있다. 현재 패키지의 고지는 로컬 확보됨. 앱에 필요한 제3자 고지 보존 여부·배포판 일치를 확인해야 한다. 패키지 이름만으로 모든 아이콘을 MIT라고 일괄 표시하지 않는다.
- **일러스트·로고**: assets/illustrations/README.md에 2026-08-20 ImageGen 생성·파생 작업 기록이 있다. 이는 작업 기록이며 법인 권리 귀속/제3자 상표 비침해를 확정하는 법적 증명은 아니다. 원 생성 계정/관련 약관·디자이너 양도/브랜드 소유 확인이 필요하다.
- **알람 MP3**: 앱은 내장 파일을 재생한다. 오래된 scripts/generate-sounds.mjs에는 서버 TTS로 고정 MP3를 만드는 개발 절차가 남아 있지만 이를 현재 파일의 생성·이용허락 증명으로 볼 수는 없다. 실제 음원 제작/원본·권리 기록을 담당자에게 확인할 것. 사용 중 앱이 사용자 문장을 외부 TTS로 보낸다는 뜻은 아니다.
- **회사 사업자·약사/의료 관련 자료**: 필요 시 실제 법인 사업자 증빙, 실제 책임 검수자의 자격/역할·서명, 의도된 사용 목적에 대한 관할 규제 검토/인허가 자료를 소유자가 제공해야 한다. 사업자등록·개발자 계정·면책문구만으로 의료기기 해당/비해당·규제 면제를 확정하지 않는다.

## 표시 현황과 필요한 조치

1. QuickCheckResultScreen.tsx:77 및 InteractionScreen.tsx:116은 DUR 고시번호가 있을 때 출처를 표시한다.
2. 약 검색 결과의 HIRA 기관·데이터명·상세 URL·라이선스, 규칙별 책/논문 인용, 건강기능식품 원본별 표시가 충분히 제공되는지는 현재 화면 코드에서 확인되지 않았다. 근거 등급 표시를 개별 출처 인용과 혼동하지 않는다.
3. 정확한 원본/이용조건을 확인한 뒤 출처·라이선스 안내와 필요한 자료별 고지를 설계해야 한다. 이 작업에서 앱 화면은 수정하지 않았다.
4. 제3유형의 데이터 축약/형식변경/계열 파생이 허용 범위인지 제공기관/권리자에 문의하고 기록을 확보한다. 기술적 변환이 무조건 허용/금지된다고 이 보고서가 법률 판단을 대신하지 않는다.

## 권한 증빙 체크리스트

| 자료 | 현재 확보 상태 | 담당자에게 받을 것 |
|---|---|---|
| ATC/DUR 실제 수집본 식별 | 정제 코드·파생 seed만 있음 | 원본 파일 해시·버전·공식 URL·수집일·조건 캡처 |
| API 서비스 신청/허가 | 계정/발급 정보 접근 안 함 | 법인 사용 주체·신청 용도·유효 승인 화면. 키는 반드시 가림 |
| 약사 검수/규칙 출처 | 문서 설계·주석만 확인 | EVIDENCE_READONLY.sql로 citation/locator/url 및 활성 승인 상태; 검수 확인서·필요한 자격 자료 |
| 출판물/제3자 문구 사용 | 확인 불가 | 인용/가공/재배포 범위를 설명하는 허락/계약·자체 작성 증빙 |
| 의료기기/의료 서비스 상태 | 확인 불가 | 관할 검토 결과, 해당하면 정식 신고·인증·자격. 없으면 있다고 답하지 않기 |
| 폰트·아이콘·그림·음원 | 일부 고지/작업 기록 있음 | 원본/배포판별 라이선스·저작권 고지·법인 권리 귀속 |

**현재 자료만으로 Apple 6번의 모든 권한 입증은 완료되지 않았다.** 영어 답변에도 이 한계를 반영했다. 문서 링크를 찾았다고 ‘허가서 첨부 완료’로 바꾸지 않는다.

공식 참고:
- [ATC 제공 페이지](https://www.data.go.kr/data/15118958/fileData.do), [현재 기계판독 메타데이터](https://www.data.go.kr/catalog/15118958/fileData.json)
- [관련 DUR API 메타데이터](https://www.data.go.kr/catalog/15059486/openapi.json) — 사용한 CSV와의 동일성은 미확인
- [공공누리 유형·표시 안내](https://www.kogl.or.kr/info/userGuide.do)
- [식품안전나라 서비스 신청 방법](https://www.foodsafetykorea.go.kr/api/howToUseApi.do)
- [Apple 계정 삭제 요구](https://developer.apple.com/support/offering-account-deletion-in-your-app/)
