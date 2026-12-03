// 1.1.0(1)의 스토어 초안을 읽고, 저장된 심사 계정으로 로그인만 검증한다.
// 심사 비밀번호/토큰/사용자 데이터는 출력하거나 파일에 저장하지 않는다.
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { createPrivateKey, sign } = require('node:crypto');
const root = path.resolve(__dirname, '..');
const settings = JSON.parse(fs.readFileSync(path.join(root, 'eas.json'), 'utf8')).submit['production-ahnpharm'].ios;
const extra = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8')).expo.extra;
assert.equal(settings.ascAppId, '6828423179');
const key = createPrivateKey(fs.readFileSync(path.resolve(root, settings.ascApiKeyPath)));
const encode = (v) => Buffer.from(JSON.stringify(v)).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const unsigned = `${encode({ alg: 'ES256', kid: settings.ascApiKeyId, typ: 'JWT' })}.${encode({ iss: settings.ascApiKeyIssuerId, iat: now, exp: now + 600, aud: 'appstoreconnect-v1' })}`;
const jwt = `${unsigned}.${sign('sha256', Buffer.from(unsigned), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
async function asc(resource, params = {}) {
  const url = new URL(`https://api.appstoreconnect.apple.com/v1/${resource}`);
  for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value);
  const res = await fetch(url, { headers: { Authorization: `Bearer ${jwt}` }, signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`ASC read HTTP ${res.status}: ${resource}`);
  return res.json();
}
(async () => {
  const report = { checkedAt: new Date().toISOString(), ascAppId: settings.ascAppId, readOnlyStoreAccess: true, appReviewSubmitted: false, published: false };
  const versions = await asc(`apps/${settings.ascAppId}/appStoreVersions`, { 'filter[platform]': 'IOS', 'fields[appStoreVersions]': 'versionString,appStoreState,releaseType', limit: '20' });
  report.versions = versions.data.map((v) => ({ id: v.id, ...v.attributes }));
  const version = versions.data.find((v) => v.attributes.versionString === '1.1.0');
  assert.ok(version, '1.1.0의 스토어 초안이 없습니다.');
  report.versionId = version.id;
  const bound = await asc(`appStoreVersions/${version.id}/build`, { 'fields[builds]': 'version,processingState,expired' });
  report.connectedBuild = bound.data ? { id: bound.data.id, ...bound.data.attributes } : null;
  const review = await asc(`appStoreVersions/${version.id}/appStoreReviewDetail`, {
    'fields[appStoreReviewDetails]': 'contactFirstName,contactLastName,contactPhone,contactEmail,demoAccountName,demoAccountPassword,demoAccountRequired',
  });
  const a = review.data?.attributes ?? {};
  report.review = {
    requiredDemoLogin: a.demoAccountRequired,
    contactNamePresent: !!(a.contactFirstName?.trim() || a.contactLastName?.trim()),
    contactPhonePresent: !!a.contactPhone?.trim(), contactEmailPresent: !!a.contactEmail?.trim(),
    demoCredentialsPresent: !!(a.demoAccountName && a.demoAccountPassword),
    backendLoginVerified: false, actualDeviceLoginVerified: false,
  };
  if (a.demoAccountName && a.demoAccountPassword) {
    let accessToken;
    try {
      const response = await fetch(`${extra.supabaseUrl}/auth/v1/token?grant_type=password`, {
        method: 'POST', headers: { apikey: extra.supabaseAnonKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: a.demoAccountName, password: a.demoAccountPassword }), signal: AbortSignal.timeout(30000),
      });
      const result = await response.json();
      report.review.loginHttpStatus = response.status;
      if (response.ok && result.access_token && result.user?.id) {
        accessToken = result.access_token;
        report.review.backendLoginVerified = true;
        const response = await fetch(`${extra.supabaseUrl}/rest/v1/patients?user_id=eq.${encodeURIComponent(result.user.id)}&select=id,consent`, {
          headers: { apikey: extra.supabaseAnonKey, Authorization: `Bearer ${accessToken}` }, signal: AbortSignal.timeout(30000),
        });
        const rows = response.ok ? await response.json() : null;
        report.review.patientReadHttpStatus = response.status;
        report.review.patientProfilePresent = Array.isArray(rows) && rows.length > 0;
        report.review.serverConsentPresent = Array.isArray(rows) && rows.some((row) => !!row.consent);
      } else {
        report.review.loginErrorCode = result.error_code ?? result.code ?? 'login_failed';
      }
    } finally {
      if (accessToken) {
        const out = await fetch(`${extra.supabaseUrl}/auth/v1/logout?scope=local`, {
          method: 'POST', headers: { apikey: extra.supabaseAnonKey, Authorization: `Bearer ${accessToken}` }, signal: AbortSignal.timeout(30000),
        });
        report.review.testSessionSignedOut = out.ok;
      }
    }
  }
  const localizations = await asc(`appStoreVersions/${version.id}/appStoreVersionLocalizations`, { 'fields[appStoreVersionLocalizations]': 'locale' });
  report.screenshots = [];
  for (const localization of localizations.data) {
    const sets = await asc(`appStoreVersionLocalizations/${localization.id}/appScreenshotSets`, {
      include: 'appScreenshots', 'fields[appScreenshotSets]': 'screenshotDisplayType,appScreenshots',
      'fields[appScreenshots]': 'assetDeliveryState', limit: '50',
    });
    report.screenshots.push({ locale: localization.attributes.locale, sets: sets.data.map((set) => ({
      displayType: set.attributes.screenshotDisplayType,
      count: set.relationships?.appScreenshots?.data?.length ?? 0,
    })) });
  }
  fs.writeFileSync(path.join(root, '..', 'docs', 'ios-release-2026-10-29', 'store-readiness-audit.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
})().catch((error) => { console.error(error.message); process.exitCode = 1; });
