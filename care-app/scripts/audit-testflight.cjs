const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { createPrivateKey, sign } = require('node:crypto');
const root = path.resolve(__dirname, '..');
const candidateEmail = process.argv.find((v) => v.startsWith('--email='))?.slice(8) ?? 'ahn1st@naver.com';
const config = JSON.parse(fs.readFileSync(path.join(root, 'eas.json'), 'utf8')).submit['production-ahnpharm'].ios;
assert.equal(config.ascAppId, '6828423179');
assert.equal(config.appleTeamId, '8C8C8SZG55');
const enc = (v) => Buffer.from(JSON.stringify(v)).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const unsigned = `${enc({ alg: 'ES256', kid: config.ascApiKeyId, typ: 'JWT' })}.${enc({ iss: config.ascApiKeyIssuerId, iat: now, exp: now + 600, aud: 'appstoreconnect-v1' })}`;
const jwt = `${unsigned}.${sign('sha256', Buffer.from(unsigned), { key: createPrivateKey(fs.readFileSync(path.resolve(root, config.ascApiKeyPath))), dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
async function get(resource, method = 'GET', payload) {
  const response = await fetch(`https://api.appstoreconnect.apple.com/v1/${resource}`, {
    method, headers: { Authorization: `Bearer ${jwt}`, 'Content-Type': 'application/json' },
    body: payload ? JSON.stringify(payload) : undefined, signal: AbortSignal.timeout(30000),
  });
  const body = response.status === 204 ? {} : await response.json();
  if (!response.ok) return { status: response.status, codes: body.errors?.map((e) => e.code), details: body.errors?.map((e) => e.detail) };
  return body;
}
(async () => {
  const app = (await get(`apps/${config.ascAppId}`)).data;
  assert.equal(app?.attributes.bundleId, 'com.ahnpharm.modubokyak');
  if (process.argv.includes('--register-external')) {
    assert.equal(candidateEmail, 'superstarrypassion@gmail.com');
    const groups = await get(`apps/${config.ascAppId}/betaGroups?limit=200`);
    assert.ok(groups.data);
    let group = groups.data.find((v) => !v.attributes.isInternalGroup && v.attributes.name === '법인 외부 테스트');
    if (!group) {
      const created = await get('betaGroups', 'POST', { data: { type: 'betaGroups',
        attributes: { name: '법인 외부 테스트', isInternalGroup: false, publicLinkEnabled: false },
        relationships: { app: { data: { type: 'apps', id: config.ascAppId } } } } });
      assert.ok(created.data, JSON.stringify(created));
      group = created.data;
    }
    assert.equal(group.attributes.isInternalGroup, false);
    const testers = await get(`betaTesters?filter[email]=${encodeURIComponent(candidateEmail)}&limit=10`);
    assert.ok(testers.data);
    let tester = testers.data.find((v) => v.attributes.email?.toLowerCase() === candidateEmail);
    if (!tester) {
      const created = await get('betaTesters', 'POST', { data: { type: 'betaTesters',
        attributes: { email: candidateEmail },
        relationships: { betaGroups: { data: [{ type: 'betaGroups', id: group.id }] } } } });
      assert.ok(created.data, JSON.stringify(created));
      tester = created.data;
    } else {
      const priorMembers = await get(`betaGroups/${group.id}/betaTesters?limit=200`);
      assert.ok(priorMembers.data);
      if (!priorMembers.data.some((v) => v.id === tester.id)) {
        const link = await get(`betaGroups/${group.id}/relationships/betaTesters`, 'POST', {
          data: [{ type: 'betaTesters', id: tester.id }],
        });
        assert.ok(!link.status, JSON.stringify(link));
      }
    }
    const members = await get(`betaGroups/${group.id}/betaTesters?limit=200`);
    assert.ok(members.data?.some((v) => v.id === tester.id), '테스터 그룹 연결 검증 실패');
    const priorBuilds = await get(`betaGroups/${group.id}/builds?limit=200`);
    assert.ok(priorBuilds.data);
    const buildLink = priorBuilds.data.some((v) => v.id === '31fc2876-e970-4bcf-a024-59a89b7377d1') ? {} : await get(`betaGroups/${group.id}/relationships/builds`, 'POST', {
      data: [{ type: 'builds', id: '31fc2876-e970-4bcf-a024-59a89b7377d1' }],
    });
    const invitation = await get('betaTesterInvitations', 'POST', { data: { type: 'betaTesterInvitations',
      relationships: { app: { data: { type: 'apps', id: config.ascAppId } },
        betaTester: { data: { type: 'betaTesters', id: tester.id } } } } });
    const report = { checkedAt: new Date().toISOString(), ascAppId: config.ascAppId,
      email: candidateEmail, testerId: tester.id, groupId: group.id, testerRegistered: true,
      membershipVerified: true, testerState: tester.attributes.state,
      buildLinked: !buildLink.status, buildLinkError: buildLink.status ? buildLink : undefined,
      invitationRequestAccepted: !invitation.status,
      invitationError: invitation.status ? invitation : undefined,
      emailDeliveryVerified: false, betaReviewSubmitted: false, appReviewSubmitted: false, released: false };
    fs.writeFileSync(path.join(root, '../docs/ios-release-2026-10-29/testflight-registration.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
  }
  if (process.argv.includes('--prepare-internal')) {
    const existing = await get(`apps/${config.ascAppId}/betaGroups?limit=200`);
    assert.ok(existing.data, '테스트 그룹 조회 실패');
    let group = existing.data.find((v) => v.attributes.isInternalGroup && v.attributes.name === '법인 내부 테스트');
    if (!group) {
      const created = await get('betaGroups', 'POST', { data: { type: 'betaGroups',
        attributes: { name: '법인 내부 테스트', isInternalGroup: true, hasAccessToAllBuilds: false },
        relationships: { app: { data: { type: 'apps', id: config.ascAppId } } } } });
      assert.ok(created.data, `내부 그룹 생성 실패: ${JSON.stringify(created)}`);
      group = created.data;
    }
    assert.equal(group.attributes.isInternalGroup, true);
    const link = await get(`betaGroups/${group.id}/relationships/builds`, 'POST', {
      data: [{ type: 'builds', id: '31fc2876-e970-4bcf-a024-59a89b7377d1' }],
    });
    assert.ok(!link.status, `빌드 연결 실패: ${JSON.stringify(link)}`);
    console.log(JSON.stringify({ internalGroupPrepared: group.id, buildLinked: true, invitationSent: false }));
  }
  const [groups, detail, testers, users] = await Promise.all([
    get(`apps/${config.ascAppId}/betaGroups?limit=200`),
    get('builds/31fc2876-e970-4bcf-a024-59a89b7377d1/buildBetaDetail'),
    get(`betaTesters?filter[apps]=${config.ascAppId}&filter[email]=${encodeURIComponent(candidateEmail)}&limit=10`),
    get(`users?filter[username]=${encodeURIComponent(candidateEmail)}&limit=10`),
  ]);
  const report = { checkedAt: new Date().toISOString(), ascAppId: config.ascAppId,
    readOnly: !process.argv.includes('--prepare-internal') && !process.argv.includes('--register-external'),
    groups: groups.data?.map((v) => ({ id: v.id, ...v.attributes })) ?? groups,
    buildBetaDetail: detail.data ? { id: detail.data.id, ...detail.data.attributes } : detail,
    testerCount: testers.data?.length, testerAccessError: testers.data ? undefined : testers,
    candidateTester: testers.data?.filter((v) => v.attributes.email?.toLowerCase() === candidateEmail.toLowerCase()).map((v) => ({ id: v.id, ...v.attributes })),
    candidateAccount: users.data?.filter((v) => v.attributes.username?.toLowerCase() === candidateEmail.toLowerCase()).map((v) => ({ id: v.id, roles: v.attributes.roles, allAppsVisible: v.attributes.allAppsVisible })),
    usersAccessError: users.data ? undefined : users,
  };
  fs.writeFileSync(path.join(root, '../docs/ios-release-2026-10-29/testflight-audit.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
})().catch((error) => { console.error(error.message); process.exitCode = 1; });
