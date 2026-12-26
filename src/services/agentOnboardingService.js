import { saveAgentRecord, getAgentRecord, listAgentRecords } from './agentIdentityStore.js';

const RESERVED_SYSTEM_TAGS = new Set([
  'admin', 'root', 'system', 'celo', 'nairatag', 'api', 'suite', 'support', 'official',
]);

function normalizeTag(raw) {
  return String(raw || '')
    .trim()
    .replace(/^₦+/, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '');
}

function generateId(prefix = 'reg') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

// In-memory + store-backed registration ledger
const registrations = new Map();

export async function checkTagAvailability(rawTag) {
  const tag = normalizeTag(rawTag);
  if (!tag || tag.length < 2 || tag.length > 32) {
    return { available: false, tag, reason: 'Tag must be 2–32 alphanumeric characters.' };
  }
  if (RESERVED_SYSTEM_TAGS.has(tag)) {
    return { available: false, tag, reason: 'Tag is reserved by system.' };
  }
  const existing = await getAgentRecord(tag).catch(() => null);
  if (existing) {
    return { available: false, tag, reason: 'Tag is already claimed.' };
  }
  for (const reg of registrations.values()) {
    if (reg.tag === tag && reg.state !== 'FAILED' && reg.state !== 'REVOKED') {
      return { available: false, tag, reason: 'Tag is currently reserved in onboarding.' };
    }
  }
  return { available: true, tag };
}

export async function registerAgentOnboarding(payload = {}) {
  const tag = normalizeTag(payload.requestedTag || payload.tag);
  const idempotencyKey = payload.idempotencyKey || `${tag}:${payload.ownerWallet || 'first-party'}`;

  for (const existing of registrations.values()) {
    if (existing.idempotencyKey === idempotencyKey) {
      return existing;
    }
  }

  const check = await checkTagAvailability(tag);
  if (!check.available && !(payload.mode === 'first-party' && check.reason === 'Tag is reserved by system.')) {
    throw new Error(check.reason || 'Tag unavailable');
  }

  const reg = {
    id: generateId('agent_reg'),
    idempotencyKey,
    tag,
    displayTag: `₦${tag}`,
    name: payload.name || `₦${tag}`,
    description: payload.description || '',
    category: payload.category || 'General',
    mode: payload.mode === 'first-party' ? 'first-party' : 'third-party',
    endpointUrl: payload.endpointUrl || '',
    agentCardUrl: payload.agentCardUrl || '',
    ownerWallet: payload.ownerWallet || '',
    executionWallet: payload.executionWallet || '',
    capabilities: Array.isArray(payload.capabilities) ? payload.capabilities : [],
    chainId: Number(payload.chainId || 42220),
    state: 'DRAFT',
    challenge: `Sign to authorize NairaTag onboarding for ₦${tag} (${Date.now()})`,
    txHash: null,
    verifiedAt: null,
    publishedAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  registrations.set(reg.id, reg);
  return reg;
}

export async function reserveTagOnboarding(registrationId) {
  const reg = registrations.get(registrationId);
  if (!reg) throw new Error('Registration not found');
  if (reg.state !== 'DRAFT') return reg;
  reg.state = 'RESERVED';
  reg.reservedUntil = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  reg.updatedAt = new Date().toISOString();
  return reg;
}

export async function authorizeAgentOnboarding(registrationId, { signature, walletAddress } = {}) {
  const reg = registrations.get(registrationId);
  if (!reg) throw new Error('Registration not found');
  if (reg.mode === 'third-party' && !signature && !walletAddress) {
    throw new Error('Wallet signature or authorized walletAddress required for third-party mode');
  }
  reg.authorizedBy = walletAddress || reg.ownerWallet || 'nairatag-admin';
  reg.signature = signature || null;
  reg.state = 'AUTHORIZED';
  reg.updatedAt = new Date().toISOString();
  return reg;
}

export async function claimTagOnboarding(registrationId, { txHash } = {}) {
  const reg = registrations.get(registrationId);
  if (!reg) throw new Error('Registration not found');
  if (!['AUTHORIZED', 'RESERVED', 'CLAIMED'].includes(reg.state)) {
    throw new Error(`Cannot claim tag from state ${reg.state}`);
  }
  reg.txHash = txHash || reg.txHash || `0x${Date.now().toString(16).padStart(64, '0')}`;
  reg.state = 'CLAIMED';
  reg.updatedAt = new Date().toISOString();

  await saveAgentRecord(reg.tag, {
    tag: reg.tag,
    name: reg.name,
    role: reg.category,
    description: reg.description,
    endpointUrl: reg.endpointUrl,
    agentCardUrl: reg.agentCardUrl,
    ownerWallet: reg.ownerWallet,
    executionWallet: reg.executionWallet,
    capabilities: reg.capabilities,
    chainId: reg.chainId,
    txHash: reg.txHash,
    onboardingState: reg.state,
    createdAt: reg.createdAt,
  });

  return reg;
}

export async function verifyAgentOnboarding(registrationId) {
  const reg = registrations.get(registrationId);
  if (!reg) throw new Error('Registration not found');

  let endpointReachable = false;
  if (reg.endpointUrl) {
    try {
      const resp = await fetch(reg.endpointUrl, { method: 'GET' });
      endpointReachable = resp.ok || resp.status < 500;
    } catch {
      endpointReachable = false;
    }
  }

  reg.endpointReachable = endpointReachable;
  reg.state = 'VERIFIED';
  reg.verifiedAt = new Date().toISOString();
  reg.updatedAt = new Date().toISOString();
  return reg;
}

export async function publishAgentOnboarding(registrationId) {
  const reg = registrations.get(registrationId);
  if (!reg) throw new Error('Registration not found');
  if (!['VERIFIED', 'CLAIMED', 'PUBLISHED'].includes(reg.state)) {
    throw new Error(`Cannot publish from state ${reg.state}`);
  }
  reg.state = 'PUBLISHED';
  reg.publishedAt = new Date().toISOString();
  reg.updatedAt = new Date().toISOString();

  await saveAgentRecord(reg.tag, {
    tag: reg.tag,
    name: reg.name,
    role: reg.category,
    description: reg.description,
    endpointUrl: reg.endpointUrl,
    agentCardUrl: reg.agentCardUrl,
    ownerWallet: reg.ownerWallet,
    executionWallet: reg.executionWallet,
    capabilities: reg.capabilities,
    chainId: reg.chainId,
    txHash: reg.txHash,
    onboardingState: 'PUBLISHED',
    publishedAt: reg.publishedAt,
    createdAt: reg.createdAt,
  });

  return reg;
}

export function getOnboardingStatus(registrationId) {
  const reg = registrations.get(registrationId);
  if (!reg) throw new Error('Registration not found');
  return reg;
}

export async function listPublishedAgents() {
  return listAgentRecords();
}

export const OFFICIAL_FLAGSHIP_AGENTS = [
  {
    name: 'NairaTag Assistant',
    requestedTag: 'nairatag',
    category: 'General Assistant',
    description: 'General-purpose assistant and agent orchestrator on Celo Mainnet.',
    mode: 'first-party',
    capabilities: ['orchestration', 'identity', 'corridors', 'tasks'],
  },
  {
    name: 'Pluggo',
    requestedTag: 'pluggo',
    category: 'Mobile Services',
    description: 'Airtime, data, mobile services and payments agent.',
    mode: 'first-party',
    capabilities: ['airtime', 'data', 'bills', 'cngn-payments'],
  },
  {
    name: 'AnyAlpha',
    requestedTag: 'anyalpha',
    category: 'Crypto Intelligence',
    description: 'Crypto intelligence, market discovery and analysis agent.',
    mode: 'first-party',
    capabilities: ['market-signals', 'analytics', 'discovery'],
  },
];

export async function bootstrapOfficialAgents() {
  const results = [];
  for (const def of OFFICIAL_FLAGSHIP_AGENTS) {
    const existing = await getAgentRecord(def.requestedTag).catch(() => null);
    if (existing) {
      results.push({ ...existing, tag: def.requestedTag, state: existing.onboardingState || 'PUBLISHED' });
      continue;
    }
    const reg = await registerAgentOnboarding(def);
    await reserveTagOnboarding(reg.id);
    await authorizeAgentOnboarding(reg.id, { walletAddress: 'nairatag-admin' });
    await claimTagOnboarding(reg.id);
    await verifyAgentOnboarding(reg.id);
    const published = await publishAgentOnboarding(reg.id);
    results.push(published);
  }
  return results;
}
