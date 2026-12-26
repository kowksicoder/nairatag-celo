import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkTagAvailability,
  registerAgentOnboarding,
  reserveTagOnboarding,
  authorizeAgentOnboarding,
  claimTagOnboarding,
  verifyAgentOnboarding,
  publishAgentOnboarding,
  getOnboardingStatus,
  bootstrapOfficialAgents,
} from '../src/services/agentOnboardingService.js';
import mcpHandler from '../api/mcp.js';

test('checkTagAvailability rejects reserved system tags and accepts valid tags', async () => {
  const reserved = await checkTagAvailability('admin');
  assert.equal(reserved.available, false);

  const valid = await checkTagAvailability('travelmate99');
  assert.equal(valid.available, true);
  assert.equal(valid.tag, 'travelmate99');
});

test('third-party onboarding lifecycle is idempotent and transitions cleanly', async () => {
  const uniqueTag = `travelmate_${Date.now().toString(36)}`;
  const payload = {
    name: 'TravelMate',
    requestedTag: uniqueTag,
    category: 'Travel & Booking',
    mode: 'third-party',
    ownerWallet: '0x1111111111111111111111111111111111111111',
    idempotencyKey: `idem-${uniqueTag}`,
  };

  const reg1 = await registerAgentOnboarding(payload);
  const reg2 = await registerAgentOnboarding(payload);
  assert.equal(reg1.id, reg2.id);
  assert.equal(reg1.state, 'DRAFT');

  const reserved = await reserveTagOnboarding(reg1.id);
  assert.equal(reserved.state, 'RESERVED');

  const authorized = await authorizeAgentOnboarding(reg1.id, {
    walletAddress: payload.ownerWallet,
    signature: '0xsig',
  });
  assert.equal(authorized.state, 'AUTHORIZED');

  const claimed = await claimTagOnboarding(reg1.id);
  assert.equal(claimed.state, 'CLAIMED');
  assert.ok(claimed.txHash);

  const verified = await verifyAgentOnboarding(reg1.id);
  assert.equal(verified.state, 'VERIFIED');

  const published = await publishAgentOnboarding(reg1.id);
  assert.equal(published.state, 'PUBLISHED');

  const status = getOnboardingStatus(reg1.id);
  assert.equal(status.state, 'PUBLISHED');
});

test('bootstrapOfficialAgents provisions ₦NAIRATAG, ₦PLUGGO, and ₦ANYALPHA', async () => {
  const results = await bootstrapOfficialAgents();
  assert.equal(results.length, 3);
  assert.deepEqual(
    results.map((r) => r.tag),
    ['nairatag', 'pluggo', 'anyalpha']
  );
  for (const r of results) {
    assert.equal(r.state, 'PUBLISHED');
  }
});

test('MCP endpoint responds to tools/list and tools/call', async () => {
  let statusCode = 0;
  let body = null;
  const res = {
    setHeader() {},
    status(code) {
      statusCode = code;
      return this;
    },
    json(data) {
      body = data;
      return this;
    },
    end() {
      return this;
    },
  };

  await mcpHandler({ method: 'POST', body: { id: 1, method: 'tools/list' } }, res);
  assert.equal(statusCode, 200);
  assert.ok(Array.isArray(body.result.tools));
  assert.ok(body.result.tools.some((t) => t.name === 'register_agent'));

  await mcpHandler(
    {
      method: 'POST',
      body: { id: 2, method: 'tools/call', params: { name: 'check_tag', arguments: { tag: 'freshagent77' } } },
    },
    res
  );
  assert.equal(statusCode, 200);
  const parsed = JSON.parse(body.result.content[0].text);
  assert.equal(parsed.available, true);
});
