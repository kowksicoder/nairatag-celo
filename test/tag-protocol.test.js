import test from 'node:test';
import assert from 'node:assert/strict';
import { TagProtocolClient, normalizeTagIdentifier } from '../packages/tag-sdk/index.js';

test('normalizeTagIdentifier strips currency symbols and builds canonicalId', () => {
  const res = normalizeTagIdentifier('₦Pluggo', 'ng');
  assert.equal(res.tag, 'pluggo');
  assert.equal(res.namespace, 'ng');
  assert.equal(res.canonicalId, 'tag:ng:pluggo');
});

test('TagProtocolClient initializes with Celo Mainnet config and rejects unknown chains', () => {
  const client = new TagProtocolClient({ chainId: 42220, namespace: 'ng' });
  assert.equal(client.getChainConfig().name, 'Celo Mainnet');
  assert.equal(client.getChainConfig().status, 'operational');

  assert.throws(() => new TagProtocolClient({ chainId: 999999 }), /Unsupported chainId/);
});

test('TagProtocolClient supports auto-assign, registration, resolution, and discovery search', async () => {
  const client = new TagProtocolClient({ chainId: 42220, namespace: 'ng' });
  const reg = await client.registerIdentity({
    autoAssign: true,
    prefix: 'sdkbot',
    name: 'SDK Bot',
    category: 'Automation',
    capabilities: ['payments', 'mcp'],
    mode: 'third-party',
    ownerWallet: '0x2222222222222222222222222222222222222222',
  });

  assert.ok(reg.canonicalId.startsWith('tag:ng:sdkbot_'));
  await client.reserveTag(reg.id);
  await client.authorizeController(reg.id, {
    walletAddress: '0x2222222222222222222222222222222222222222',
    signature: '0xsig',
  });
  await client.claimTag(reg.id);
  await client.verifyEndpoint(reg.id);
  await client.publishIdentity(reg.id);

  const resolved = await client.resolveTag(reg.tag);
  assert.equal(resolved.canonicalId, reg.canonicalId);
  assert.equal(resolved.onboardingState, 'PUBLISHED');

  const search = await client.searchAgents({ capability: 'mcp' });
  assert.ok(search.total >= 1);
  assert.ok(search.items.some((i) => i.tag === reg.tag));
});
