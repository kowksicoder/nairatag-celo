import React, { useState } from 'react';
import { Check, Copy, Link as LinkIcon, Wallet, RefreshCw, X } from 'lucide-react';
import {
  checkTagAvailability,
  registerAgentOnboarding,
  reserveTagOnboarding,
  authorizeAgentOnboarding,
  claimTagOnboarding,
  verifyAgentOnboarding,
  publishAgentOnboarding,
} from '../../src/services/agentOnboardingService.js';

const CAPABILITY_PILLS = [
  { id: 'Tipping', bg: '#FEF3C7', color: '#B45309' },
  { id: 'Escrow', bg: '#DBEAFE', color: '#1D4ED8' },
  { id: 'Support', bg: '#EDE9FE', color: '#6D28D9' },
];

export function InstantAgents({
  appId = 'nairatag-default',
  mode = 'inline',
  theme = 'light',
  walletAddress = '0x84412...df8ef',
  onComplete,
  onClose,
}) {
  const [step, setStep] = useState(1); // 1: Configure, 2: Wallet Approval, 3: Deploying, 4: Live
  const [tagInput, setTagInput] = useState('dj-tunde');
  const [availResult, setAvailResult] = useState({ available: true, tag: 'dj-tunde' });
  const [selectedCaps, setSelectedCaps] = useState(['Tipping', 'Escrow', 'Support']);
  const [floatAmount, setFloatAmount] = useState(10);
  const [deployStage, setDeployStage] = useState(0);
  const [liveAgent, setLiveAgent] = useState(null);
  const [error, setError] = useState('');

  const isDark = theme === 'dark';
  const bg = isDark ? '#0f172a' : '#ffffff';
  const surface = isDark ? '#1e293b' : '#f8fafc';
  const text = isDark ? '#f8fafc' : '#0f172a';
  const muted = isDark ? '#94a3b8' : '#64748b';
  const border = isDark ? '#334155' : '#e2e8f0';
  const primary = '#4F46E5';

  const registrationFee = 5;
  const totalCost = registrationFee + floatAmount;

  const handleTagChange = async (val) => {
    const clean = val.replace(/^₦/, '').replace(/\.agent$/i, '');
    setTagInput(clean);
    if (!clean.trim()) {
      setAvailResult(null);
      return;
    }
    try {
      const res = await checkTagAvailability(clean);
      setAvailResult(res);
    } catch {
      setAvailResult({ available: false, reason: 'Unavailable' });
    }
  };

  const toggleCap = (cap) => {
    setSelectedCaps((prev) => (prev.includes(cap) ? prev.filter((c) => c !== cap) : [...prev, cap]));
  };

  const handleApproveAndDeploy = async () => {
    setError('');
    setStep(3);
    setDeployStage(1);
    try {
      const reg = await registerAgentOnboarding({
        name: `₦${tagInput}.agent`,
        requestedTag: tagInput,
        category: selectedCaps.join(', ') || 'General',
        mode: 'third-party',
        ownerWallet: walletAddress,
        capabilities: selectedCaps,
        createdVia: 'instant',
        appId,
      });
      await reserveTagOnboarding(reg.id);
      setDeployStage(2);

      await authorizeAgentOnboarding(reg.id, {
        walletAddress,
        signature: `instant-agents:${appId}`,
      });
      const claimed = await claimTagOnboarding(reg.id);
      setDeployStage(3);

      await verifyAgentOnboarding(reg.id);
      const published = await publishAgentOnboarding(reg.id);

      const result = {
        ...published,
        txHash: claimed.txHash,
        endpoint: `celo.nairatag.ng/a/${published.tag}`,
        floatAmount,
      };
      setLiveAgent(result);
      setStep(4);
      onComplete?.(result);
    } catch (err) {
      setError(err?.message || 'Deployment failed');
      setStep(1);
    }
  };

  const cardStyle = {
    position: 'relative',
    width: '100%',
    maxWidth: 360,
    borderRadius: 24,
    background: bg,
    color: text,
    border: `1px solid ${border}`,
    padding: 18,
    boxShadow: '0 20px 50px rgba(15, 23, 42, 0.1)',
    fontFamily: 'GT Maru, -apple-system, BlinkMacSystemFont, sans-serif',
    overflow: 'hidden',
  };

  const headerBar = (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 9999, border: `1px solid ${border}`, background: surface, fontSize: 12, fontWeight: 700 }}>
        <span>₦</span>
        <span>Instant Agents</span>
      </div>
      {step === 4 ? (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 9999, background: '#10b981', color: '#ffffff', fontSize: 11, fontWeight: 700 }}>
          ● LIVE
        </span>
      ) : (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 9999, background: surface, border: `1px solid ${border}`, fontSize: 11, fontWeight: 600, color: '#6366f1' }}>
          ● Celo Mainnet
        </span>
      )}
      {mode === 'modal' && onClose && (
        <button type="button" onClick={onClose} style={{ border: 'none', background: 'transparent', color: muted, cursor: 'pointer' }}>
          <X size={16} />
        </button>
      )}
    </div>
  );

  const content = (
    <div style={cardStyle}>
      {headerBar}

      {/* STEP 1 & 2: CHOOSE & CONFIGURE (+ Wallet Approval Overlay) */}
      {(step === 1 || step === 2) && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'center', padding: '14px 0', borderRadius: 16, background: surface, border: `1px solid ${border}` }}>
            <div style={{ position: 'relative', width: 72, height: 72, borderRadius: 18, background: '#E0E7FF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 800, color: primary }}>
              ₦
              <span style={{ position: 'absolute', right: -4, bottom: -4, width: 22, height: 22, borderRadius: 9999, background: '#10b981', color: '#fff', fontSize: 11, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #fff' }}>
                ₦
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderRadius: 12, border: `1px solid ${border}`, background: bg }}>
            <div style={{ display: 'flex', alignItems: 'center', minWidth: 0, flex: 1 }}>
              <span style={{ fontWeight: 700, fontSize: 14, color: text }}>₦</span>
              <input
                value={tagInput}
                onChange={(e) => handleTagChange(e.target.value)}
                style={{ border: 'none', background: 'transparent', color: text, fontSize: 14, fontWeight: 700, outline: 'none', width: '100%' }}
              />
              <span style={{ fontSize: 13, color: muted }}>.agent</span>
            </div>
            {availResult && (
              <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 9999, background: availResult.available ? '#dcfce7' : '#fee2e2', color: availResult.available ? '#15803d' : '#b91c1c', flexShrink: 0 }}>
                {availResult.available ? '✓ Available' : '✕ Taken'}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {CAPABILITY_PILLS.map((cap) => {
              const active = selectedCaps.includes(cap.id);
              return (
                <button
                  key={cap.id}
                  type="button"
                  onClick={() => toggleCap(cap.id)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 8,
                    border: active ? `1px solid ${cap.color}` : `1px solid ${border}`,
                    background: active ? cap.bg : surface,
                    color: active ? cap.color : muted,
                    fontSize: 11.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {cap.id}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderRadius: 12, border: `1px solid ${border}`, background: surface, fontSize: 12 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: muted }}>
              <Wallet size={14} /> {walletAddress}
            </span>
            <span style={{ fontWeight: 700 }}>25.33 USDC</span>
          </div>

          <div style={{ padding: 12, borderRadius: 14, border: `1px solid ${border}`, background: surface, fontSize: 12.5, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: muted }}>Registration:</span>
              <strong>${registrationFee}.00</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: muted }}>Agent Float:</span>
              <div style={{ display: 'flex', gap: 4 }}>
                {[10, 25, 50].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setFloatAmount(amt)}
                    style={{
                      padding: '3px 8px',
                      borderRadius: 7,
                      border: floatAmount === amt ? `1px solid ${primary}` : `1px solid ${border}`,
                      background: floatAmount === amt ? '#EEF2FF' : bg,
                      color: floatAmount === amt ? primary : text,
                      fontSize: 11.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    ${amt}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 6, borderTop: `1px solid ${border}` }}>
              <span style={{ color: muted }}>Total Cost:</span>
              <strong>{totalCost.toFixed(2)} USDC</strong>
            </div>
          </div>

          {error && <div style={{ fontSize: 12, color: '#ef4444' }}>{error}</div>}

          <button
            type="button"
            disabled={!tagInput.trim() || availResult?.available === false}
            onClick={() => setStep(2)}
            style={{ width: '100%', padding: '11px 16px', borderRadius: 12, border: 'none', background: primary, color: '#ffffff', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}
          >
            Create Agent →
          </button>

          {/* STEP 2: WALLET APPROVAL BOTTOM SHEET */}
          {step === 2 && (
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(15,23,42,0.5)', display: 'flex', alignItems: 'flex-end', zIndex: 10 }}>
              <div style={{ width: '100%', borderRadius: '20px 20px 0 0', background: bg, padding: 20, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: muted }}>Confirm in Wallet</div>
                <div style={{ fontSize: 22, fontWeight: 800 }}>{totalCost.toFixed(2)} USDC</div>
                <button
                  type="button"
                  onClick={handleApproveAndDeploy}
                  style={{ width: '100%', padding: '11px 16px', borderRadius: 12, border: 'none', background: primary, color: '#ffffff', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}
                >
                  Approve Transaction...
                </button>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  style={{ border: 'none', background: 'transparent', color: muted, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* STEP 3: MINTING & DEPLOYING */}
      {step === 3 && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, padding: '20px 0', textAlign: 'center' }}>
          <div style={{ width: 88, height: 88, borderRadius: 9999, border: `4px solid ${primary}`, borderTopColor: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 800, color: primary }}>
            ₦
          </div>
          <div style={{ fontSize: 17, fontWeight: 800 }}>Deploying Agent...</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12.5, color: muted }}>
            <div style={{ color: deployStage >= 1 ? '#10b981' : muted }}><Check size={13} style={{ display: 'inline', marginRight: 4 }} /> Tag Reserved</div>
            <div style={{ color: deployStage >= 2 ? '#10b981' : muted }}><Check size={13} style={{ display: 'inline', marginRight: 4 }} /> Escrow Funded</div>
            <div style={{ color: deployStage >= 3 ? '#10b981' : primary }}><RefreshCw size={13} style={{ display: 'inline', marginRight: 4 }} /> Launching Endpoint</div>
          </div>
          <div style={{ width: '100%', padding: '10px 14px', borderRadius: 12, background: '#A5B4FC', color: '#ffffff', fontSize: 13.5, fontWeight: 700 }}>
            Loading...
          </div>
        </div>
      )}

      {/* STEP 4: AGENT IS LIVE */}
      {step === 4 && liveAgent && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
          <div style={{ width: 76, height: 76, borderRadius: 9999, border: '3px solid #10b981', background: '#E0E7FF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 800, color: primary }}>
            ₦
          </div>
          <div style={{ fontSize: 18, fontWeight: 800 }}>₦{liveAgent.tag}.agent</div>

          <div style={{ width: '100%', padding: 10, borderRadius: 12, border: `1px solid ${border}`, background: surface, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              <LinkIcon size={13} color={muted} /> {liveAgent.endpoint}
            </span>
            <button type="button" onClick={() => navigator.clipboard?.writeText(`https://${liveAgent.endpoint}`)} style={{ border: 'none', background: 'transparent', color: muted, cursor: 'pointer' }}>
              <Copy size={13} />
            </button>
          </div>

          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', padding: '10px 12px', borderRadius: 12, border: `1px solid ${border}`, background: surface, fontSize: 12.5 }}>
            <span style={{ color: muted }}>Float:</span>
            <strong>${liveAgent.floatAmount}.00 USDC</strong>
          </div>

          <a href="/" style={{ width: '100%', padding: '10px 14px', borderRadius: 12, background: primary, color: '#ffffff', fontSize: 13.5, fontWeight: 700, textDecoration: 'none', boxSizing: 'border-box' }}>
            Open Dashboard
          </a>
          <button type="button" onClick={() => setStep(1)} style={{ width: '100%', padding: '9px 14px', borderRadius: 12, border: `1px solid ${border}`, background: bg, color: text, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            Add Float
          </button>
        </div>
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
