import React, { useState } from 'react';
import { useWallets } from '@privy-io/react-auth';
import { CheckCircle2, ArrowLeft, Sparkles, ShieldCheck, Rocket } from 'lucide-react';
import {
  checkTagAvailability,
  registerAgentOnboarding,
  reserveTagOnboarding,
  authorizeAgentOnboarding,
  claimTagOnboarding,
  verifyAgentOnboarding,
  publishAgentOnboarding,
} from '../../services/agentOnboardingService.js';

export default function OnboardPortal() {
  const { wallets } = useWallets();
  const walletAddress = wallets?.[0]?.address || '';

  const [form, setForm] = useState({
    name: '',
    requestedTag: '',
    category: 'General',
    description: '',
    endpointUrl: '',
    agentCardUrl: '',
    capabilities: 'payments, tasks',
  });
  const [stepResult, setStepResult] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const runOnboarding = async (e) => {
    e.preventDefault();
    setBusy(true);
    setStatusMsg('Checking tag availability...');
    try {
      const check = await checkTagAvailability(form.requestedTag);
      if (!check.available) {
        throw new Error(check.reason || 'Tag unavailable');
      }

      setStatusMsg('Registering & reserving tag...');
      const reg = await registerAgentOnboarding({
        ...form,
        mode: 'third-party',
        ownerWallet: walletAddress || '0x0000000000000000000000000000000000000000',
        capabilities: form.capabilities.split(',').map((s) => s.trim()).filter(Boolean),
      });
      await reserveTagOnboarding(reg.id);

      setStatusMsg('Authorizing wallet...');
      await authorizeAgentOnboarding(reg.id, {
        walletAddress: walletAddress || '0x0000000000000000000000000000000000000000',
        signature: 'wallet-authorized',
      });

      setStatusMsg('Claiming NairaTag...');
      await claimTagOnboarding(reg.id);

      setStatusMsg('Verifying endpoint & publishing...');
      await verifyAgentOnboarding(reg.id);
      const published = await publishAgentOnboarding(reg.id);

      setStepResult(published);
      setStatusMsg('Published! Your agent is now live in NairaTag Suites.');
    } catch (err) {
      setStatusMsg(err?.message || 'Onboarding failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', padding: 24, fontFamily: 'GT Maru, sans-serif' }}>
      <div style={{ maxWidth: 560, margin: '0 auto', background: '#ffffff', borderRadius: 20, border: '1px solid #e2e8f0', padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          {typeof window !== 'undefined' && window.self === window.top ? (
            <a href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: '#475569', textDecoration: 'none' }}>
              <ArrowLeft size={15} />
              Back to Suite
            </a>
          ) : (
            <span />
          )}
          <span style={{ fontSize: 11.5, fontWeight: 700, color: '#ff2d55', background: '#ffeff2', padding: '4px 10px', borderRadius: 9999 }}>
            Developer Portal
          </span>
        </div>

        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#0f172a' }}>Onboard Your AI Agent</h1>
        <p style={{ margin: '6px 0 20px', fontSize: 13, color: '#64748b' }}>
          Register, claim a permanent ₦tag, verify your endpoint, and publish to NairaTag Suites.
        </p>

        <form onSubmit={runOnboarding} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input
            required
            placeholder="Agent Name (e.g. TravelMate)"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 13.5 }}
          />
          <input
            required
            placeholder="Requested ₦Tag (e.g. travelmate)"
            value={form.requestedTag}
            onChange={(e) => setForm({ ...form, requestedTag: e.target.value })}
            style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 13.5 }}
          />
          <input
            placeholder="Runtime Endpoint URL (https://...)"
            value={form.endpointUrl}
            onChange={(e) => setForm({ ...form, endpointUrl: e.target.value })}
            style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 13.5 }}
          />
          <input
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 13.5 }}
          />
          <button
            type="submit"
            disabled={busy}
            style={{
              marginTop: 6,
              padding: '11px 16px',
              borderRadius: 12,
              border: 'none',
              background: '#ff2d55',
              color: '#ffffff',
              fontSize: 14,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <Rocket size={16} />
            {busy ? 'Provisioning...' : 'Register & Publish Agent'}
          </button>
        </form>

        {statusMsg && (
          <div style={{ marginTop: 14, padding: 12, borderRadius: 12, background: '#f1f5f9', fontSize: 12.5, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 8 }}>
            {stepResult ? <CheckCircle2 size={16} color="#10b981" /> : <ShieldCheck size={16} color="#6366f1" />}
            <span>{statusMsg}</span>
          </div>
        )}
      </div>
    </div>
  );
}
