import { readFileSync } from 'node:fs';
import {
  checkTagAvailability,
  registerAgentOnboarding,
  reserveTagOnboarding,
  authorizeAgentOnboarding,
  claimTagOnboarding,
  verifyAgentOnboarding,
  publishAgentOnboarding,
  getOnboardingStatus,
} from '../../src/services/agentOnboardingService.js';
import { getAgentRecord, listAgentRecords } from '../../src/services/agentIdentityStore.js';

const chainRegistry = JSON.parse(
  readFileSync(new URL('../../standards/chain-registry.json', import.meta.url), 'utf8')
);

export function normalizeTagIdentifier(rawTag, namespace = 'ng') {
  const cleaned = String(rawTag || '')
    .trim()
    .replace(/^[₦$€£]+/, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '');
  const ns = String(namespace || 'ng').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'ng';
  return {
    tag: cleaned,
    namespace: ns,
    canonicalId: `tag:${ns}:${cleaned}`,
  };
}

export class TagProtocolClient {
  constructor(options = {}) {
    this.chainId = Number(options.chainId || 42220);
    this.namespace = options.namespace || 'ng';
    const chain = chainRegistry.chains[String(this.chainId)];
    if (!chain) {
      throw new Error(`Unsupported chainId: ${this.chainId}`);
    }
    this.chainConfig = chain;
  }

  getChainConfig() {
    return this.chainConfig;
  }

  async checkTagAvailability(tag) {
    return checkTagAvailability(tag);
  }

  async autoAssignTag(prefix = 'agent') {
    const cleanPrefix = String(prefix || 'agent').toLowerCase().replace(/[^a-z0-9]/g, '') || 'agent';
    for (let i = 0; i < 5; i++) {
      const candidate = `${cleanPrefix}_${Math.random().toString(36).slice(2, 7)}`;
      const res = await this.checkTagAvailability(candidate);
      if (res.available) return candidate;
    }
    throw new Error('Unable to auto-assign an available tag');
  }

  async registerIdentity(payload = {}) {
    const rawTag = payload.autoAssign
      ? await this.autoAssignTag(payload.prefix || 'agent')
      : payload.requestedTag || payload.tag;
    const { tag, namespace, canonicalId } = normalizeTagIdentifier(rawTag, payload.namespace || this.namespace);
    const reg = await registerAgentOnboarding({
      ...payload,
      requestedTag: tag,
      chainId: this.chainId,
    });
    return { ...reg, namespace, canonicalId };
  }

  async reserveTag(registrationId) {
    return reserveTagOnboarding(registrationId);
  }

  async authorizeController(registrationId, auth) {
    return authorizeAgentOnboarding(registrationId, auth);
  }

  async claimTag(registrationId, opts = {}) {
    return claimTagOnboarding(registrationId, opts);
  }

  async verifyEndpoint(registrationId) {
    return verifyAgentOnboarding(registrationId);
  }

  async publishIdentity(registrationId) {
    return publishAgentOnboarding(registrationId);
  }

  getStatus(registrationId) {
    return getOnboardingStatus(registrationId);
  }

  async resolveTag(rawTag, namespace = this.namespace) {
    const { tag, canonicalId } = normalizeTagIdentifier(rawTag, namespace);
    const record = await getAgentRecord(tag);
    if (!record) return null;
    return {
      canonicalId,
      tag,
      namespace,
      chainId: record.chainId || this.chainId,
      controller: record.ownerWallet || null,
      endpointUrl: record.endpointUrl || null,
      agentCardUrl: record.agentCardUrl || null,
      capabilities: record.capabilities || [],
      onboardingState: record.onboardingState || 'CLAIMED',
      record,
    };
  }

  async searchAgents({ query = '', category = '', capability = '', limit = 20, offset = 0 } = {}) {
    const all = await listAgentRecords();
    const q = query.trim().toLowerCase();
    const cat = category.trim().toLowerCase();
    const cap = capability.trim().toLowerCase();

    const filtered = all.filter((a) => {
      if (q) {
        const hay = `${a.tag || ''} ${a.name || ''} ${a.description || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (cat && String(a.role || '').toLowerCase() !== cat) return false;
      if (cap && !(a.capabilities || []).some((c) => String(c).toLowerCase().includes(cap))) return false;
      return true;
    });

    return {
      total: filtered.length,
      items: filtered.slice(offset, offset + limit),
    };
  }
}

export default TagProtocolClient;
