// IPA 추출 폴더의 정적 identity 검사. 암호학적 전체 코드 서명 검증은 Apple 업로드 검증에서 수행한다.
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const { X509Certificate } = require('node:crypto');
const req = createRequire(path.resolve(process.argv[2], 'package.json'));
const appDir = path.resolve(process.argv[3]), reportFile = process.argv[4];
const expectedBuildNumber = process.argv[5] ?? '1';
const plist = req('@expo/plist');
const xml = (plist.default ?? plist).parse;
const parse = (buffer) => buffer.subarray(0, 6).toString() === 'bplist'
  ? req('bplist-parser').parseBuffer(buffer)[0] : xml(buffer.toString('utf8'));
const TEAM = '8C8C8SZG55', BUNDLE = 'com.ahnpharm.modubokyak';
const info = parse(fs.readFileSync(path.join(appDir, 'Info.plist')));
assert.equal(info.CFBundleIdentifier, BUNDLE);
assert.equal(info.CFBundleShortVersionString, '1.1.0');
assert.equal(info.CFBundleVersion, expectedBuildNumber);
if (expectedBuildNumber !== '1') assert.deepEqual(info.UIDeviceFamily, [1], 'iPhone 전용 UIDeviceFamily가 아닙니다.');
assert.ok(!info.NSMicrophoneUsageDescription);
assert.equal(path.basename(info.CFBundleExecutable), info.CFBundleExecutable);
const raw = fs.readFileSync(path.join(appDir, 'embedded.mobileprovision'));
const start = raw.indexOf('<?xml'), end = raw.indexOf('</plist>', start);
assert.ok(start >= 0 && end > start);
const profile = xml(raw.subarray(start, end + 8).toString('utf8'));
assert.equal(profile.TeamIdentifier[0], TEAM);
assert.equal(profile.Entitlements['application-identifier'], `${TEAM}.${BUNDLE}`);
assert.equal(profile.Entitlements['com.apple.developer.team-identifier'], TEAM);
assert.equal(profile.Entitlements['get-task-allow'], false);
assert.ok(!profile.ProvisionedDevices && !profile.ProvisionsAllDevices);
assert.ok(new Date(profile.ExpirationDate).getTime() > Date.now());
const certs = profile.DeveloperCertificates.map((der) => new X509Certificate(Buffer.isBuffer(der) ? der : Buffer.from(der, 'base64')));
assert.ok(certs.length > 0 && certs.every((c) => c.subject.split('\n').includes(`OU=${TEAM}`)));
let exe = fs.readFileSync(path.join(appDir, info.CFBundleExecutable));
if (exe.readUInt32BE(0) === 0xcafebabe) {
  let slice;
  for (let i = 0; i < exe.readUInt32BE(4); i++) {
    const p = 8 + 20 * i;
    if (exe.readUInt32BE(p) === 0x0100000c) {
      const offset = exe.readUInt32BE(p + 8), length = exe.readUInt32BE(p + 12);
      slice = exe.subarray(offset, offset + length); break;
    }
  }
  assert.ok(slice); exe = slice;
}
assert.equal(exe.readUInt32LE(0), 0xfeedfacf);
let cursor = 32, signature;
for (let i = 0; i < exe.readUInt32LE(16); i++) {
  const cmd = exe.readUInt32LE(cursor), size = exe.readUInt32LE(cursor + 4);
  assert.ok(size >= 8 && cursor + size <= exe.length);
  if (cmd === 0x1d) {
    const offset = exe.readUInt32LE(cursor + 8), length = exe.readUInt32LE(cursor + 12);
    signature = exe.subarray(offset, offset + length);
  }
  cursor += size;
}
assert.ok(signature, 'Missing LC_CODE_SIGNATURE');
assert.equal(signature.readUInt32BE(0), 0xfade0cc0);
let entitlements;
for (let i = 0; i < signature.readUInt32BE(8); i++) {
  const slot = signature.readUInt32BE(12 + i * 8), offset = signature.readUInt32BE(16 + i * 8);
  if (slot === 5) {
    assert.equal(signature.readUInt32BE(offset), 0xfade7171);
    const length = signature.readUInt32BE(offset + 4);
    entitlements = xml(signature.subarray(offset + 8, offset + length).toString('utf8').replace(/\0+$/, ''));
  }
}
assert.ok(entitlements, 'Missing XML signed entitlements: manual verification required');
assert.equal(entitlements['application-identifier'], `${TEAM}.${BUNDLE}`);
assert.equal(entitlements['com.apple.developer.team-identifier'], TEAM);
assert.equal(entitlements['get-task-allow'], false);
assert.ok(entitlements['com.apple.developer.applesignin']?.includes('Default'), 'Missing Sign in with Apple entitlement');
const expoConfig = parse(fs.readFileSync(path.join(appDir, 'Expo.plist')));
assert.equal(expoConfig.EXUpdatesURL, 'https://u.expo.dev/9a2d6e1c-8def-4482-a528-a843f9271eb0');
assert.equal(expoConfig.EXUpdatesRequestHeaders['expo-channel-name'], 'production-ahnpharm');
const result = {
  checkedAt: new Date().toISOString(), passed: true,
  bundle: info.CFBundleIdentifier, team: TEAM, version: info.CFBundleShortVersionString, buildNumber: info.CFBundleVersion,
  deviceFamily: info.UIDeviceFamily,
  signedApplicationIdentifier: entitlements['application-identifier'],
  signedTeamIdentifier: entitlements['com.apple.developer.team-identifier'],
  profileUUID: profile.UUID, profileExpires: profile.ExpirationDate,
  certificateSerials: certs.map((c) => c.serialNumber),
  appleSignInEntitlement: entitlements['com.apple.developer.applesignin'],
  updatesUrl: expoConfig.EXUpdatesURL,
  updatesChannel: expoConfig.EXUpdatesRequestHeaders['expo-channel-name'],
  xcode: info.DTXcode, xcodeBuild: info.DTXcodeBuild, sdk: info.DTSDKName, microphonePermission: false,
  limitation: 'Static identity/entitlements inspection. Full cryptographic signature validation is performed by Apple on upload.',
};
if (reportFile) fs.writeFileSync(reportFile, JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
