import React, { useState } from 'react';
import { CheckCircle2, Sparkles, ShieldCheck, Globe, Coins, Rocket, Copy, X } from 'lucide-react';
import {
  checkTagAvailability,
  registerAgentOnboarding,
  reserveTagOnboarding,
  authorizeAgentOnboarding,
  claimTagOnboarding,
  verifyAgentOnboarding,
  publishAgentOnboarding,
} from '../../src/services/agentOnboardingService.js';

const CAPABILITY_OPTIONS = [
  'Payments',
  'Trading',
  'Customer support',
  'Travel booking',
  'Research',
  'E-commerce',
  'Data services',
  'Productivity',
  'Developer tools',
];

const CURRENCY_OPTIONS = ['NGN', 'USD', 'GHS', 'EUR', 'CNY'];

export function InstantAgents({
  appId = 'nairatag-default',
  mode = 'inline',
  theme = 'light',
  features = {
    profile: true,
    capabilities: true,
    endpoints: true,
    currencies: true,
    wallets: false,
  },
  onComplete,
  onClose,
}) {
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [availResult, setAvailResult] = useState(null);
  const [lifecycle, setLifecycle] = useState(null);

  const [form, setForm] = useState({
    tag: '',
    namespace: 'ng',
    autoAssign: false,
    name: '',
    description: '',
    category: 'General',
    website: '',
    capabilities: ['Payments'],
    customCapability: '',
    endpointUrl: '',
    endpointType: 'API',
    currencies: ['NGN', 'USD'],
    ownerWallet: '',
  });

  const isDark = theme === 'dark';
  const bg = isDark ? '#0f172a' : '#ffffff';
  const surface = isDark ? '#1e293b' : '#f8fafc';
  const text = isDark ? '#f8fafc' : '#0f172a';
  const muted = isDark ? '#94a3b8' : '#64748b';
  const border = isDark ? '#334155' : '#e2e8f0';

  const handleCheckTag = async () => {
    setError('');
    setBusy(true);
    try {
      const res = await checkTagAvailability(form.tag);
      setAvailResult(res);
    } catch (err) {
      setError(err?.message || 'Failed to check tag');
    } finally {
      setBusy(false);
    }
  };

  const handleAutoAssign = () => {
    const generated = `agent_${Math.random().toString(36).slice(2, 7)}`;
    setForm((f) => ({ ...f, tag: generated, autoAssign: true }));
    setAvailResult({ available: true, tag: generated });
  };

  const toggleItem = (key, val) => {
    setForm((f) => {
      const exists = f[key].includes(val);
      return {
        ...f,
        [key]: exists ? f[key].filter((x) => x !== val) : [...f[key], val],
      };
    });
  };

  const handlePublish = async () => {
    setError('');
    setBusy(true);
    try {
      const caps = [...form.capabilities];
      if (form.customCapability.trim()) caps.push(form.customCapability.trim());

      const reg = await registerAgentOnboarding({
        name: form.name || form.tag,
        requestedTag: form.tag,
        description: form.description,
        category: form.category,
        mode: 'third-party',
        endpointUrl: form.endpointUrl,
        ownerWallet: form.ownerWallet || '0x0000000000000000000000000000000000000000',
        capabilities: caps,
      });

      await reserveTagOnboarding(reg.id);
      await authorizeAgentOnboarding(reg.id, {
        walletAddress: form.ownerWallet || '0x0000000000000000000000000000000000000000',
        signature: `instant-agents:${appId}`,
      });
      const claimed = await claimTagOnboarding(reg.id);
      const verified = await verifyAgentOnboarding(reg.id);
      const published = await publishAgentOnboarding(reg.id);

      const result = {
        ...published,
        canonicalId: `tag:${form.namespace}:${published.tag}`,
        endpointVerified: Boolean(verified.endpointReachable),
        txHash: claimed.txHash,
      };
      setLifecycle(result);
      onComplete?.(result);
    } catch (err) {
      setError(err?.message || 'Registration failed');
    } finally {
      setBusy(false);
    }
  };

  const cardStyle = {
    width: '100%',
    maxWidth: 480,
    borderRadius: 20,
    background: bg,
    color: text,
    border: `1px solid ${border}`,
    padding: 22,
    boxShadow: '0 16px 40px rgba(15, 23, 42, 0.08)',
    fontFamily: 'GT Maru, -apple-system, BlinkMacSystemFont, sans-serif',
  };

  const inputStyle = {
    width: '100%',
    padding: '10px 12px',
    borderRadius: 10,
    border: `1px solid ${border}`,
    background: surface,
    color: text,
    fontSize: 13.5,
    outline: 'none',
    boxSizing: 'border-box',
  };

  const content = (
    <div style={cardStyle}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 800, color: '#ff2d55', background: '#ffeff2', padding: '3px 9px', borderRadius: 9999 }}>
            Instant Agents
          </span>
          <span style={{ fontSize: 11, color: muted }}>TAG Protocol</span>
        </div>
        {mode === 'modal' && onClose && (
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'transparent', color: muted, cursor: 'pointer' }}>
            <X size={16} />
          </button>
        )}
      </div>

      {lifecycle ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Agent Identity Active</h3>
          <div style={{ padding: 12, borderRadius: 12, background: surface, border: `1px solid ${border}`, fontSize: 12.5 }}>
            <div><strong>Tag:</strong> ₦{lifecycle.tag}</div>
            <div><strong>Canonical ID:</strong> {lifecycle.canonicalId}</div>
            <div><strong>Tx Hash:</strong> {lifecycle.txHash?.slice(0, 18)}...</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {[
              { label: 'Identity registered', ok: true },
              { label: 'Profile published', ok: lifecycle.state === 'PUBLISHED' },
              { label: 'Discovery indexed', ok: lifecycle.state === 'PUBLISHED' },
              { label: 'Endpoint verified', ok: lifecycle.endpointVerified },
            ].map((s) => (
              <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: 8, borderRadius: 10, background: surface, fontSize: 12 }}>
                <CheckCircle2 size={14} color={s.ok ? '#10b981' : '#94a3b8'} />
                <span>{s.label}</span>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => navigator.clipboard?.writeText(lifecycle.canonicalId)}
            style={{ padding: '9px 14px', borderRadius: 10, border: `1px solid ${border}`, background: surface, color: text, fontSize: 12.5, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
          >
            <Copy size={13} /> Copy Canonical Identity
          </button>
        </div>
      ) : (
        <>
          {/* Progress */}
          <div style={{ display: 'flex', gap: 4, marginBottom: 16 }}>
            {[1, 2, 3, 4].map((n) => (
              <div key={n} style={{ flex: 1, height: 4, borderRadius: 9999, background: step >= n ? '#ff2d55' : border }} />
            ))}
          </div>

          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Give your agent an identity.</h3>
              <p style={{ margin: 0, fontSize: 12.5, color: muted }}>
                Choose a human-readable tag that applications and people can use to discover your agent.
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                <select
                  value={form.namespace}
                  onChange={(e) => setForm({ ...form, namespace: e.target.value })}
                  style={{ ...inputStyle, width: 90 }}
                >
                  <option value="ng">NG</option>
                  <option value="gh">GH</option>
                  <option value="us">US</option>
                  <option value="global">Global</option>
                </select>
                <input
                  placeholder="e.g. PLUGGO"
                  value={form.tag}
                  onChange={(e) => {
                    setForm({ ...form, tag: e.target.value, autoAssign: false });
                    setAvailResult(null);
                  }}
                  style={inputStyle}
                />
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" onClick={handleCheckTag} disabled={busy || !form.tag} style={{ flex: 1, padding: '8px 12px', borderRadius: 10, border: `1px solid ${border}`, background: surface, color: text, fontSize: 12.5, fontWeight: 600, cursor: 'pointer' }}>
                  Check Availability
                </button>
                <button type="button" onClick={handleAutoAssign} style={{ padding: '8px 12px', borderRadius: 10, border: `1px solid ${border}`, background: surface, color: text, fontSize: 12.5, fontWeight: 600, cursor: 'pointer' }}>
                  Auto-assign
                </button>
              </div>
              {availResult && (
                <div style={{ fontSize: 12, color: availResult.available ? '#10b981' : '#ef4444', fontWeight: 600 }}>
                  {availResult.available ? `✓ ${availResult.tag} is available` : `✕ ${availResult.reason}`}
                </div>
              )}
              <button
                type="button"
                disabled={!form.tag}
                onClick={() => setStep(2)}
                style={{ marginTop: 6, padding: '10px 14px', borderRadius: 10, border: 'none', background: '#ff2d55', color: '#fff', fontSize: 13.5, fontWeight: 700, cursor: 'pointer' }}
              >
                Continue
              </button>
            </div>
          )}

          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Tell us about your agent.</h3>
              <input placeholder="Agent display name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={inputStyle} />
              <input placeholder="Short description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} style={inputStyle} />
              {features.endpoints && (
                <input placeholder="Runtime / MCP Endpoint URL (https://...)" value={form.endpointUrl} onChange={(e) => setForm({ ...form, endpointUrl: e.target.value })} style={inputStyle} />
              )}
              <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                <button type="button" onClick={() => setStep(1)} style={{ flex: 1, padding: '10px 14px', borderRadius: 10, border: `1px solid ${border}`, background: surface, color: text, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Back</button>
                <button type="button" onClick={() => setStep(3)} style={{ flex: 2, padding: '10px 14px', borderRadius: 10, border: 'none', background: '#ff2d55', color: '#fff', fontSize: 13.5, fontWeight: 700, cursor: 'pointer' }}>Continue</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Capabilities & Currencies</h3>
              {features.capabilities && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {CAPABILITY_OPTIONS.map((cap) => {
                    const active = form.capabilities.includes(cap);
                    return (
                      <button
                        key={cap}
                        type="button"
                        onClick={() => toggleItem('capabilities', cap)}
                        style={{ padding: '5px 10px', borderRadius: 9999, border: `1px solid ${active ? '#ff2d55' : border}`, background: active ? '#ffeff2' : surface, color: active ? '#ff2d55' : text, fontSize: 11.5, fontWeight: 600, cursor: 'pointer' }}
                      >
                        {cap}
                      </button>
                    );
                  })}
                </div>
              )}
              {features.currencies && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                  {CURRENCY_OPTIONS.map((cur) => {
                    const active = form.currencies.includes(cur);
                    return (
                      <button
                        key={cur}
                        type="button"
                        onClick={() => toggleItem('currencies', cur)}
                        style={{ padding: '5px 10px', borderRadius: 9999, border: `1px solid ${active ? '#10b981' : border}`, background: active ? '#dcfce7' : surface, color: active ? '#15803d' : text, fontSize: 11.5, fontWeight: 600, cursor: 'pointer' }}
                      >
                        {cur}
                      </button>
                    );
                  })}
                </div>
              )}
              <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                <button type="button" onClick={() => setStep(2)} style={{ flex: 1, padding: '10px 14px', borderRadius: 10, border: `1px solid ${border}`, background: surface, color: text, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Back</button>
                <button type="button" onClick={() => setStep(4)} style={{ flex: 2, padding: '10px 14px', borderRadius: 10, border: 'none', background: '#ff2d55', color: '#fff', fontSize: 13.5, fontWeight: 700, cursor: 'pointer' }}>Review</button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Your agent is ready to be identified.</h3>
              <div style={{ padding: 12, borderRadius: 12, background: surface, border: `1px solid ${border}`, fontSize: 12.5, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div><strong>Tag:</strong> {form.namespace}:{form.tag}</div>
                <div><strong>Name:</strong> {form.name || form.tag}</div>
                <div><strong>Capabilities:</strong> {form.capabilities.join(', ')}</div>
                <div><strong>Currencies:</strong> {form.currencies.join(', ')}</div>
                {form.endpointUrl && <div><strong>Endpoint:</strong> {form.endpointUrl}</div>}
              </div>
              {error && <div style={{ fontSize: 12, color: '#ef4444' }}>{error}</div>}
              <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                <button type="button" onClick={() => setStep(3)} style={{ flex: 1, padding: '10px 14px', borderRadius: 10, border: `1px solid ${border}`, background: surface, color: text, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>Back</button>
                <button type="button" disabled={busy} onClick={handlePublish} style={{ flex: 2, padding: '10px 14px', borderRadius: 10, border: 'none', background: '#ff2d55', color: '#fff', fontSize: 13.5, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  <Rocket size={15} /> {busy ? 'Publishing...' : 'Register & Publish'}
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );

  if (mode === 'modal') {
    return (
      <div style={{ position: 'fixed', inset: 0, zIndex: 60, background: 'rgba(15,23,42,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
        {content}
      </div>
    );
  }

  return content;
}

export default InstantAgents;
