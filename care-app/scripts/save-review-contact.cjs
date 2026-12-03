// 사용자가 지정한 법인 앱 심사 연락처만 저장한다. 심사 제출/출시 API는 호출하지 않는다.
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { createPrivateKey, sign } = require('node:crypto');
const root = path.resolve(__dirname, '..');
// Personal contact details are provided by the operator, never stored in source.
const contact = {
  contactFirstName: process.env.REVIEW_CONTACT_FIRST_NAME,
  contactLastName: process.env.REVIEW_CONTACT_LAST_NAME,
  contactPhone: process.env.REVIEW_CONTACT_PHONE,
  contactEmail: process.env.REVIEW_CONTACT_EMAIL,
};
for (const [field, value] of Object.entries(contact)) assert.ok(value, `Missing review contact setting: ${field}`);
const s = JSON.parse(fs.readFileSync(path.join(root, 'eas.json'), 'utf8')).submit['production-ahnpharm'].ios;
assert.equal(s.ascAppId, '6828423179');
assert.equal(s.appleTeamId, '8C8C8SZG55');
const enc = (v) => Buffer.from(JSON.stringify(v)).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const unsigned = `${enc({ alg: 'ES256', kid: s.ascApiKeyId, typ: 'JWT' })}.${enc({ iss: s.ascApiKeyIssuerId, iat: now, exp: now + 600, aud: 'appstoreconnect-v1' })}`;
const jwt = `${unsigned}.${sign('sha256', Buffer.from(unsigned), { key: createPrivateKey(fs.readFileSync(path.resolve(root, s.ascApiKeyPath))), dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
async function request(resource, method = 'GET', body) {
  const response = await fetch(`https://api.appstoreconnect.apple.com/v1/${resource}`, {
    method, headers: { Authorization: `Bearer ${jwt}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`ASC ${method} HTTP ${response.status}`);
  return response.json();
}
(async () => {
  const app = (await request(`apps/${s.ascAppId}`)).data;
  assert.equal(app.attributes.bundleId, 'com.ahnpharm.modubokyak');
  const version = (await request(`apps/${s.ascAppId}/appStoreVersions?filter[platform]=IOS&limit=20`)).data.find((v) => v.attributes.versionString === '1.1.0');
  assert.equal(version?.attributes.appStoreState, 'PREPARE_FOR_SUBMISSION');
  const build = (await request(`appStoreVersions/${version.id}/build`)).data;
  assert.equal(build.id, '31fc2876-e970-4bcf-a024-59a89b7377d1');
  assert.equal(build.attributes.processingState, 'VALID');
  const detail = (await request(`appStoreVersions/${version.id}/appStoreReviewDetail`)).data;
  assert.ok(detail?.id);
  const attributes = contact;
  await request(`appStoreReviewDetails/${detail.id}`, 'PATCH', { data: { type: 'appStoreReviewDetails', id: detail.id, attributes } });
  const saved = (await request(`appStoreReviewDetails/${detail.id}`)).data.attributes;
  for (const [key, value] of Object.entries(attributes)) assert.equal(saved[key], value);
  // 데모 로그인 값은 변경되지 않았는지만 확인하고 출력/보관하지 않는다.
  assert.equal(saved.demoAccountName, detail.attributes.demoAccountName);
  assert.equal(saved.demoAccountPassword, detail.attributes.demoAccountPassword);
  const report = { checkedAt: new Date().toISOString(), ascAppId: s.ascAppId,
    version: '1.1.0 (1)', contactSavedAndReadBack: true, demoCredentialsUnchanged: true,
    reviewSubmitted: false, released: false };
  fs.writeFileSync(path.join(root, '../docs/ios-release-2026-10-29/review-contact-save.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report));
})().catch((error) => { console.error(error.message); process.exitCode = 1; });
