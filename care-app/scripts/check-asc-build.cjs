// 법인 API 키로 업로드된 빌드 처리 상태를 읽기만 한다. 심사/출시 API는 호출하지 않는다.
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { createPrivateKey, sign } = require('node:crypto');
const root = path.resolve(__dirname, '..');
const settings = JSON.parse(fs.readFileSync(path.join(root, 'eas.json'), 'utf8')).submit['production-ahnpharm'].ios;
assert.equal(settings.ascAppId, '6828423179');
assert.equal(settings.appleTeamId, '8C8C8SZG55');
const key = createPrivateKey(fs.readFileSync(path.resolve(root, settings.ascApiKeyPath)));
const b64 = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const unsigned = `${b64({ alg: 'ES256', kid: settings.ascApiKeyId, typ: 'JWT' })}.${b64({ iss: settings.ascApiKeyIssuerId, iat: now, exp: now + 600, aud: 'appstoreconnect-v1' })}`;
const token = `${unsigned}.${sign('sha256', Buffer.from(unsigned), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
(async () => {
  const url = new URL('https://api.appstoreconnect.apple.com/v1/builds');
  for (const [name, value] of Object.entries({
    'filter[app]': settings.ascAppId, 'filter[version]': '1', include: 'preReleaseVersion',
    'fields[builds]': 'version,processingState,uploadedDate,expired,preReleaseVersion',
    'fields[preReleaseVersions]': 'version,platform', limit: '10',
  })) url.searchParams.set(name, value);
  const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(30000) });
  const data = await response.json();
  if (!response.ok) throw new Error(`ASC HTTP ${response.status}: ${(data.errors ?? []).map((e) => `${e.code}: ${e.detail ?? e.title}`).join('; ')}`);
  const builds = data.data.map((build) => ({
    id: build.id, buildNumber: build.attributes.version,
    processingState: build.attributes.processingState, uploadedDate: build.attributes.uploadedDate,
    expired: build.attributes.expired,
    version: data.included?.find((v) => v.type === 'preReleaseVersions' && v.id === build.relationships?.preReleaseVersion?.data?.id)?.attributes.version,
  }));
  const result = { checkedAt: new Date().toISOString(), ascAppId: settings.ascAppId,
    bundle: 'com.ahnpharm.modubokyak', builds, appReviewSubmittedByThisTask: false, publishedByThisTask: false };
  console.log(JSON.stringify(result, null, 2));
  fs.writeFileSync(path.join(root, '..', 'docs', 'ios-release-2026-10-29', 'asc-build-status.json'), JSON.stringify(result, null, 2));
})().catch((error) => { console.error(error.message); process.exitCode = 1; });
