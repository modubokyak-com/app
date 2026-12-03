// App Store Connect API로 정확한 앱 접근을 확인한 뒤 제출 프로필을 구성한다.
// 개인키/JWT는 출력하거나 보고서에 저장하지 않는다.
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { createPrivateKey, sign, createHash } = require('node:crypto');
const root = path.resolve(__dirname, '..');
const keyPath = process.argv[2], issuerId = process.argv[3];
const keyId = 'YT9XM8CUGF', appId = '6828423179', bundle = 'com.ahnpharm.modubokyak';
assert.ok(keyPath && issuerId);
assert.equal(path.basename(keyPath), `AuthKey_${keyId}.p8`);
assert.match(issuerId, /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
const configPath = path.join(root, 'eas.json');
const eas = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const app = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8')).expo;
assert.equal(app.ios.bundleIdentifier, bundle);
assert.equal(app.ios.appleTeamId, '8C8C8SZG55');
assert.equal(eas.submit.production.ios.ascAppId, appId);
const privateKeyBytes = fs.readFileSync(keyPath);
const privateKey = createPrivateKey(privateKeyBytes);
assert.equal(privateKey.asymmetricKeyType, 'ec');
assert.equal(privateKey.asymmetricKeyDetails.namedCurve, 'prime256v1');
const b64 = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const payload = `${b64({ alg: 'ES256', kid: keyId, typ: 'JWT' })}.${b64({ iss: issuerId, iat: now, exp: now + 600, aud: 'appstoreconnect-v1' })}`;
const token = `${payload}.${sign('sha256', Buffer.from(payload), { key: privateKey, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
(async () => {
  const endpoint = new URL(`https://api.appstoreconnect.apple.com/v1/apps/${appId}`);
  endpoint.searchParams.set('fields[apps]', 'name,bundleId,sku');
  const response = await fetch(endpoint, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(30000) });
  const json = await response.json();
  if (!response.ok) throw new Error(`App Store Connect HTTP ${response.status}: ${(json.errors ?? []).map((e) => `${e.code}: ${e.detail ?? e.title}`).join('; ')}`);
  assert.equal(json.data.id, appId);
  assert.equal(json.data.attributes.bundleId, bundle, '키가 접근한 앱의 Bundle ID 불일치');
  assert.equal(json.data.attributes.sku, 'MODUBOKYAK-IOS-001', '법인 앱 SKU 불일치');
  const ipaPath = path.join(root, '.expo', 'ahnpharm-1.1.0-1.ipa');
  const sha = createHash('sha256').update(fs.readFileSync(ipaPath)).digest('hex').toUpperCase();
  assert.equal(sha, 'E72BE27DB9D6BE728568796E92D3F0D559662AD5AC16C193FE9790392F75C123');
  const localKeyPath = `.expo/ahnpharm-signing/AuthKey_${keyId}.p8`;
  fs.mkdirSync(path.dirname(path.join(root, localKeyPath)), { recursive: true });
  fs.copyFileSync(keyPath, path.join(root, localKeyPath));
  eas.submit['production-ahnpharm'].ios = {
    ascAppId: appId, appleTeamId: '8C8C8SZG55',
    ascApiKeyPath: localKeyPath, ascApiKeyId: keyId, ascApiKeyIssuerId: issuerId,
  };
  fs.writeFileSync(configPath, JSON.stringify(eas, null, 2) + '\n');
  const result = {
    checkedAt: new Date().toISOString(), appStoreApiAccessVerified: true,
    ascAppId: appId, bundle, sku: json.data.attributes.sku, appName: json.data.attributes.name,
    appleTeamIdFromVerifiedSigning: app.ios.appleTeamId, keyId, issuerId,
    ipaSha256: sha, submissionProfile: 'production-ahnpharm',
    privateKeyStoredOnlyInIgnoredLocalDirectory: true,
  };
  fs.writeFileSync(path.join(root, '..', 'docs', 'ios-release-2026-10-29', 'asc-api-verification.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
})().catch((error) => { console.error(error.message); process.exitCode = 1; });
