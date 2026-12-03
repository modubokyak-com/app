// EAS의 메타데이터와 로컬/원격 프로파일을 검사한다. 비밀값은 출력/보고서에 저장하지 않는다.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const { X509Certificate, createPrivateKey } = require('node:crypto');
const TEAM = '8C8C8SZG55';
const BUNDLE = 'com.ahnpharm.modubokyak';
const ASC = '6828423179';
const cliRoot = process.argv[2];
const reportFile = process.argv[3];
if (!cliRoot) throw new Error('사용법: node scripts/verify-corporate-signing.cjs <eas-cli 경로> [결과.json]');
const root = path.resolve(__dirname, '..');
const config = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8')).expo;
const eas = JSON.parse(fs.readFileSync(path.join(root, 'eas.json'), 'utf8'));
assert.equal(config.ios.bundleIdentifier, BUNDLE);
assert.equal(config.ios.appleTeamId, TEAM);
assert.equal(eas.submit.production.ios.ascAppId, ASC);
assert.equal(eas.submit.production.ios.appleTeamId, TEAM);
const req = createRequire(path.resolve(cliRoot, 'package.json'));
const SessionManager = req('./build/user/sessionManager').default;
const gql = req('graphql-tag');
const { parse } = req('./build/credentials/ios/utils/provisioningProfile');
const session = new SessionManager();
const client = session.getGraphqlClient({ accessToken: session.getAccessToken(), sessionSecret: session.getSessionSecret() });
const summary = { checkedAt: new Date().toISOString(), bundle: BUNDLE, team: TEAM, ascAppId: ASC, buildSigningReady: false, uploadKeyReady: false };
(async () => {
  const { data, error } = await client.query(gql`
    query CorporateSigningReadOnly($fullName: String!) {
      app { byFullName(fullName: $fullName) {
        id
        iosAppCredentials {
          appleTeam { appleTeamIdentifier appleTeamName }
          appleAppIdentifier { bundleIdentifier }
          appStoreConnectApiKeyForSubmissions { id appleTeam { appleTeamIdentifier } }
          iosAppBuildCredentialsList {
            iosDistributionType
            distributionCertificate { serialNumber validityNotAfter appleTeam { appleTeamIdentifier } }
            provisioningProfile { id status expiration provisioningProfile appleTeam { appleTeamIdentifier } }
          }
        }
      } }
    }
  `, { fullName: `@${config.owner}/${config.slug}` }, { requestPolicy: 'network-only' }).toPromise();
  if (error) throw new Error(error.message);
  const entry = data.app.byFullName.iosAppCredentials.find((item) => item.appleAppIdentifier.bundleIdentifier === BUNDLE);
  if (entry?.appleTeam) assert.equal(entry.appleTeam.appleTeamIdentifier, TEAM, 'EAS 앱 자격 증명의 Apple 팀 불일치');
  let cert, profile;
  if (eas.build['production-ahnpharm'].ios.credentialsSource === 'local') {
    summary.signingSource = 'local';
    const local = JSON.parse(fs.readFileSync(path.join(root, 'credentials.json'), 'utf8')).ios;
    const encoded = fs.readFileSync(path.resolve(root, local.provisioningProfilePath)).toString('base64');
    const localProfile = parse(encoded);
    const forge = req('node-forge');
    const binary = fs.readFileSync(path.resolve(root, local.distributionCertificate.path)).toString('binary');
    const p12 = forge.pkcs12.pkcs12FromAsn1(forge.asn1.fromDer(binary), local.distributionCertificate.password);
    const certBags = p12.getBags({ bagType: forge.pki.oids.certBag })[forge.pki.oids.certBag];
    const signing = certBags.find((bag) => bag.cert.subject.getField('OU')?.value === TEAM)?.cert;
    assert.ok(signing, '로컬 P12에서 법인 인증서를 찾지 못했습니다.');
    const keys = p12.getBags({ bagType: forge.pki.oids.pkcs8ShroudedKeyBag })[forge.pki.oids.pkcs8ShroudedKeyBag];
    assert.ok(keys.some((bag) => bag.key?.n?.equals(signing.publicKey.n)), '로컬 P12의 개인키 불일치');
    cert = { serialNumber: signing.serialNumber, validityNotAfter: signing.validity.notAfter };
    profile = { provisioningProfile: encoded, expiration: localProfile.ExpirationDate };
  } else {
    summary.signingSource = 'remote';
    const credentials = entry?.iosAppBuildCredentialsList.find((item) => item.iosDistributionType === 'APP_STORE');
    assert.ok(credentials?.distributionCertificate && credentials?.provisioningProfile, 'App Store 인증서/프로파일 없음');
    cert = credentials.distributionCertificate;
    profile = credentials.provisioningProfile;
  }
  if (cert.appleTeam) assert.equal(cert.appleTeam.appleTeamIdentifier, TEAM, '배포 인증서 팀 불일치');
  if (profile.appleTeam) assert.equal(profile.appleTeam.appleTeamIdentifier, TEAM, '프로파일 팀 불일치');
  assert.ok(new Date(cert.validityNotAfter).getTime() > Date.now(), '배포 인증서 만료');
  assert.ok(new Date(profile.expiration).getTime() > Date.now(), '프로파일 만료');
  const plist = parse(profile.provisioningProfile);
  assert.equal(plist.TeamIdentifier[0], TEAM, '프로파일 본문의 TeamIdentifier 불일치');
  assert.equal(plist.Entitlements['com.apple.developer.team-identifier'], TEAM);
  assert.equal(plist.Entitlements['application-identifier'], `${TEAM}.${BUNDLE}`);
  assert.equal(plist.Entitlements['get-task-allow'], false);
  assert.ok(!plist.ProvisionedDevices && !plist.ProvisionsAllDevices, 'App Store용이 아닌 프로파일');
  const serial = (text) => text.replace(/^0+/, '').toUpperCase();
  const profileCertificate = plist.DeveloperCertificates.map((der) => new X509Certificate(
    Buffer.isBuffer(der) ? der : Buffer.from(der, 'base64'),
  )).find((candidate) => serial(candidate.serialNumber) === serial(cert.serialNumber));
  assert.ok(profileCertificate, '프로파일에 EAS 배포 인증서의 일련번호가 없습니다.');
  assert.ok(profileCertificate.subject.split('\n').includes(`OU=${TEAM}`), '프로파일 내 배포 인증서의 조직 단위(Team ID) 불일치');
  assert.ok(new Date(profileCertificate.validTo).getTime() > Date.now(), '실제 배포 인증서 만료');
  summary.buildSigningReady = true;
  summary.certificateSerial = cert.serialNumber;
  summary.certificateSubject = profileCertificate.subject;
  summary.certificateExpires = cert.validityNotAfter;
  summary.profileId = profile.id;
  summary.profileName = plist.Name;
  summary.profileUUID = plist.UUID;
  summary.profileExpires = profile.expiration;
  summary.profileApplicationIdentifier = plist.Entitlements['application-identifier'];
  const key = entry?.appStoreConnectApiKeyForSubmissions;
  const localUpload = eas.submit['production-ahnpharm'].ios;
  if (localUpload?.ascApiKeyPath) {
    assert.equal(localUpload.ascAppId, ASC);
    assert.equal(localUpload.appleTeamId, TEAM);
    const keyObject = createPrivateKey(fs.readFileSync(path.resolve(root, localUpload.ascApiKeyPath)));
    assert.equal(keyObject.asymmetricKeyType, 'ec');
    assert.equal(keyObject.asymmetricKeyDetails.namedCurve, 'prime256v1');
    assert.ok(localUpload.ascApiKeyId && localUpload.ascApiKeyIssuerId);
    summary.uploadKeyReady = true;
    summary.uploadKeySource = 'local';
    summary.uploadKeyId = localUpload.ascApiKeyId;
  } else if (key) {
    assert.equal(key.appleTeam?.appleTeamIdentifier, TEAM, '제출 API 키의 Apple 팀 불일치');
    summary.uploadKeyReady = true;
  }
})().catch((error) => {
  summary.error = error.message;
  process.exitCode = 1;
}).finally(() => {
  console.log(JSON.stringify(summary, null, 2));
  if (reportFile) fs.writeFileSync(reportFile, JSON.stringify(summary, null, 2));
});
