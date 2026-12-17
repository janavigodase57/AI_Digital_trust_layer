import React from 'react';
import { 
  ShieldCheck, 
  Target, 
  Lightbulb, 
  Cpu, 
  Layers, 
  CheckCircle2, 
  Compass, 
  Sparkles,
  ExternalLink,
  Code
} from 'lucide-react';

const ROADMAP_ITEMS = [
  { title: 'Real-Time Threat Intelligence', desc: 'Integration with dynamic global honeypots and live blacklists.' },
  { title: 'Live SPF / DKIM / DMARC', desc: 'Asynchronous DNS TXT record lookups directly from backend.' },
  { title: 'Vision-Language Models', desc: 'Multimodal AI embeddings for deep visual contextual classification.' },
  { title: 'Browser Extension', desc: 'Passive protection intercepting clicks in Chrome, Firefox, and Edge.' },
  { title: 'Mobile Companion App', desc: 'Android / iOS share target for checking SMS and chat links.' },
  { title: 'Multilingual Warning Synthesizer', desc: 'Real-time contextual translation of security advisories in 15+ languages.' },
  { title: 'Role-Based Team Auth', desc: 'Enterprise SAML / OAuth2 SSO for SOC security analysts.' },
  { title: 'Feedback Loop ML Retraining', desc: 'Active learning pipeline updating rule weights based on verified analyst reports.' }
];

export default function About() {
  return (
    <div className="page-wrapper">
      <div className="container">
        
        {/* Header */}
        <div style={{ textAlign: 'center', maxWidth: '780px', margin: '0 auto 48px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 12px',
              borderRadius: '20px',
              background: 'rgba(0, 240, 255, 0.08)',
              border: '1px solid rgba(0, 240, 255, 0.25)',
              color: 'var(--accent-cyan)',
              fontSize: '0.75rem',
              fontFamily: 'var(--font-mono)',
              marginBottom: '14px'
            }}
          >
            <Compass size={13} />
            <span>PROJECT SPECIFICATION & ARCHITECTURE</span>
          </div>
          <h1 style={{ fontSize: '2.4rem', color: '#f8fafc', marginBottom: '14px' }}>
            About AI Digital Trust Layer
          </h1>
          <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            An intelligent digital content verification and trust analysis platform designed to shield end-users from cyber deception, credential theft, and social engineering attacks.
          </p>
        </div>

        {/* Problem vs Solution Split */}
        <div className="grid-2" style={{ marginBottom: '48px' }}>
          
          {/* The Problem */}
          <div className="cyber-card" style={{ borderLeft: '4px solid var(--danger-crimson)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Target size={20} color="var(--danger-crimson)" />
              </div>
              <h3 style={{ fontSize: '1.25rem', color: '#f8fafc' }}>The Core Problem</h3>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '14px' }}>
              Modern cyber adversaries exploit human cognitive reflexes rather than technical software bugs. Everyday users are inundated with:
            </p>
            <ul style={{ paddingLeft: '20px', fontSize: '0.85rem', color: '#cbd5e1', lineHeight: 1.8 }}>
              <li>Deceptive lookalike domains with chained subdomains and missing TLS.</li>
              <li>Coercive email extortion claiming urgent account suspensions.</li>
              <li>Fake banking alerts and OTP harvesting prompts in screenshots.</li>
              <li>Shortened links obscuring dangerous final destinations.</li>
            </ul>
          </div>

          {/* The Solution */}
          <div className="cyber-card" style={{ borderLeft: '4px solid var(--accent-cyan)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(0, 240, 255, 0.1)', border: '1px solid var(--accent-cyan)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ShieldCheck size={20} color="var(--accent-cyan)" />
              </div>
              <h3 style={{ fontSize: '1.25rem', color: '#f8fafc' }}>The Digital Trust Solution</h3>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '14px' }}>
              The <strong>AI Digital Trust Layer</strong> serves as an intelligent pre-interaction checkpoint before a user clicks, downloads, or replies:
            </p>
            <ul style={{ paddingLeft: '20px', fontSize: '0.85rem', color: '#cbd5e1', lineHeight: 1.8 }}>
              <li>Multimodal inspection covering URLs, emails, and screenshots.</li>
              <li>Deterministic, transparent scoring with mathematical point contribution.</li>
              <li>Context-aware guidance preventing credential and OTP disclosures.</li>
              <li>Auditable history log for continuous digital risk monitoring.</li>
            </ul>
          </div>

        </div>

        {/* Technical Honesty & Academic Rigor Card */}
        <div
          className="cyber-card"
          style={{
            marginBottom: '48px',
            background: 'linear-gradient(135deg, rgba(12, 17, 30, 0.9) 0%, rgba(20, 16, 36, 0.8) 100%)',
            border: '1px solid var(--accent-purple)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
            <Cpu size={20} color="var(--accent-purple)" />
            <h3 style={{ fontSize: '1.15rem', color: '#f8fafc' }}>
              AI-Assisted Architecture: Academic & Technical Transparency
            </h3>
          </div>
          <p style={{ fontSize: '0.9rem', color: '#cbd5e1', lineHeight: 1.6 }}>
            In strict alignment with academic ethics and cybersecurity standards, this platform does not falsely misrepresent simple regex matching as deep black-box neural networks. Instead, it employs <strong>AI-Assisted Trust Analysis</strong> powered by a modular deterministic rule engine.
          </p>
          <div
            style={{
              marginTop: '14px',
              padding: '12px 16px',
              borderRadius: '8px',
              background: 'rgba(7, 10, 18, 0.7)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              fontSize: '0.82rem',
              color: 'var(--accent-cyan)',
              fontFamily: 'var(--font-mono)'
            }}
          >
            "The current production prototype utilizes explainable security rules with standardized scoring weights (+20, +15, etc.) and is engineered with clean service interfaces so that heavy machine learning classification models (e.g. XGBoost, RoBERTa, or multimodal Vision LLMs) can be plugged in seamlessly."
          </div>
        </div>

        {/* System Objectives */}
        <div style={{ marginBottom: '48px' }}>
          <h2 style={{ fontSize: '1.6rem', color: '#f8fafc', marginBottom: '20px', textAlign: 'center' }}>
            Key Platform Objectives
          </h2>
          <div className="grid-3">
            <div className="cyber-card">
              <CheckCircle2 size={20} color="var(--accent-cyan)" style={{ marginBottom: '10px' }} />
              <h4 style={{ fontSize: '1rem', color: '#f8fafc', marginBottom: '6px' }}>Detect Suspicious Indicators</h4>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Identify 15+ attack traits including typosquatting, masked destinations, unencrypted transports, and deceptive headers.
              </p>
            </div>

            <div className="cyber-card">
              <CheckCircle2 size={20} color="var(--accent-purple)" style={{ marginBottom: '10px' }} />
              <h4 style={{ fontSize: '1rem', color: '#f8fafc', marginBottom: '6px' }}>Provide Explainable Risk</h4>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Eliminate opaque verdicts by presenting exact evidence factor cards with itemized risk contribution points.
              </p>
            </div>

            <div className="cyber-card">
              <CheckCircle2 size={20} color="var(--safe-green)" style={{ marginBottom: '10px' }} />
              <h4 style={{ fontSize: '1rem', color: '#f8fafc', marginBottom: '6px' }}>Cultivate Digital Awareness</h4>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Empower users with defensive habits, actionable recommendations, and educational threat profiles.
              </p>
            </div>
          </div>
        </div>

        {/* Future Enhancements Roadmap Grid */}
        <div>
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              FORWARD ROADMAP
            </span>
            <h2 style={{ fontSize: '1.6rem', color: '#f8fafc', marginTop: '4px' }}>
              Planned Future Enhancements
            </h2>
          </div>

          <div className="grid-4">
            {ROADMAP_ITEMS.map((item, idx) => (
              <div key={idx} className="cyber-card" style={{ padding: '18px' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)', marginBottom: '6px' }}>
                  PHASE {idx + 1}
                </div>
                <div style={{ fontSize: '0.92rem', fontWeight: 600, color: '#f8fafc', marginBottom: '6px' }}>
                  {item.title}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  {item.desc}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
