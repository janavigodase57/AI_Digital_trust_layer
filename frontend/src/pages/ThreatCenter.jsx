import React, { useState } from 'react';
import { 
  ShieldAlert, 
  AlertTriangle, 
  Lock, 
  Key, 
  CreditCard, 
  Users, 
  Link2, 
  Mail, 
  ExternalLink,
  ChevronRight,
  Info,
  Activity,
  History as HistoryIcon,
  ArrowRight,
  ShieldCheck,
  Zap,
  Image as ImageIcon
} from 'lucide-react';

const THREAT_DATABASE = [
  {
    id: 'phishing',
    title: 'Brand Impersonation & Phishing',
    category: 'Deceptive Vectors',
    severity: 'Critical',
    icon: ShieldAlert,
    color: 'var(--danger-crimson)',
    description: 'Attackers create identical replicas of legitimate login portals (e.g. banking, Microsoft 365, PayPal) to harvest credentials.',
    warningSigns: [
      'Subtle spelling variations in domain (e.g. paypa1-update.com vs paypal.com)',
      'Urgent warnings about account suspension or unauthorized charges',
      'Unusual sender email headers mismatching the brand name'
    ],
    safetyTip: 'Never click direct links in unexpected emails. Always enter the authentic address manually in your browser.',
    example: 'http://microsoft-verify-account.security-update.xyz/login'
  },
  {
    id: 'urls',
    title: 'Suspicious & Masked URLs',
    category: 'Network Transport',
    severity: 'High',
    icon: Link2,
    color: 'var(--accent-cyan)',
    description: 'Malicious links utilizing URL shorteners, direct IP addresses, nested subdomains, or unencrypted HTTP connections.',
    warningSigns: [
      'Masked shortlinks (bit.ly, tinyurl) hiding the final destination',
      'Numeric IP addresses as hostnames (e.g., http://192.168.1.10/login)',
      'Chained subdomains exceeding 3 levels (e.g., login.chase.com.security.xyz)'
    ],
    safetyTip: 'Inspect the destination URL before interacting. Check for valid TLS certificates and recognized registered domain names.',
    example: 'http://185.220.101.5/banking/auth?redirect=verify'
  },
  {
    id: 'emails',
    title: 'Deceptive & Disposable Emails',
    category: 'Email Security',
    severity: 'High',
    icon: Mail,
    color: 'var(--accent-purple)',
    description: 'Fraudulent emails originating from throwaway mail domains or free webmail providers claiming official corporate roles.',
    warningSigns: [
      'Customer support claiming to be a bank using an @gmail.com or @mailinator.com address',
      'Generic greetings like "Dear Customer" instead of your registered name',
      'Artificial countdown timers or threats of permanent deletion within 24 hours'
    ],
    safetyTip: 'Examine the raw sender address rather than the display name. Legitimate corporate security teams never email from public webmail.',
    example: 'From: "Apple Security Team" <security-support991@tempmail.com>'
  },
  {
    id: 'credentials',
    title: 'Credential Harvesting & Keyloggers',
    category: 'Identity Threats',
    severity: 'Critical',
    icon: Key,
    color: 'var(--danger-crimson)',
    description: 'Automated fake login forms and injected malicious scripts designed to intercept account passwords and cryptographic private keys.',
    warningSigns: [
      'Requests to "re-verify" or re-enter existing passwords without initiating a password reset',
      'Forms asking for email password, backup PIN, and mother\'s maiden name simultaneously',
      'Pages with missing padlock icons or mixed-content SSL errors'
    ],
    safetyTip: 'Utilize password managers that auto-fill ONLY on authentic, verified domain matches. Never enter credentials on unknown portals.',
    example: 'Enter current password to verify cloud storage subscription'
  },
  {
    id: 'otp',
    title: 'OTP & MFA Interception Scams',
    category: 'Authentication Fraud',
    severity: 'Critical',
    icon: Lock,
    color: 'var(--warning-amber)',
    description: 'Scammers trick victims into sharing One-Time Passwords (OTPs) or two-factor authentication codes to bypass security controls.',
    warningSigns: [
      'Caller or message asking: "Please read out the 6-digit code we just sent you"',
      'Prompts asking for OTP to "cancel an unauthorized transaction"',
      'Urgent SMS alerts claiming code entry is required to prevent immediate freeze'
    ],
    safetyTip: 'Remember: Real customer support representatives will NEVER ask you to disclose or read your OTP code over call, email, or chat.',
    example: 'Bank Alert: 6-digit OTP generated. Share this with agent to cancel transfer.'
  },
  {
    id: 'payment',
    title: 'Payment & Advance-Fee Fraud',
    category: 'Financial Threats',
    severity: 'High',
    icon: CreditCard,
    color: 'var(--accent-cyan)',
    description: 'Scams soliciting irreversible payment methods such as cryptocurrency transfers, wire transfers, or prepaid gift cards.',
    warningSigns: [
      'Demands for payment exclusively via Bitcoin, gift cards, or wire transfer',
      'Promises of huge returns or lottery winnings following a small "processing fee"',
      'Fake invoices for services or subscriptions you never purchased'
    ],
    safetyTip: 'Never send money or crypto to claim a prize. Confirm unknown charges directly through your credit card issuer\'s official mobile app.',
    example: 'You won $10,000! Transfer $50 processing fee via cryptocurrency wallet to claim.'
  },
  {
    id: 'social',
    title: 'Social Engineering & Pretexting',
    category: 'Human Vulnerability',
    severity: 'Medium',
    icon: Users,
    color: 'var(--accent-purple)',
    description: 'Manipulative techniques exploiting human psychological biases: fear, urgency, curiosity, or desire to help authority figures.',
    warningSigns: [
      'High-pressure requests from purported "executives" or "IT administrators"',
      'Plea for secrecy: "Keep this strictly confidential between us"',
      'Unusual requests to alter standard invoice payment bank account numbers'
    ],
    safetyTip: 'Always verify unusual or urgent executive requests out-of-band via an established secondary communication channel.',
    example: 'Urgent email from CEO: "I am in a meeting, purchase 5 Apple gift cards immediately."'
  }
];

export default function ThreatCenter({ onNavigate, onShowToast }) {
  const [selectedThreat, setSelectedThreat] = useState(THREAT_DATABASE[0]);

  return (
    <div className="page-wrapper">
      <div className="container">
        
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                CYBER DEFENSE KNOWLEDGE REPOSITORY
              </span>
            </div>
            <h1 style={{ fontSize: '2.2rem', color: '#f8fafc' }}>
              Threat Intelligence Center
            </h1>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Comprehensive knowledge base detailing real-world digital deception vectors, psychological attack tactics, and preventive defenses.
            </p>
          </div>

          {/* Quick Cross-Navigation Links */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            {onNavigate && (
              <>
                <button
                  onClick={() => onNavigate('dashboard')}
                  className="cyber-btn-secondary"
                  style={{ padding: '8px 16px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <Activity size={15} color="var(--accent-cyan)" />
                  <span>Dashboard Telemetry</span>
                </button>

                <button
                  onClick={() => onNavigate('history')}
                  className="cyber-btn-secondary"
                  style={{ padding: '8px 16px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <HistoryIcon size={15} color="var(--accent-purple)" />
                  <span>Verification History</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Layout: Left Sidebar selector + Right Detail Card */}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 1fr) 2fr', gap: '24px' }}>
          
          {/* Threat List Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {THREAT_DATABASE.map((item) => {
              const isSelected = selectedThreat.id === item.id;
              const Icon = item.icon;

              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedThreat(item)}
                  style={{
                    background: isSelected ? 'rgba(0, 240, 255, 0.1)' : 'rgba(12, 16, 28, 0.7)',
                    border: `1px solid ${isSelected ? 'var(--accent-cyan)' : 'var(--border-subtle)'}`,
                    borderRadius: '12px',
                    padding: '16px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'all 0.2s ease',
                    boxShadow: isSelected ? '0 0 20px var(--accent-cyan-glow)' : 'none'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '8px',
                        background: 'rgba(255, 255, 255, 0.04)',
                        border: `1px solid ${item.color}40`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <Icon size={18} color={item.color} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#f8fafc', fontFamily: 'var(--font-sans)' }}>
                        {item.title}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                        {item.category}
                      </div>
                    </div>
                  </div>

                  <span
                    style={{
                      fontSize: '0.68rem',
                      fontFamily: 'var(--font-mono)',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: '4px',
                      color: item.severity === 'Critical' ? 'var(--danger-crimson)' : 'var(--warning-amber)',
                      background: item.severity === 'Critical' ? 'rgba(239, 68, 68, 0.12)' : 'rgba(245, 158, 11, 0.12)',
                      border: `1px solid ${item.severity === 'Critical' ? 'rgba(239, 68, 68, 0.3)' : 'rgba(245, 158, 11, 0.3)'}`
                    }}
                  >
                    {item.severity}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Threat Detailed Card */}
          <div className="cyber-card" style={{ padding: '32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: selectedThreat.color, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  THREAT PROFILE • {selectedThreat.category}
                </span>
                <h2 style={{ fontSize: '1.6rem', color: '#f8fafc', marginTop: '4px' }}>
                  {selectedThreat.title}
                </h2>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 14px',
                  borderRadius: '20px',
                  background: selectedThreat.severity === 'Critical' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                  border: `1px solid ${selectedThreat.color}`,
                  color: selectedThreat.color,
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.8rem',
                  fontWeight: 700
                }}
              >
                <span>SEVERITY: {selectedThreat.severity.toUpperCase()}</span>
              </div>
            </div>

            {/* Description */}
            <p style={{ fontSize: '1rem', color: '#cbd5e1', lineHeight: 1.6, marginBottom: '24px' }}>
              {selectedThreat.description}
            </p>

            {/* Warning Signs */}
            <div style={{ marginBottom: '24px' }}>
              <h4 style={{ fontSize: '0.9rem', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', marginBottom: '12px' }}>
                Key Warning Indicators
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {selectedThreat.warningSigns.map((sign, idx) => (
                  <div
                    key={idx}
                    style={{
                      background: 'rgba(7, 10, 18, 0.65)',
                      border: '1px solid rgba(255, 255, 255, 0.06)',
                      borderRadius: '8px',
                      padding: '10px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      fontSize: '0.88rem',
                      color: 'var(--text-secondary)'
                    }}
                  >
                    <AlertTriangle size={15} color="var(--warning-amber)" style={{ flexShrink: 0 }} />
                    <span>{sign}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Real World Attack Example */}
            <div style={{ marginBottom: '24px' }}>
              <h4 style={{ fontSize: '0.9rem', color: 'var(--accent-purple)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', marginBottom: '10px' }}>
                Real-World Simulation Signature
              </h4>
              <div
                style={{
                  background: 'rgba(5, 8, 14, 0.85)',
                  border: '1px solid rgba(168, 85, 247, 0.25)',
                  borderRadius: '8px',
                  padding: '12px 16px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.85rem',
                  color: 'var(--accent-cyan)',
                  wordBreak: 'break-all'
                }}
              >
                {selectedThreat.example}
              </div>
            </div>

            {/* Safety Defense Tip */}
            <div
              style={{
                background: 'rgba(16, 185, 129, 0.08)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                borderRadius: '10px',
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
                marginBottom: '20px'
              }}
            >
              <ShieldAlert size={20} color="var(--safe-green)" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--safe-green)', fontFamily: 'var(--font-mono)', marginBottom: '4px' }}>
                  DEFENSIVE MITIGATION RULE
                </div>
                <div style={{ fontSize: '0.9rem', color: '#f8fafc', lineHeight: 1.5 }}>
                  {selectedThreat.safetyTip}
                </div>
              </div>
            </div>

            {/* Verification Engine Trigger */}
            {onNavigate && (
              <div
                style={{
                  background: 'rgba(7, 10, 18, 0.75)',
                  border: '1px solid rgba(0, 240, 255, 0.2)',
                  borderRadius: '10px',
                  padding: '16px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '12px'
                }}
              >
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f8fafc', fontFamily: 'var(--font-sans)' }}>
                    Test Artifact Against This Threat Vector
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Submit an untrusted link, header, or image into the inspection engine.
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  {selectedThreat.id === 'urls' ? (
                    <button
                      onClick={() => onNavigate('verify-url')}
                      className="cyber-btn-primary"
                      style={{ padding: '8px 16px', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <Link2 size={14} />
                      <span>Inspect URL Now</span>
                    </button>
                  ) : selectedThreat.id === 'emails' ? (
                    <button
                      onClick={() => onNavigate('verify-email')}
                      className="cyber-btn-primary"
                      style={{ padding: '8px 16px', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <Mail size={14} />
                      <span>Scan Email Now</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => onNavigate('verify-url')}
                      className="cyber-btn-primary"
                      style={{ padding: '8px 16px', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <Zap size={14} />
                      <span>Launch Verifier</span>
                    </button>
                  )}
                </div>
              </div>
            )}

          </div>

        </div>

        {/* Cyber Defense Platform Integration Banner */}
        <div 
          className="cyber-card" 
          style={{ 
            marginTop: '36px', 
            padding: '24px 28px',
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between', 
            flexWrap: 'wrap', 
            gap: '20px',
            background: 'linear-gradient(135deg, rgba(12, 17, 30, 0.95) 0%, rgba(18, 25, 45, 0.85) 100%)',
            border: '1px solid rgba(168, 85, 247, 0.25)'
          }}
        >
          <div style={{ maxWidth: '640px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <ShieldCheck size={18} color="var(--accent-purple)" />
              <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-purple)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                ARCHITECTURE & INCIDENT WORKFLOW
              </span>
            </div>
            <h3 style={{ fontSize: '1.2rem', color: '#f8fafc', marginBottom: '6px' }}>
              Threat Intelligence Correlation
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              The Threat Intelligence Center maintains tactical vector knowledge. Active metrics, threat mitigations, and mathematical risk charts are continuously tracked on the <strong>Command Center Dashboard</strong>, and historical scans are securely recorded in the <strong>Verification History</strong> audit log.
            </p>
          </div>

          {onNavigate && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <button
                onClick={() => onNavigate('dashboard')}
                className="cyber-btn-secondary"
                style={{ padding: '10px 18px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <Activity size={15} color="var(--accent-cyan)" />
                <span>Go To Dashboard</span>
              </button>

              <button
                onClick={() => onNavigate('history')}
                className="cyber-btn-secondary"
                style={{ padding: '10px 18px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <HistoryIcon size={15} color="var(--accent-purple)" />
                <span>View Full History</span>
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
