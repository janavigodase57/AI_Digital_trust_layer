import React, { useState } from 'react';
import { 
  ShieldAlert, 
  ShieldCheck, 
  Lock, 
  Unlock, 
  AlertTriangle, 
  ArrowLeft, 
  ExternalLink, 
  Copy, 
  Check, 
  Search, 
  Chrome, 
  Globe, 
  Layers, 
  Info,
  Sparkles,
  RefreshCw,
  Compass
} from 'lucide-react';
import { previewLinkSafely } from '../services/api';

const PRESET_LINKS = [
  {
    name: 'PayPal Phishing Clone',
    url: 'http://paypa1-security-verification.account-update.xyz/login?redirect=bank',
    type: 'High Risk Phish'
  },
  {
    name: 'Bank Credential Harvest',
    url: 'http://185.220.101.5/chase-online/auth/login.php?session=harvest',
    type: 'IP Host Phish'
  },
  {
    name: 'Bit.ly Masked Shortener',
    url: 'https://bit.ly/3x8K9m2',
    type: 'Masked Redirect'
  },
  {
    name: 'GitHub Security Advisory',
    url: 'https://www.github.com/security/advisories',
    type: 'Clean Destination'
  }
];

export default function SafeLinkPreview({ onNavigate, onShowToast }) {
  const [urlInput, setUrlInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [copied, setCopied] = useState(false);
  const [showBypassModal, setShowBypassModal] = useState(false);

  const handleInspect = async (targetUrl = null) => {
    const link = targetUrl || urlInput;
    if (!link || !link.trim()) {
      onShowToast({
        type: 'warning',
        title: 'Empty URL',
        message: 'Please enter or select a valid web link to preview.',
        duration: 3000
      });
      return;
    }

    setLoading(true);
    setPreviewData(null);
    setShowBypassModal(false);

    try {
      const data = await previewLinkSafely(link.trim());
      setPreviewData(data);
      if (data.is_blocked) {
        onShowToast({
          type: 'danger',
          title: 'Threat Intercepted',
          message: 'Deceptive destination blocked. Controlled warning activated.',
          duration: 4000
        });
      } else {
        onShowToast({
          type: 'success',
          title: 'Inspection Completed',
          message: 'Preview generated with heuristic safety scoring.',
          duration: 3000
        });
      }
    } catch (err) {
      onShowToast({
        type: 'error',
        title: 'Inspection Failed',
        message: err.message,
        duration: 3500
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    onShowToast({
      type: 'info',
      title: 'Copied',
      message: 'Verified destination link copied to clipboard.',
      duration: 2000
    });
  };

  const resetInspection = () => {
    setPreviewData(null);
    setUrlInput('');
  };

  return (
    <div className="container" style={{ padding: '40px 20px', maxWidth: '1040px' }}>
      
      {/* Page Header */}
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, rgba(0,240,255,0.2) 0%, rgba(16,185,129,0.2) 100%)',
            border: '1px solid var(--accent-cyan)',
            boxShadow: '0 0 25px rgba(0, 240, 255, 0.3)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '16px'
          }}
        >
          <Compass size={28} color="var(--accent-cyan)" />
        </div>

        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
          Safe Link <span style={{ color: 'var(--accent-cyan)' }}>Preview & Protection</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '640px', margin: '8px auto 0' }}>
          Inspect unverified hyperlinks through an isolated sandboxed analysis layer before visiting. Prevents zero-click exploits and phishing credential harvesting.
        </p>
      </div>

      {/* Input Control Box */}
      <div
        className="card-cyber-glow"
        style={{
          background: 'rgba(12, 17, 31, 0.85)',
          backdropFilter: 'blur(20px)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '18px',
          padding: '28px',
          marginBottom: '32px'
        }}
      >
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '280px', position: 'relative' }}>
            <Globe size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              className="input-cyber"
              placeholder="Paste unverified link (e.g. https://example.com/login?token=...)"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleInspect()}
              style={{ width: '100%', paddingLeft: '42px', boxSizing: 'border-box', height: '48px', fontSize: '0.92rem' }}
            />
          </div>

          <button
            onClick={() => handleInspect()}
            disabled={loading}
            className="btn btn-primary"
            style={{
              padding: '0 28px',
              height: '48px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.95rem'
            }}
          >
            {loading ? (
              <>
                <RefreshCw size={17} className="animate-spin" />
                <span>Inspecting Link...</span>
              </>
            ) : (
              <>
                <Search size={17} />
                <span>Inspect Link Safely</span>
              </>
            )}
          </button>
        </div>

        {/* Preset Sample Buttons */}
        <div style={{ marginTop: '18px' }}>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Quick Preset Test Vectors:
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {PRESET_LINKS.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setUrlInput(preset.url);
                  handleInspect(preset.url);
                }}
                style={{
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '8px',
                  padding: '6px 12px',
                  color: 'var(--text-secondary)',
                  fontSize: '0.78rem',
                  fontFamily: 'var(--font-mono)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--accent-cyan)';
                  e.currentTarget.style.color = '#f8fafc';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                }}
              >
                <span>{preset.name}</span>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>({preset.type})</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Controlled Warning Screen for High-Risk Links */}
      {previewData && previewData.is_blocked && (
        <div
          className="card-cyber-glow"
          style={{
            background: 'linear-gradient(145deg, rgba(30, 10, 15, 0.95) 0%, rgba(18, 12, 22, 0.95) 100%)',
            border: '2px solid var(--danger-crimson)',
            boxShadow: '0 0 40px rgba(239, 68, 68, 0.35)',
            borderRadius: '20px',
            padding: '36px',
            marginBottom: '32px',
            animation: 'fadeIn 0.3s ease'
          }}
        >
          {/* Blocking Banner Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
            <div
              style={{
                width: '60px',
                height: '60px',
                borderRadius: '16px',
                background: 'rgba(239, 68, 68, 0.2)',
                border: '2px solid var(--danger-crimson)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--danger-crimson)',
                flexShrink: 0
              }}
            >
              <ShieldAlert size={34} />
            </div>

            <div>
              <div
                style={{
                  display: 'inline-block',
                  padding: '3px 12px',
                  borderRadius: '20px',
                  background: 'rgba(239, 68, 68, 0.25)',
                  border: '1px solid var(--danger-crimson)',
                  color: 'var(--danger-crimson)',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  fontFamily: 'var(--font-mono)',
                  letterSpacing: '0.06em',
                  marginBottom: '6px'
                }}
              >
                BLOCKED • RISK SCORE {previewData.risk_score}/100
              </div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                {previewData.warning_title}
              </h2>
            </div>
          </div>

          <p style={{ color: '#e2e8f0', fontSize: '0.92rem', lineHeight: 1.5, marginBottom: '20px' }}>
            {previewData.warning_message}
          </p>

          {/* Inspected Target Box */}
          <div
            style={{
              padding: '14px 18px',
              borderRadius: '10px',
              background: 'rgba(0, 0, 0, 0.4)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              marginBottom: '24px',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.88rem',
              color: '#fca5a5',
              wordBreak: 'break-all'
            }}
          >
            {previewData.target_url}
          </div>

          {/* Evidence Grid */}
          <div style={{ marginBottom: '28px' }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#f8fafc', marginBottom: '10px' }}>
              Detected Malicious Threat Indicators:
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '10px' }}>
              {previewData.evidence.map((factor, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '12px 14px',
                    borderRadius: '10px',
                    background: 'rgba(239, 68, 68, 0.08)',
                    border: '1px solid rgba(239, 68, 68, 0.25)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px'
                  }}
                >
                  <AlertTriangle size={16} color="var(--danger-crimson)" style={{ marginTop: '2px', flexShrink: 0 }} />
                  <div>
                    <div style={{ fontWeight: 700, color: '#fee2e2', fontSize: '0.84rem' }}>
                      {factor.factor}
                    </div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.78rem', marginTop: '2px' }}>
                      {factor.explanation}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Prominent Action Bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', paddingTop: '20px', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
            
            {/* Primary Safe Action */}
            <button
              onClick={resetInspection}
              className="btn btn-primary"
              style={{
                padding: '14px 28px',
                fontSize: '1rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                boxShadow: '0 0 25px rgba(16, 185, 129, 0.4)'
              }}
            >
              <ArrowLeft size={18} />
              <span>Go Back to Safety (Recommended)</span>
            </button>

            {/* Guarded Bypass Option */}
            <button
              onClick={() => setShowBypassModal(true)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                fontSize: '0.78rem',
                cursor: 'pointer',
                textDecoration: 'underline'
              }}
            >
              Advanced: Bypass Warning (Not Recommended)
            </button>
          </div>

          {/* Double-Confirmation Bypass Modal */}
          {showBypassModal && (
            <div
              style={{
                marginTop: '20px',
                padding: '16px',
                borderRadius: '10px',
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid var(--danger-crimson)'
              }}
            >
              <div style={{ fontWeight: 700, color: 'var(--danger-crimson)', fontSize: '0.86rem', marginBottom: '6px' }}>
                Explicit Warning: You are navigating to an active deceptive link
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '12px' }}>
                Never enter login passwords, bank details, or OTP codes on the destination page. We recommend abandoning this link immediately.
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <a
                  href={previewData.target_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                  style={{ fontSize: '0.82rem', borderColor: 'var(--danger-crimson)', color: 'var(--danger-crimson)' }}
                >
                  Confirm: Open in New Tab
                </a>
                <button
                  onClick={() => setShowBypassModal(false)}
                  className="btn btn-primary"
                  style={{ fontSize: '0.82rem' }}
                >
                  Cancel & Stay Safe
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Safe / Low Risk Preview Screen */}
      {previewData && !previewData.is_blocked && (
        <div
          className="card-cyber-glow"
          style={{
            background: 'rgba(12, 17, 31, 0.9)',
            border: '1px solid rgba(16, 185, 129, 0.4)',
            borderRadius: '20px',
            padding: '32px',
            marginBottom: '32px',
            animation: 'fadeIn 0.3s ease'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: '14px',
                  background: 'rgba(16, 185, 129, 0.15)',
                  border: '1px solid var(--safe-green)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--safe-green)'
                }}
              >
                <ShieldCheck size={30} />
              </div>

              <div>
                <span
                  style={{
                    padding: '3px 10px',
                    borderRadius: '20px',
                    background: 'rgba(16, 185, 129, 0.15)',
                    border: '1px solid var(--safe-green)',
                    color: 'var(--safe-green)',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    fontFamily: 'var(--font-mono)'
                  }}
                >
                  {previewData.risk_level} • Trust Score {previewData.trust_score}/100
                </span>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 800, color: '#f8fafc', margin: '4px 0 0' }}>
                  {previewData.warning_title}
                </h3>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => handleCopy(previewData.target_url)}
                className="btn btn-secondary"
                style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.84rem' }}
              >
                {copied ? <Check size={15} color="var(--safe-green)" /> : <Copy size={15} />}
                <span>{copied ? 'Copied Link' : 'Copy Verified Link'}</span>
              </button>

              <a
                href={previewData.target_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.84rem',
                  textDecoration: 'none'
                }}
              >
                <span>Proceed to Website</span>
                <ExternalLink size={15} />
              </a>
            </div>
          </div>

          {/* Inspected Target Box */}
          <div
            style={{
              padding: '14px 18px',
              borderRadius: '10px',
              background: 'rgba(0, 0, 0, 0.4)',
              border: '1px solid var(--border-subtle)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.88rem',
              color: 'var(--accent-cyan)',
              wordBreak: 'break-all',
              marginBottom: '20px'
            }}
          >
            {previewData.target_url}
          </div>

          {/* Breakdown Chips */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '20px' }}>
            <div style={{ padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Protocol Security</div>
              <div style={{ fontSize: '0.92rem', fontWeight: 700, color: previewData.protocol === 'https' ? 'var(--safe-green)' : 'var(--warning-amber)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                {previewData.protocol === 'https' ? <Lock size={14} /> : <Unlock size={14} />}
                <span>{previewData.protocol.toUpperCase()}</span>
              </div>
            </div>

            <div style={{ padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Domain Authority</div>
              <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#f8fafc', marginTop: '4px', fontFamily: 'var(--font-mono)' }}>
                {previewData.domain}
              </div>
            </div>

            <div style={{ padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Shortener Status</div>
              <div style={{ fontSize: '0.92rem', fontWeight: 700, color: previewData.is_shortener ? 'var(--warning-amber)' : 'var(--safe-green)', marginTop: '4px' }}>
                {previewData.is_shortener ? 'Masked Shortlink' : 'Direct Hostname'}
              </div>
            </div>
          </div>

          {/* Disclaimer */}
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Info size={14} />
            <span>{previewData.disclaimer}</span>
          </div>
        </div>
      )}

      {/* Educational & Architectural Section: How Cross-Platform Protection Works */}
      <div
        className="card-cyber-glow"
        style={{
          background: 'rgba(12, 17, 31, 0.75)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '18px',
          padding: '30px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
          <Layers size={22} color="var(--accent-cyan)" />
          <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: '#f8fafc' }}>
            Architecture: Extending Protection Outside This Web Platform
          </h3>
        </div>

        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6, marginBottom: '20px' }}>
          While this dashboard provides isolated pre-flight link inspection, <strong>protecting users across external websites, third-party apps (such as WhatsApp, Teams, or Slack), and system browsers</strong> requires integrating at the network or browser layer:
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
          <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-cyan)', fontWeight: 700, fontSize: '0.88rem', marginBottom: '6px' }}>
              <Chrome size={18} />
              <span>Browser Extension (Manifest v3)</span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', lineHeight: 1.5, margin: 0 }}>
              Intercepts <code>chrome.webRequest</code> navigation events before the TCP handshake occurs, checking the URL against our rule engine and displaying a blocking overlay on malicious destinations.
            </p>
          </div>

          <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-purple)', fontWeight: 700, fontSize: '0.88rem', marginBottom: '6px' }}>
              <Globe size={18} />
              <span>DNS / VPN Sinkhole Filtering</span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', lineHeight: 1.5, margin: 0 }}>
              Captures OS-level DNS queries from desktop apps (WhatsApp, Outlook desktop, Zoom) and routes queries through a local encrypted resolver to prevent connection to known deceptive hosts.
            </p>
          </div>

          <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--safe-green)', fontWeight: 700, fontSize: '0.88rem', marginBottom: '6px' }}>
              <ShieldCheck size={18} />
              <span>Enterprise Email Gateway</span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', lineHeight: 1.5, margin: 0 }}>
              Rewrites incoming hyperlinks using Safe Links URL wrapping, routing every clicked link through pre-execution inspection proxies before end-user display.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
