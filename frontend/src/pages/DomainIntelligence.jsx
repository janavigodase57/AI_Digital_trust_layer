import React, { useState } from 'react';
import {
  Globe,
  Search,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Info,
  Lock,
  Unlock,
  Layers,
  RefreshCw,
  CheckCircle2
} from 'lucide-react';
import { inspectDomainIntelligence } from '../services/api';

const SAMPLE_TARGETS = [
  { label: 'Phishing Lookalike', value: 'http://paypa1-security-check.account-update.xyz:8080/auth/login?token=abc123&redirect=bank' },
  { label: 'Subdomain Spoof', value: 'https://login.microsoftonline.com.verify-desk.top/oauth2/authorize' },
  { label: 'Official GitHub', value: 'https://github.com/security/advisories' }
];

export default function DomainIntelligence({ onShowToast }) {
  const [inputVal, setInputVal] = useState('');
  const [loading, setLoading] = useState(false);
  const [intel, setIntel] = useState(null);

  const handleInspect = async (overrideVal = null) => {
    const target = (overrideVal ?? inputVal).trim();
    if (!target) {
      onShowToast?.({ type: 'warning', title: 'Input Required', message: 'Enter a URL or domain name to inspect.' });
      return;
    }
    setLoading(true);
    try {
      const data = await inspectDomainIntelligence(target);
      setIntel(data);
    } catch (err) {
      onShowToast?.({ type: 'danger', title: 'Inspection Failed', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: '1120px' }}>
        <div style={{ marginBottom: '26px' }}>
          <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', letterSpacing: '0.08em' }}>
            ADVANCED SECURITY MODULE 03 • ZERO-EXECUTION MODE
          </div>
          <h1 style={{ fontSize: '2.1rem', color: '#f8fafc', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Globe size={30} color="var(--accent-cyan)" />
            <span>Advanced Domain Intelligence</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: '4px' }}>
            Static structural decomposition of domains, subdomains, protocols, paths, and query parameters without visiting or executing the destination.
          </p>
        </div>

        {/* Input Panel */}
        <div className="cyber-card" style={{ marginBottom: '24px', padding: '24px' }}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleInspect();
            }}
            style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}
          >
            <input
              type="text"
              className="cyber-input"
              style={{ flex: 1, minWidth: '260px' }}
              placeholder="Paste URL or domain (e.g. https://login.example.com/auth?next=...)"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
            />
            <button type="submit" disabled={loading} className="cyber-btn-primary" style={{ minWidth: '190px' }}>
              {loading ? <RefreshCw size={16} className="animate-spin" /> : <Search size={16} />}
              <span>{loading ? 'Decomposing...' : 'Inspect Domain Safely'}</span>
            </button>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginTop: '14px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <span style={{ fontSize: '0.74rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>TEST VECTORS:</span>
            {SAMPLE_TARGETS.map((t, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setInputVal(t.value);
                  handleInspect(t.value);
                }}
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '6px',
                  padding: '4px 10px',
                  fontSize: '0.75rem',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer'
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {intel && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Zero-Execution Notice + Score Summary */}
            <div className="cyber-card" style={{ borderColor: intel.risk_assessment.risk_score >= 60 ? 'var(--danger-crimson)' : intel.risk_assessment.risk_score >= 30 ? 'var(--warning-amber)' : 'var(--safe-green)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                  <div style={{ fontSize: '0.74rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)' }}>
                    {intel.safety_notice}
                  </div>
                  <h2 style={{ fontSize: '1.5rem', color: '#f8fafc', margin: '6px 0 4px' }}>
                    {intel.extraction.registered_domain} — {intel.risk_assessment.risk_level}
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: 0 }}>
                    {intel.risk_assessment.recommendation}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '14px', fontFamily: 'var(--font-mono)' }}>
                  <div style={metricBoxStyle}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>RISK SCORE</span>
                    <span style={{ fontSize: '1.5rem', fontWeight: 800, color: intel.risk_assessment.risk_score >= 60 ? 'var(--danger-crimson)' : intel.risk_assessment.risk_score >= 30 ? 'var(--warning-amber)' : 'var(--safe-green)' }}>
                      {intel.risk_assessment.risk_score}/100
                    </span>
                  </div>
                  <div style={metricBoxStyle}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>HTTPS</span>
                    <span style={{ fontSize: '1rem', fontWeight: 700, color: intel.extraction.protocol === 'https' ? 'var(--safe-green)' : 'var(--warning-amber)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {intel.extraction.protocol === 'https' ? <Lock size={14} /> : <Unlock size={14} />}
                      {intel.extraction.protocol.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Verified Structural Facts vs Unavailable Offline Intel */}
            <div className="grid-2">
              <div className="cyber-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                  <CheckCircle2 size={18} color="var(--safe-green)" />
                  <h3 style={{ fontSize: '1.05rem', color: '#f8fafc', margin: 0 }}>
                    Verified Structural Facts (Local Parse)
                  </h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {intel.verified_structural_facts.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', padding: '10px 12px', borderRadius: '8px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{item.label}</span>
                      <span style={{ fontSize: '0.84rem', fontFamily: 'var(--font-mono)', fontWeight: 600, color: item.status === 'danger' ? 'var(--danger-crimson)' : item.status === 'warning' ? 'var(--warning-amber)' : item.status === 'safe' ? 'var(--safe-green)' : '#f8fafc', textAlign: 'right', wordBreak: 'break-all' }}>
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="cyber-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                  <Info size={18} color="var(--warning-amber)" />
                  <h3 style={{ fontSize: '1.05rem', color: '#f8fafc', margin: 0 }}>
                    Unavailable External Intelligence (Not Fabricated)
                  </h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {intel.unavailable_external_intel.map((item, idx) => (
                    <div key={idx} style={{ padding: '10px 12px', borderRadius: '8px', background: 'rgba(245, 158, 11, 0.05)', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', marginBottom: '4px' }}>
                        <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#f8fafc' }}>{item.label}</span>
                        <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--warning-amber)' }}>{item.value}</span>
                      </div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{item.reason}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Query Parameters & Suspicious Patterns */}
            <div className="grid-2">
              <div className="cyber-card">
                <h3 style={{ fontSize: '1.05rem', color: '#f8fafc', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Layers size={17} color="var(--accent-purple)" />
                  <span>Extracted Query Parameters ({intel.extraction.query_params.length})</span>
                </h3>
                {intel.extraction.query_params.length === 0 ? (
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No query parameters present in URI.</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {intel.extraction.query_params.map((qp, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', borderRadius: '8px', background: 'rgba(0,0,0,0.3)', fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>
                        <span style={{ color: 'var(--accent-cyan)' }}>{qp.key}</span>
                        <span style={{ color: qp.value.includes('MASKED') ? 'var(--warning-amber)' : '#f8fafc', wordBreak: 'break-all' }}>{qp.value || '(empty)'}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="cyber-card">
                <h3 style={{ fontSize: '1.05rem', color: '#f8fafc', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <AlertTriangle size={17} color="var(--danger-crimson)" />
                  <span>Suspicious Pattern Detections ({intel.suspicious_patterns.length})</span>
                </h3>
                {intel.suspicious_patterns.length === 0 ? (
                  <div style={{ color: 'var(--safe-green)', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ShieldCheck size={18} />
                    <span>No suspicious structural or lexical patterns matched.</span>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {intel.suspicious_patterns.map((pat, idx) => (
                      <div key={idx} style={{ padding: '10px 12px', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.25)', fontSize: '0.84rem', color: '#fecaca' }}>
                        {pat}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const metricBoxStyle = {
  background: 'rgba(7, 10, 18, 0.75)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '10px',
  padding: '10px 16px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center'
};
