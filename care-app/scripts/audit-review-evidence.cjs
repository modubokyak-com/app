// 2026-11-03 심사 자료용 읽기 전용 감사. 심사 계정 로그인/수정/삭제, 서버 쓰기, 배포 없음.
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { createHash, createPrivateKey, sign } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..'), repo = path.resolve(root, '..');
const out = path.join(repo, 'docs/app-review-2026-11-03');
fs.mkdirSync(out, { recursive: true });
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
const config = readJson(path.join(root, 'app.json')).expo;
const s = readJson(path.join(root, 'eas.json')).submit['production-ahnpharm'].ios;
assert.equal(s.ascAppId, '6828423179');
assert.equal(s.appleTeamId, '8C8C8SZG55');
const enc = (v) => Buffer.from(JSON.stringify(v)).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const unsigned = `${enc({ alg: 'ES256', kid: s.ascApiKeyId, typ: 'JWT' })}.${enc({ iss: s.ascApiKeyIssuerId, iat: now, exp: now + 600, aud: 'appstoreconnect-v1' })}`;
const jwt = `${unsigned}.${sign('sha256', Buffer.from(unsigned), { key: createPrivateKey(fs.readFileSync(path.resolve(root, s.ascApiKeyPath))), dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
async function asc(resource) {
  const response = await fetch(`https://api.appstoreconnect.apple.com/v1/${resource}`, {
    headers: { Authorization: `Bearer ${jwt}` }, signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error(`ASC read HTTP ${response.status}`);
  return response.json();
}
const publicHeaders = { apikey: config.extra.supabaseAnonKey, 'Content-Type': 'application/json' };
async function publicRead(resource, body) {
  const start = Date.now();
  try {
    const response = await fetch(`${config.extra.supabaseUrl}/${resource}`, { method: body ? 'POST' : 'GET',
      headers: publicHeaders, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(15000) });
    const data = await response.json();
    return { status: response.status, elapsedMs: Date.now() - start, data };
  } catch (error) { return { error: error.name, elapsedMs: Date.now() - start }; }
}
const sha = (p) => createHash('sha256').update(fs.readFileSync(p)).digest('hex').toUpperCase();
const git = (...args) => execFileSync('git', args, { cwd: repo, encoding: 'utf8' }).trim();
(async () => {
  const app = (await asc(`apps/${s.ascAppId}?fields[apps]=name,bundleId,sku`)).data;
  assert.equal(app.attributes.bundleId, 'com.ahnpharm.modubokyak');
  const versions = (await asc(`apps/${s.ascAppId}/appStoreVersions?filter[platform]=IOS&limit=20`)).data;
  const version = versions.find((v) => v.attributes.versionString === '1.1.0');
  assert.ok(version);
  const bound = (await asc(`appStoreVersions/${version.id}/build`)).data;
  const review = (await asc(`appStoreVersions/${version.id}/appStoreReviewDetail?fields[appStoreReviewDetails]=demoAccountRequired,demoAccountName,demoAccountPassword,contactFirstName,contactLastName,contactEmail,contactPhone`)).data?.attributes ?? {};
  // 비밀값은 존재 여부만 기록하고 인증 요청에도 사용하지 않는다.
  const report = { checkedAt: new Date().toISOString(), readOnly: true, reviewerAccountTouched: false,
    asc: { appId: app.id, bundle: app.attributes.bundleId, sku: app.attributes.sku,
      version: version.attributes.versionString, state: version.attributes.appStoreState,
      connectedBuild: bound ? { id: bound.id, number: bound.attributes.version, processingState: bound.attributes.processingState } : null,
      reviewCredentialsPresent: !!(review.demoAccountName && review.demoAccountPassword),
      reviewContactPresent: !!(review.contactFirstName && review.contactLastName && review.contactEmail && review.contactPhone) },
  };
  const prior = readJson(path.join(repo, 'docs/ios-release-2026-11-02/build-result.json'));
  report.identity = { easBuildId: prior.id, recordedGitHash: prior.gitCommitHash,
    currentHead: git('rev-parse', 'HEAD'), currentTagsAtHead: git('tag', '--points-at', 'HEAD').split('\n').filter(Boolean),
    fingerprint: prior.fingerprint?.hash, exactSubmittedSourceCommitVerified: false,
    limitation: 'EAS records a base commit; uncommitted build-time changes were present and no complete immutable source snapshot has been verified.' };
  const ipa = path.join(root, '.expo/ahnpharm-1.1.0-2.ipa');
  report.identity.ipaSha256 = sha(ipa);
  assert.equal(report.identity.ipaSha256, 'B670BBB84F2F21EDB930F974BFAF7BB786A7F480EAABE7372ABC822E131566D1');
  const appDir = path.join(root, '.expo/ahnpharm-ipa-924bfca3/Payload/app.app');
  const plist = require('@expo/plist'), parseXml = (plist.default ?? plist).parse;
  const parse = (p) => { const b = fs.readFileSync(p); return b.subarray(0, 6).toString() === 'bplist' ? require('bplist-parser').parseBuffer(b)[0] : parseXml(b.toString('utf8')); };
  const info = parse(path.join(appDir, 'Info.plist')), expo = parse(path.join(appDir, 'Expo.plist'));
  report.binary = { bundle: info.CFBundleIdentifier, version: info.CFBundleShortVersionString,
    build: info.CFBundleVersion, deviceFamily: info.UIDeviceFamily, minOS: info.MinimumOSVersion,
    localizations: info.CFBundleLocalizations ?? [], developmentRegion: info.CFBundleDevelopmentRegion,
    updatesEnabled: expo.EXUpdatesEnabled, updateCheck: expo.EXUpdatesCheckOnLaunch,
    runtimeVersion: expo.EXUpdatesRuntimeVersion, updateChannel: expo.EXUpdatesRequestHeaders?.['expo-channel-name'],
    jsSha256: sha(path.join(appDir, 'main.jsbundle')) };
  const bundle = fs.readFileSync(path.join(appDir, 'main.jsbundle'));
  report.binary.embeddedStringPresence = Object.fromEntries(['drug-info','photo-ocr','AI 약 설명 보기','약 이름의 AI 전송 동의','delete_my_account','quick_check_v1','dur_product_ingredient','drug_product','modubokyak.vercel.app/kakao-callback.html','https://modubokyak.com/check/#invite=1'].map((v) => [v, bundle.includes(Buffer.from(v, 'utf8')) || bundle.includes(Buffer.from(v, 'utf16le'))]));
  report.binary.stringPresenceLimitation = 'Strings establish inclusion only, not control flow or device execution.';
  const files = ['care-app/app.json','care-app/eas.json','care-app/package.json','care-app/package-lock.json',
    ...git('ls-files','care-app/src','care-app/supabase','care-app/scripts','tools/hff').split('\n').filter(Boolean)];
  report.currentSourceHashes = [...new Set(files)].filter((f) => fs.existsSync(path.join(repo, f))).map((f) => ({ path: f, sha256: sha(path.join(repo, f)) }));
  report.currentWorktreeStatus = git('status','--short').split('\n');
  const settings = await publicRead('auth/v1/settings');
  report.authPublic = { status: settings.status, appleEnabled: settings.data?.external?.apple,
    emailEnabled: settings.data?.external?.email, emailAutoconfirm: settings.data?.mailer_autoconfirm,
    allowedAppleAudienceVerified: false };
  report.rpc = [];
  for (const names of [['철분','갑상선약'],['여드름약']]) {
    const r = await publicRead('rest/v1/rpc/quick_check_v1', { p_names: names, p_age: null, p_conditions: [] });
    report.rpc.push({ names, status: r.status, elapsedMs: r.elapsedMs, error: r.error ?? r.data?.code,
      unresolved: r.data?.unresolved, findingCodes: r.data?.findings?.map((v) => v.code),
      resolvedCount: r.data?.resolved?.length });
  }
  report.referenceReads = [];
  for (const [table, select] of [['drug_product','product_code'],['dur_product_ingredient','ingredient'],['dur_contraindication','notice_no']]) {
    const r = await publicRead(`rest/v1/${table}?select=${select}&limit=1`);
    report.referenceReads.push({ table, status: r.status, anyRow: Array.isArray(r.data) && r.data.length > 0, error: r.error ?? r.data?.code });
  }
  report.publicPages = [];
  for (const url of ['https://modubokyak.com/privacy/','https://modubokyak.vercel.app/kakao-callback.html']) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(20000) }); const html = await response.text();
      report.publicPages.push({ url, status: response.status, oldAutomaticAiPhrasePresent: html.includes('약 상세 화면을 여실 때마다'),
        mentionsAiButton: html.includes('AI 약 설명 보기'), appCallbackSchemePresent: html.includes('modubokyak://') });
    } catch (error) { report.publicPages.push({ url, error: error.name }); }
  }
  fs.writeFileSync(path.join(out, 'review-evidence.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ checkedAt: report.checkedAt, asc: report.asc, binary: report.binary, rpc: report.rpc, referenceReads: report.referenceReads, publicPages: report.publicPages }, null, 2));
})().catch((error) => { console.error(error.message); process.exitCode = 1; });
