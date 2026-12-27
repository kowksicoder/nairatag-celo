import React, { useState } from 'react';
import { Copy, Check, ArrowLeft } from 'lucide-react';
import { InstantAgents } from '../../../packages/instant-agents-react/InstantAgents.jsx';

export default function InstantAgentsConfigurator() {
  const [appId, setAppId] = useState('my-agent-platform');
  const [theme, setTheme] = useState('light');
  const [mode, setMode] = useState('inline');
  const [features, setFeatures] = useState({
    profile: true,
    capabilities: true,
    endpoints: true,
    currencies: true,
    wallets: false,
  });
  const [activeStudioTab, setActiveStudioTab] = useState('configure'); // 'create' | 'configure' | 'embed'
  const [copied, setCopied] = useState(false);

  const reactSnippet = `<InstantAgents
  appId="${appId}"
  mode="${mode}"
  theme="${theme}"
  features={${JSON.stringify(features)}}
/>`;

  const htmlSnippet = `<div id="instant-agents"></div>
<script
  src="https://celo.nairatag.ng/instant-agents-loader.js"
  data-app-id="${appId}"
  data-theme="${theme}"
  data-mode="${mode}"
></script>`;

  const copySnippet = (text = reactSnippet) => {
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const isEmbedded = typeof window !== 'undefined' && window.self !== window.top;

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', padding: isEmbedded ? '16px' : '24px 16px', fontFamily: 'GT Maru, sans-serif' }}>
      <div style={{ maxWidth: 1080, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
          {!isEmbedded ? (
            <a href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: '#475569', textDecoration: 'none' }}>
              <ArrowLeft size={15} /> Back to Suite
            </a>
          ) : (
            <span style={{ fontSize: 16, fontWeight: 800, color: '#0f172a' }}>Developer Agent Creation Studio</span>
          )}
          <div style={{ display: 'inline-flex', gap: 4, background: '#e2e8f0', padding: 4, borderRadius: 12 }}>
            {[
              { id: 'create', label: 'Create' },
              { id: 'configure', label: 'Configure' },
              { id: 'embed', label: 'Embed' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveStudioTab(t.id)}
                style={{
                  border: 'none',
                  borderRadius: 9,
                  padding: '6px 14px',
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  background: activeStudioTab === t.id ? '#ffffff' : 'transparent',
                  color: activeStudioTab === t.id ? '#0f172a' : '#475569',
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24, alignItems: 'start' }}>
          {/* Left: Config Controls + Generated Snippet */}
          <div style={{ background: '#ffffff', borderRadius: 20, border: '1px solid #e2e8f0', padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Configure Widget</h2>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>App ID</label>
              <input value={appId} onChange={(e) => setAppId(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 13, boxSizing: 'border-box' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Theme</label>
                <select value={theme} onChange={(e) => setTheme(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 13 }}>
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Display Mode</label>
                <select value={mode} onChange={(e) => setMode(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: 10, border: '1px solid #e2e8f0', fontSize: 13 }}>
                  <option value="inline">Inline</option>
                  <option value="modal">Modal</option>
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>Features</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {Object.keys(features).map((k) => (
                  <label key={k} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12.5, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={features[k]}
                      onChange={(e) => setFeatures((f) => ({ ...f, [k]: e.target.checked }))}
                    />
                    {k}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 600 }}>React Embed Snippet</span>
                <button type="button" onClick={() => copySnippet(reactSnippet)} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, border: 'none', background: 'transparent', fontSize: 12, fontWeight: 600, color: '#ff2d55', cursor: 'pointer' }}>
                  {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre style={{ margin: 0, padding: 12, borderRadius: 12, background: '#0f172a', color: '#e2e8f0', fontSize: 11.5, overflowX: 'auto' }}>
                {reactSnippet}
              </pre>
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 600 }}>HTML / Web Component Embed</span>
                <button type="button" onClick={() => copySnippet(htmlSnippet)} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, border: 'none', background: 'transparent', fontSize: 12, fontWeight: 600, color: '#ff2d55', cursor: 'pointer' }}>
                  <Copy size={13} /> Copy
                </button>
              </div>
              <pre style={{ margin: 0, padding: 12, borderRadius: 12, background: '#0f172a', color: '#e2e8f0', fontSize: 11.5, overflowX: 'auto' }}>
                {htmlSnippet}
              </pre>
            </div>

            <div style={{ padding: 10, borderRadius: 12, background: '#f1f5f9', fontSize: 11.5, color: '#475569' }}>
              <strong>Ownership Rule:</strong> Embedding via <code>appId="{appId}"</code> records your platform as the <em>Application Publisher</em>, while the end-user&apos;s wallet remains the authoritative <em>Agent Owner</em>.
            </div>
          </div>

          {/* Right: Live Preview */}
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <InstantAgents appId={appId} theme={theme} mode="inline" features={features} />
          </div>
        </div>
      </div>
    </div>
  );
}
