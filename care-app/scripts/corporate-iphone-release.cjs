// 법인 1.1.0(2) 업로드 조회 및 기존 스토어 초안의 빌드 연결만 수행한다. 심사/출시 API 없음.
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { createPrivateKey, sign } = require('node:crypto');
const root = path.resolve(__dirname, '..');
const outputDir = path.join(root, '../docs/ios-release-2026-11-02');
const s = JSON.parse(fs.readFileSync(path.join(root, 'eas.json'), 'utf8')).submit['production-ahnpharm'].ios;
const config = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8')).expo;
assert.equal(s.ascAppId, '6828423179');
assert.equal(s.appleTeamId, '8C8C8SZG55');
assert.equal(config.ios.bundleIdentifier, 'com.ahnpharm.modubokyak');
assert.equal(config.ios.supportsTablet, false);
assert.equal(config.ios.buildNumber, '2');
const enc = (v) => Buffer.from(JSON.stringify(v)).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const unsigned = `${enc({ alg: 'ES256', kid: s.ascApiKeyId, typ: 'JWT' })}.${enc({ iss: s.ascApiKeyIssuerId, iat: now, exp: now + 600, aud: 'appstoreconnect-v1' })}`;
const token = `${unsigned}.${sign('sha256', Buffer.from(unsigned), { key: createPrivateKey(fs.readFileSync(path.resolve(root, s.ascApiKeyPath))), dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
async function request(resource, method = 'GET', body) {
  const response = await fetch(`https://api.appstoreconnect.apple.com/v1/${resource}`, {
    method, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(30000),
  });
  const result = response.status === 204 ? {} : await response.json();
  if (!response.ok) throw new Error(`ASC ${method} HTTP ${response.status}: ${result.errors?.map((e) => `${e.code}: ${e.detail}`).join('; ')}`);
  return result;
}
(async () => {
  const app = (await request(`apps/${s.ascAppId}?fields[apps]=name,bundleId,sku`)).data;
  assert.equal(app.attributes.bundleId, config.ios.bundleIdentifier);
  assert.equal(app.attributes.sku, 'MODUBOKYAK-IOS-001');
  const versions = (await request(`apps/${s.ascAppId}/appStoreVersions?filter[platform]=IOS&limit=20`)).data;
  const version = versions.find((v) => v.attributes.versionString === '1.1.0');
  assert.ok(version);
  const builds = await request(`builds?filter[app]=${s.ascAppId}&filter[version]=2&include=preReleaseVersion&limit=20`);
  const matching = builds.data.filter((b) => builds.included?.find((p) => p.type === 'preReleaseVersions' && p.id === b.relationships?.preReleaseVersion?.data?.id)?.attributes.version === '1.1.0');
  let bound = (await request(`appStoreVersions/${version.id}/build`)).data;
  const previous = (await request('builds/31fc2876-e970-4bcf-a024-59a89b7377d1')).data;
  const report = { checkedAt: new Date().toISOString(), appId: app.id, bundle: app.attributes.bundleId,
    appName: app.attributes.name, version: '1.1.0', state: version.attributes.appStoreState,
    releaseType: version.attributes.releaseType,
    builds: matching.map((b) => ({ id: b.id, build: b.attributes.version, processingState: b.attributes.processingState, expired: b.attributes.expired })),
    connectedBuild: bound ? { id: bound.id, build: bound.attributes.version } : null,
    previousBuild: { id: previous.id, build: previous.attributes.version,
      processingState: previous.attributes.processingState, expired: previous.attributes.expired },
    storeBuildChanged: false, appReviewSubmittedByThisTask: false, betaReviewSubmittedByThisTask: false, releasedByThisTask: false };
  if (process.argv.includes('--connect-build')) {
    const verification = JSON.parse(fs.readFileSync(path.join(outputDir, 'iphone-ipa-verification.json'), 'utf8'));
    assert.equal(verification.passed, true);
    assert.equal(verification.team, '8C8C8SZG55');
    assert.equal(verification.bundle, app.attributes.bundleId);
    assert.equal(verification.buildNumber, '2');
    assert.deepEqual(verification.deviceFamily, [1]);
    assert.equal(version.attributes.appStoreState, 'PREPARE_FOR_SUBMISSION');
    assert.equal(matching.length, 1);
    assert.equal(matching[0].attributes.processingState, 'VALID');
    assert.equal(matching[0].attributes.expired, false);
    if (bound?.id !== matching[0].id) {
      await request(`appStoreVersions/${version.id}/relationships/build`, 'PATCH', { data: { type: 'builds', id: matching[0].id } });
      report.storeBuildChanged = true;
    }
    bound = (await request(`appStoreVersions/${version.id}/build`)).data;
    assert.equal(bound.id, matching[0].id);
    report.connectedBuild = { id: bound.id, build: bound.attributes.version };
  }
  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(path.join(outputDir, 'asc-iphone-release-status.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
})().catch((error) => { console.error(error.message); process.exitCode = 1; });
