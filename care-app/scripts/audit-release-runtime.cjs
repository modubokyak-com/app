// 현재 제출 빌드의 런타임/신고 근거를 점검한다. 서버에는 공개 설정/읽기 전용 RPC만 요청한다.
const fs = require('node:fs'), path = require('node:path');
const plist = require('@expo/plist');
const parse = (plist.default ?? plist).parse;
const root = path.resolve(__dirname, '..');
const extra = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8')).expo.extra;
const report = { checkedAt: new Date().toISOString(), build: '1.1.0 (1)', serverMutationsPerformed: false, checks: [] };
async function rpc(names) {
  const start = Date.now();
  const response = await fetch(`${extra.supabaseUrl}/rest/v1/rpc/quick_check_v1`, {
    method: 'POST', headers: { apikey: extra.supabaseAnonKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_names: names, p_age: null, p_conditions: [] }), signal: AbortSignal.timeout(30000),
  });
  const data = await response.json();
  return { names, elapsedMs: Date.now() - start, httpStatus: response.status,
    resolved: data.resolved ?? [], unresolved: data.unresolved ?? [],
    findingCodes: data.findings?.map((row) => row.code) ?? [], errorCode: data.code };
}
(async () => {
  const response = await fetch(`${extra.supabaseUrl}/auth/v1/settings`, {
    headers: { apikey: extra.supabaseAnonKey }, signal: AbortSignal.timeout(30000),
  });
  const settings = await response.json();
  report.authPublicSettings = { httpStatus: response.status,
    appleProviderEnabled: settings.external?.apple, emailProviderEnabled: settings.external?.email,
    emailAutoconfirm: settings.mailer_autoconfirm,
    limitation: 'Allowed Apple client IDs/audiences are not exposed by this public endpoint.' };
  report.checks.push(await rpc(['여드름약']));
  report.checks.push(await rpc(['철분', '갑상선약']));
  const appDir = path.join(root, '.expo/ahnpharm-ipa-b3c83770/Payload/app.app');
  const expoBuffer = fs.readFileSync(path.join(appDir, 'Expo.plist'));
  const expo = expoBuffer.subarray(0, 6).toString() === 'bplist'
    ? require('bplist-parser').parseBuffer(expoBuffer)[0] : parse(expoBuffer.toString('utf8'));
  report.builtExpoConfiguration = { enabled: expo.EXUpdatesEnabled, checkOnLaunch: expo.EXUpdatesCheckOnLaunch,
    url: expo.EXUpdatesURL, channel: expo.EXUpdatesRequestHeaders?.['expo-channel-name'] };
  const manifests = [];
  function scan(dir) {
    for (const file of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, file.name);
      if (file.isDirectory()) scan(full);
      else if (file.name === 'PrivacyInfo.xcprivacy') {
        const buffer = fs.readFileSync(full);
        const value = buffer.subarray(0, 6).toString() === 'bplist'
          ? require('bplist-parser').parseBuffer(buffer)[0] : parse(buffer.toString('utf8'));
        manifests.push({ path: path.relative(appDir, full), tracking: value.NSPrivacyTracking,
          trackingDomains: value.NSPrivacyTrackingDomains ?? [],
          collectedTypes: (value.NSPrivacyCollectedDataTypes ?? []).map((item) => ({
            type: item.NSPrivacyCollectedDataType, linked: item.NSPrivacyCollectedDataTypeLinked,
            tracking: item.NSPrivacyCollectedDataTypeTracking, purposes: item.NSPrivacyCollectedDataTypePurposes,
          })) });
      }
    }
  }
  scan(appDir);
  report.privacyManifests = manifests;
  report.privacyManifestLimitation = 'Manifest declarations are not a complete runtime data-flow audit and do not replace App Privacy answers.';
  const output = path.join(root, '../docs/ios-release-2026-10-29/release-runtime-audit.json');
  fs.writeFileSync(output, JSON.stringify(report, null, 2));
  console.log(`검증 결과 저장: ${output}`);
})().catch((error) => { console.error(error.message); process.exitCode = 1; });
