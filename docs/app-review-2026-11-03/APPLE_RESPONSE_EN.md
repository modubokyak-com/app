# Draft response to Apple — requested items 2–6

Owner instructions (not part of the response): This is an evidence-based draft for AhnPharm Inc., app 6828423179, version 1.1.0, build 2. Confirm the team’s actual-iPhone video against build 2. Item 6 is not fully substantiated: obtain the rights and regulatory documentation listed in DATA_SOURCES.md/REMAINING.md before representing authorization as verified. No document or video has been uploaded by this audit. Do not copy these owner instructions into App Review Notes. A shorter draft is APP_REVIEW_NOTES_EN.txt.

## 2. Purpose, target audience, and value

Modubokyak (“모두의 복약”) is a Korean-language medication and supplement management app operated by AhnPharm Inc. It is designed primarily for people managing their own medicines, including older adults who benefit from large text and touch-based controls.

The app helps users maintain a medication list, set local reminders, record whether a scheduled dose was taken, postponed or skipped, and review selected medication/supplement combinations that may warrant a discussion with a pharmacist or healthcare professional. Its value is organizing daily medication routines and making selected reference information easier to access. It does not provide an in-app consultation, issue prescriptions, sell medicines, or determine treatment. This intended-use description is not a claim of regulatory approval or exemption.

The app does not include caregiver accounts, public posts, comments, private messaging, in-app payments or subscriptions. A system share sheet can send a fixed invitation to the public web check page; it does not include the user's medication list or check results. The app uses on-screen guidance and touch input rather than microphone recording, speech recognition or live text-to-speech generation.

## 3. Setup and access to main features

The reviewed app is version 1.1.0, build 2, bundle ID com.ahnpharm.modubokyak. It targets iPhone with minimum iOS 15.1. Its native device family is iPhone; this does not claim to disable Apple's iPhone compatibility mode on an iPad.

Please use the existing email/password demo credentials in the separate App Review “Sign-in information” fields. No Kakao account is required for this access route. We do not repeat the password in Notes or video. The account and its stored review credentials have not been changed by this audit.

- **Check without signing in:** Complete the introductory screens, select “1분 점검하고 시작하기”, choose medication/supplement inputs and relevant background information, then select “내 복용 분석하기”. The check requires network access. As a reproducible test input, the available options “철분” and “갑상선약” returned a reference rule in the backend check; this is a test scenario, not dosing advice.
- **Sign in / sign up:** Open the login screen, choose “이메일로 계속하기”, and use “이메일로 로그인”. New users can switch to email registration and then enter their name and complete the terms, privacy and sensitive-information consent screen. Apple and Kakao login are optional alternatives. Check-result saving and medication schedules/reminders require sign-in.
- **Manual registration:** Open “내 약장”, use its add-medication control, and select “직접 입력” or “약 이름으로 찾기”. Enter or choose a medicine, set its time, repeat days and other schedule fields, then save. Manual registration requires no sample file or photo.
- **Photo registration:** From the same registration menu, select “사진으로 등록”, take/select an image, and accept the separate photo-transfer disclosure if desired. Review and correct the extracted medicines and schedule before saving. Use an image containing no real patient information. OCR is an optional AI-assisted input method; it is not a verified prescription.
- **Reminders and history:** Allow notification permission, schedule a test reminder a few minutes ahead, and open the notification to record a dose, snooze or skip. View history under “복약 기록”. Local delivery depends on iOS settings and device conditions; we do not guarantee delivery under all conditions.
- **AI explanation:** Open a medicine's detail screen and select “AI 약 설명 보기”. The medication-name transfer has its own disclosure, separate from photo consent. Merely opening the detail screen is not intended to initiate this AI request. Declining it does not disable schedule/reminder management.
- **Deletion:** Open “더보기” → the name/account card → “계정 관리” → “계정 삭제”, or “더보기” → “개인정보 설정” → “모든 데이터 삭제”. The implementation calls an authenticated deletion RPC and then attempts notification cancellation and local-session cleanup. Production physical cascades, provider-token revocation and all device cleanup have not been fully verified. Two medication-name caches can remain in build 2. Please do not delete the shared demo account; use a separate disposable account for destructive tests.

An actual-iPhone demonstration video is being prepared by our team. It is not yet attached, and we are not representing device tests as completed.

## 4. External services, tools, and platforms

- **Supabase Auth:** Email/password accounts and authentication sessions, Apple identity-token verification, and sessions established through the custom Kakao bridge.
- **Supabase Postgres, Data API and SQL RPC:** User profiles/consent, schedules, dose records, saved check results, medicine reference tables, and rule-based checks. Check inputs include medicine/supplement names and selected age/health information. Selected product-use events are also stored for functionality/analysis.
- **Supabase Edge Functions:** Server-side Kakao authentication-code exchange/session creation and the proxy for the optional AI features.
- **Apple Sign in with Apple:** Optional iOS authentication using the Apple identity token and nonce, and the name when provided.
- **Kakao Login:** Optional OAuth authentication requesting a nickname; the server processes the Kakao member identifier. This implementation uses Kakao REST OAuth directly rather than Supabase's Kakao provider.
- **Vercel-hosted callback and our public website:** The callback at modubokyak.vercel.app returns OAuth results to the app's URL scheme. modubokyak.com provides policy/support pages and the public check-page invitation destination. The latest development branch separately defines Supabase website events with random browser/visit identifiers, page/step/entry data and referring domains. These are separate from iOS dose events; deployed website/retention settings remain to be confirmed.
- **OpenAI API:** The local server implementation uses Chat Completions with gpt-4o-mini for photo-to-schedule extraction and general drug explanations after separate consent. The photo or selected drug name is sent through the Supabase proxy. The drug-name request body does not contain the user's name, email or schedule. Deployed model settings and organization-specific retention controls still require operator confirmation.
- **Korean public reference datasets:** HIRA ATC product mapping, MFDS DUR material, and MFDS Food Safety Korea services I0030 and I2710 are imported into our backend reference tables. Users' inputs are queried against Supabase; we did not find a client path sending patient data to those government APIs. This is not a connection to Korea's clinical prescribing/dispensing DUR system.
- **Notifee and iOS local notifications:** The active code schedules time-based local notifications on the device. expo-notifications is also present as a dependency/sound configuration plugin; no Expo Push-token registration or remote push-service calls were found in the reviewed client paths.
- **Expo/EAS Update:** App update checks/delivery and associated installation/error metadata. EAS Build/Submit and App Store Connect/TestFlight are development/distribution tools, distinct from the end-user application services.

No payment processor, advertising SDK, Sentry or Firebase integration was found in the reviewed app paths. On-device image selection, storage, fonts and sharing use React Native/Expo/native components; package presence alone is not treated as proof of a separate remote service.

The one-minute check and combination warnings use stored rules and imported reference data rather than a live generative-AI decision. AI drug explanations are generated text, not quotations from an official drug label. Provider-side processing/log retention is separate from our application's database storage.

## 5. Regional differences and limitations

We cannot confirm identical operation in all regions. The interface, prompts and content are Korean; no app-level language selector or country/IP-based feature switch was found in the reviewed client/server source. The binary's development-region metadata does not indicate a translated English interface.

Medication and supplement coverage is based primarily on South Korean product/reference datasets. Products sold elsewhere, foreign brand names and other countries' treatment or regulatory standards are not comprehensively covered. Unresolved inputs and unassessed conditions are limitations rather than confirmation of safety.

Apple/Kakao authentication, our web callback, Supabase access and the optional AI services depend on account eligibility, provider configuration, network accessibility, availability and provider country policies. Kakao is optional and email/password access is available. Overseas-account/overseas-network operation has not been verified. OpenAI is accessed by the backend proxy; we do not infer worldwide availability from that architecture.

Reminder calculation uses device-local date/time and iOS notification permissions. Device timezone/DST changes, travel, Focus/silent settings and OS versions may affect delivery. Timezone-change behavior has not been tested on the submitted build. App Store distribution territories are a separate setting from code-level regional behavior.

## 6. Regulated-industry and protected-material documentation

The app's implemented purpose is medication organization and reference support. We are not claiming that the software has medical-device clearance, that a company registration establishes authorization to provide regulated healthcare, or that a disclaimer establishes a legal exemption. The responsible owner needs to confirm the applicable classification and provide any required regulatory credentials or documented determination.

Source identification is partly documented: the HIRA ATC mapping catalogue is https://www.data.go.kr/data/15118958/fileData.do; MFDS Food Safety Korea services I0030 and I2710 are documented on foodsafetykorea.go.kr. The current ATC catalogue specifies Korea Open Government License Type 3 (attribution/no modification). The exact imported release and the scope permitted for our processing still need to be verified. A related MFDS DUR API is catalogued at https://www.data.go.kr/data/15059486/openapi.do, but we have not established that this API was the source of the particular imported DUR CSV.

Our rule database design references books, papers and notices through evidence/citation records. Those production records, publication permissions and signed professional-review evidence were not accessible in this audit. Therefore, we cannot truthfully state that all protected content rights and professional/regulatory credentials have been substantiated. Public-source links, source code and developer-account membership are not substitutes for those documents. Relevant font/icon licences and the provenance of illustrations, branding and alarm audio also need to be retained with the actual distributed assets.

The outstanding documentation must be supplied and verified by the responsible owner before a final authorization claim is submitted. No unverified licence, approval number or attachment is asserted in this response.
