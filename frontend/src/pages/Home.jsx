import React, { useState } from 'react';
import { 
  ShieldCheck, 
  ArrowRight, 
  Sparkles, 
  Lock, 
  Eye, 
  CheckCircle2, 
  Link2, 
  Mail, 
  Image as ImageIcon,
  Zap,
  TrendingUp,
  Cpu
} from 'lucide-react';
import LoadingScanner from '../components/LoadingScanner';
import TrustScore from '../components/TrustScore';
import RiskCard from '../components/RiskCard';
import SecurityIndicator from '../components/SecurityIndicator';
import { analyzeURL, analyzeEmail, analyzeScreenshot } from '../services/api';

export default function Home({ onNavigate, onShowToast }) {
  // Quick verification panel state
  const [activeTab, setActiveTab] = useState('url'); // 'url', 'email', 'screenshot'
  const [urlInput, setUrlInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [screenshotFile, setScreenshotFile] = useState(null);
  const [screenshotPreview, setScreenshotPreview] = useState(null);
  
  const [scanning, setScanning] = useState(false);
  const [quickResult, setQuickResult] = useState(null);
  const [pendingResult, setPendingResult] = useState(null);

  const handleQuickAnalyze = async (e) => {
    e.preventDefault();
    setScanning(true);
    setQuickResult(null);

    try {
      let res;
      if (activeTab === 'url') {
        if (!urlInput.trim()) {
          onShowToast({ type: 'warning', title: 'Input Required', message: 'Please enter a URL to inspect.' });
          setScanning(false);
          return;
        }
        res = await analyzeURL(urlInput);
      } else if (activeTab === 'email') {
        if (!emailInput.trim()) {
          onShowToast({ type: 'warning', title: 'Input Required', message: 'Please enter a sender email address.' });
          setScanning(false);
          return;
        }
        res = await analyzeEmail(emailInput);
      } else {
        if (!screenshotFile) {
          onShowToast({ type: 'warning', title: 'Image Required', message: 'Please upload an image screenshot.' });
          setScanning(false);
          return;
        }
        res = await analyzeScreenshot(screenshotFile);
      }
      setPendingResult(res);
    } catch (err) {
      setScanning(false);
      onShowToast({ type: 'danger', title: 'Analysis Error', message: err.message || 'Verification failed.' });
    }
  };

  const handleScanAnimationComplete = () => {
    setScanning(false);
    if (pendingResult) {
      setQuickResult(pendingResult);
      onShowToast({
        type: pendingResult.risk_level === 'High Risk' ? 'danger' : pendingResult.risk_level === 'Medium Risk' ? 'warning' : 'success',
        title: 'Verification Complete',
        message: `Assessed as ${pendingResult.risk_level} (${pendingResult.result})`
      });
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setScreenshotFile(file);
      setScreenshotPreview(URL.createObjectURL(file));
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        
        {/* HERO SECTION */}
        <section
          className="hero-flex"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '48px',
            paddingTop: '30px',
            paddingBottom: '70px'
          }}
        >
          {/* Left Text & CTA */}
          <div style={{ flex: 1, maxWidth: '620px' }}>
            
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 14px',
                borderRadius: '30px',
                background: 'rgba(0, 240, 255, 0.08)',
                border: '1px solid rgba(0, 240, 255, 0.25)',
                color: 'var(--accent-cyan)',
                fontSize: '0.8rem',
                fontFamily: 'var(--font-mono)',
                fontWeight: 600,
                marginBottom: '20px',
                letterSpacing: '0.04em'
              }}
            >
              <Sparkles size={14} />
              <span>NEXT-GENERATION DIGITAL TRUST LAYER</span>
            </div>

            <h1
              style={{
                fontSize: 'clamp(2.5rem, 5vw, 4rem)',
                lineHeight: 1.1,
                fontWeight: 800,
                color: '#f8fafc',
                marginBottom: '16px'
              }}
            >
              Trust Before <br />
              <span className="glow-text-cyan">You Click.</span>
            </h1>

            <h2
              style={{
                fontSize: '1.25rem',
                fontWeight: 600,
                color: 'var(--accent-purple)',
                marginBottom: '16px',
                letterSpacing: '0.02em'
              }}
            >
              AI-Powered Digital Trust Layer
            </h2>

            <p
              style={{
                fontSize: '1.05rem',
                color: 'var(--text-secondary)',
                lineHeight: 1.6,
                marginBottom: '32px'
              }}
            >
              Analyze URLs, emails, and screenshots for suspicious indicators before you click, reply, download, or share. Transparent, explainable risk scoring built for zero-trust environments.
            </p>

            <div className="hero-buttons" style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
              <button
                onClick={() => onNavigate('verify-url')}
                className="cyber-btn-primary"
              >
                <span>Start Verification</span>
                <ArrowRight size={16} />
              </button>

              <button
                onClick={() => onNavigate('dashboard')}
                className="cyber-btn-secondary"
              >
                <span>Explore Dashboard</span>
              </button>
            </div>

            {/* Trust Indicators Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '24px',
                marginTop: '40px',
                paddingTop: '24px',
                borderTop: '1px solid rgba(255, 255, 255, 0.08)'
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-cyan)', fontSize: '0.85rem', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                  <Zap size={14} />
                  <span>REAL-TIME ANALYSIS</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Deterministic Rule Engine</div>
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-purple)', fontSize: '0.85rem', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                  <Eye size={14} />
                  <span>EXPLAINABLE RESULTS</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Transparent Point Scoring</div>
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--safe-green)', fontSize: '0.85rem', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                  <Lock size={14} />
                  <span>SECURITY AWARENESS</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Actionable Guidance</div>
              </div>
            </div>

          </div>

          {/* Right Futuristic Animated Shield Visualization */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              minHeight: '380px'
            }}
          >
            {/* Outer Orbit Ring */}
            <div
              style={{
                position: 'absolute',
                width: '340px',
                height: '340px',
                borderRadius: '50%',
                border: '1px dashed rgba(0, 240, 255, 0.25)',
                animation: 'orbit-cw 20s linear infinite'
              }}
            >
              {/* Orbiting URL Signal */}
              <div
                style={{
                  position: 'absolute',
                  top: '-16px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: 'rgba(12, 17, 30, 0.95)',
                  border: '1px solid var(--accent-cyan)',
                  padding: '5px 12px',
                  borderRadius: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.75rem',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--accent-cyan)',
                  boxShadow: '0 0 15px var(--accent-cyan-glow)'
                }}
              >
                <Link2 size={13} />
                <span>URL</span>
              </div>

              {/* Orbiting EMAIL Signal */}
              <div
                style={{
                  position: 'absolute',
                  bottom: '20px',
                  left: '10px',
                  background: 'rgba(12, 17, 30, 0.95)',
                  border: '1px solid var(--accent-purple)',
                  padding: '5px 12px',
                  borderRadius: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.75rem',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--accent-purple)',
                  boxShadow: '0 0 15px var(--accent-purple-glow)'
                }}
              >
                <Mail size={13} />
                <span>EMAIL</span>
              </div>

              {/* Orbiting SCREENSHOT Signal */}
              <div
                style={{
                  position: 'absolute',
                  bottom: '20px',
                  right: '10px',
                  background: 'rgba(12, 17, 30, 0.95)',
                  border: '1px solid #38bdf8',
                  padding: '5px 12px',
                  borderRadius: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.75rem',
                  fontFamily: 'var(--font-mono)',
                  color: '#38bdf8',
                  boxShadow: '0 0 15px rgba(56,189,248,0.3)'
                }}
              >
                <ImageIcon size={13} />
                <span>SCREENSHOT</span>
              </div>
            </div>

            {/* Inner Reverse Ring */}
            <div
              style={{
                position: 'absolute',
                width: '240px',
                height: '240px',
                borderRadius: '50%',
                border: '1px solid rgba(168, 85, 247, 0.25)',
                animation: 'orbit-ccw 14s linear infinite'
              }}
            />

            {/* Central Animated Shield */}
            <div
              className="animate-pulse-glow"
              style={{
                width: '140px',
                height: '140px',
                borderRadius: '28px',
                background: 'linear-gradient(135deg, rgba(0, 240, 255, 0.12) 0%, rgba(168, 85, 247, 0.2) 100%)',
                backdropFilter: 'blur(20px)',
                border: '1px solid var(--accent-cyan)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 40px var(--accent-cyan-glow)',
                zIndex: 2
              }}
            >
              <ShieldCheck size={58} color="var(--accent-cyan)" />
              <span style={{ fontSize: '0.68rem', fontFamily: 'var(--font-mono)', color: '#f8fafc', marginTop: '6px', letterSpacing: '0.08em' }}>
                TRUST CORE
              </span>
            </div>
          </div>
        </section>

        {/* QUICK TRUST CHECK PANEL */}
        <section style={{ marginBottom: '70px' }}>
          <div className="cyber-card" style={{ maxWidth: '880px', margin: '0 auto', padding: '32px' }}>
            
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  RAPID ASSESSMENT GATEWAY
                </span>
                <h3 style={{ fontSize: '1.4rem', color: '#f8fafc', marginTop: '4px' }}>
                  Quick Trust Check
                </h3>
              </div>

              {/* Tab Switcher */}
              <div
                style={{
                  display: 'flex',
                  background: 'rgba(7, 10, 18, 0.8)',
                  padding: '4px',
                  borderRadius: '10px',
                  border: '1px solid rgba(255, 255, 255, 0.08)'
                }}
              >
                <button
                  onClick={() => { setActiveTab('url'); setQuickResult(null); }}
                  style={tabBtnStyle(activeTab === 'url')}
                >
                  <Link2 size={14} />
                  <span>URL</span>
                </button>
                <button
                  onClick={() => { setActiveTab('email'); setQuickResult(null); }}
                  style={tabBtnStyle(activeTab === 'email')}
                >
                  <Mail size={14} />
                  <span>EMAIL</span>
                </button>
                <button
                  onClick={() => { setActiveTab('screenshot'); setQuickResult(null); }}
                  style={tabBtnStyle(activeTab === 'screenshot')}
                >
                  <ImageIcon size={14} />
                  <span>SCREENSHOT</span>
                </button>
              </div>
            </div>

            {/* Tab Forms */}
            {!scanning && !quickResult && (
              <form onSubmit={handleQuickAnalyze}>
                {activeTab === 'url' && (
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    <input
                      type="text"
                      className="cyber-input"
                      placeholder="e.g. https://paypal-security-update.xyz/login or bit.ly/promo"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      style={{ flex: 1, minWidth: '260px' }}
                    />
                    <button type="submit" className="cyber-btn-primary">
                      <span>Analyze URL</span>
                    </button>
                  </div>
                )}

                {activeTab === 'email' && (
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    <input
                      type="email"
                      className="cyber-input"
                      placeholder="e.g. alert-support9821@mailinator.com"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      style={{ flex: 1, minWidth: '260px' }}
                    />
                    <button type="submit" className="cyber-btn-primary">
                      <span>Verify Email</span>
                    </button>
                  </div>
                )}

                {activeTab === 'screenshot' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div
                      style={{
                        border: '2px dashed rgba(0, 240, 255, 0.3)',
                        borderRadius: '12px',
                        padding: '24px',
                        textAlign: 'center',
                        background: 'rgba(7, 10, 18, 0.4)',
                        cursor: 'pointer'
                      }}
                      onClick={() => document.getElementById('quick-screenshot-input').click()}
                    >
                      <input
                        id="quick-screenshot-input"
                        type="file"
                        accept="image/png,image/jpeg,image/jpg,image/webp"
                        style={{ display: 'none' }}
                        onChange={handleImageChange}
                      />
                      <ImageIcon size={28} color="var(--accent-cyan)" style={{ margin: '0 auto 8px' }} />
                      <div style={{ fontSize: '0.9rem', color: '#f8fafc', fontWeight: 600 }}>
                        {screenshotFile ? screenshotFile.name : 'Click to Upload or Drag Screenshot'}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        PNG, JPG, JPEG, WEBP (Max 10MB)
                      </div>
                    </div>

                    {screenshotFile && (
                      <button type="submit" className="cyber-btn-primary" style={{ alignSelf: 'flex-start' }}>
                        <span>Analyze Screenshot</span>
                      </button>
                    )}
                  </div>
                )}
              </form>
            )}

            {/* Scanning State */}
            {scanning && (
              <LoadingScanner onComplete={handleScanAnimationComplete} duration={1600} />
            )}

            {/* Quick Result Preview */}
            {quickResult && (
              <div style={{ animation: 'fadeInUp 0.3s ease' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <TrustScore score={quickResult.trust_score} riskLevel={quickResult.risk_level} size={130} />
                    <div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                        PRIMARY VERDICT
                      </div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#f8fafc', fontFamily: 'var(--font-display)' }}>
                        {quickResult.result}
                      </div>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px', maxWidth: '420px' }}>
                        {quickResult.recommendation}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <button
                      onClick={() => onNavigate(`verify-${quickResult.type}`)}
                      className="cyber-btn-primary"
                    >
                      <span>Full Deep Audit</span>
                      <ArrowRight size={14} />
                    </button>
                    <button
                      onClick={() => setQuickResult(null)}
                      className="cyber-btn-secondary"
                    >
                      <span>Check Another</span>
                    </button>
                  </div>
                </div>

                {/* Evidence snippet */}
                {quickResult.evidence && quickResult.evidence.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {quickResult.evidence.slice(0, 2).map((ev, i) => (
                      <RiskCard
                        key={i}
                        factor={ev.factor}
                        impact={ev.impact}
                        scoreContribution={ev.score_contribution}
                        explanation={ev.explanation}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>
        </section>

        {/* THREE CORE PILLARS FEATURE CARDS */}
        <section style={{ marginBottom: '70px' }}>
          <div style={{ textAlign: 'center', marginBottom: '36px' }}>
            <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-purple)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              MULTI-VECTOR VERIFICATION
            </span>
            <h2 style={{ fontSize: '2rem', color: '#f8fafc', marginTop: '4px' }}>
              Comprehensive Surface Coverage
            </h2>
          </div>

          <div className="grid-3">
            {/* Card 1 */}
            <div 
              className="cyber-card" 
              onClick={() => onNavigate('verify-url')}
              style={{ cursor: 'pointer' }}
            >
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(0, 240, 255, 0.1)', border: '1px solid var(--accent-cyan)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                <Link2 size={24} color="var(--accent-cyan)" />
              </div>
              <h3 style={{ fontSize: '1.2rem', color: '#f8fafc', marginBottom: '8px' }}>URL Trust Analyzer</h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '16px' }}>
                15-point inspection covering syntax, HTTPS encryption, shorteners, IP hosts, subdomain chaining, and phishing typo-squatting.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-cyan)', fontSize: '0.85rem', fontWeight: 600 }}>
                <span>Launch URL Verifier</span>
                <ArrowRight size={14} />
              </div>
            </div>

            {/* Card 2 */}
            <div 
              className="cyber-card cyber-card-purple" 
              onClick={() => onNavigate('verify-email')}
              style={{ cursor: 'pointer' }}
            >
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(168, 85, 247, 0.1)', border: '1px solid var(--accent-purple)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                <Mail size={24} color="var(--accent-purple)" />
              </div>
              <h3 style={{ fontSize: '1.2rem', color: '#f8fafc', marginBottom: '8px' }}>Email Phishing Scanner</h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '16px' }}>
                Scrutinizes sender domains, disposable mail hosts, coercive urgency, OTP harvesting, and institutional impersonation.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-purple)', fontSize: '0.85rem', fontWeight: 600 }}>
                <span>Launch Email Verifier</span>
                <ArrowRight size={14} />
              </div>
            </div>

            {/* Card 3 */}
            <div 
              className="cyber-card" 
              onClick={() => onNavigate('verify-screenshot')}
              style={{ cursor: 'pointer' }}
            >
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(56, 189, 248, 0.1)', border: '1px solid #38bdf8', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                <ImageIcon size={24} color="#38bdf8" />
              </div>
              <h3 style={{ fontSize: '1.2rem', color: '#f8fafc', marginBottom: '8px' }}>Visual Threat Analyzer</h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '16px' }}>
                OCR-ready image analysis extracting embedded phishing links, fake security popups, account freeze banners, and OTP prompts.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#38bdf8', fontSize: '0.85rem', fontWeight: 600 }}>
                <span>Launch Visual Analyzer</span>
                <ArrowRight size={14} />
              </div>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}

const tabBtnStyle = (isActive) => ({
  background: isActive ? 'var(--accent-cyan)' : 'transparent',
  color: isActive ? '#06080e' : 'var(--text-secondary)',
  border: 'none',
  padding: '8px 16px',
  borderRadius: '8px',
  fontFamily: 'var(--font-mono)',
  fontSize: '0.8rem',
  fontWeight: 700,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  transition: 'all 0.15s ease'
});
