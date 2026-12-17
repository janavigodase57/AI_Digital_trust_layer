import React, { useState } from 'react';
import { 
  Mail, 
  Search, 
  ShieldCheck, 
  AlertTriangle, 
  UserCheck, 
  Globe, 
  Lock, 
  HelpCircle,
  FileText,
  Download
} from 'lucide-react';
import { analyzeEmail, downloadPdfReportFromAnalysis } from '../services/api';
import TrustScore from '../components/TrustScore';
import RiskCard from '../components/RiskCard';
import SecurityIndicator from '../components/SecurityIndicator';
import AnalysisTimeline from '../components/AnalysisTimeline';
import LoadingScanner from '../components/LoadingScanner';

export default function EmailVerification({ onShowToast, onTriggerThreatAlert }) {
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [pendingResult, setPendingResult] = useState(null);

  const sampleEmails = [
    {
      label: 'Urgent Phishing Scam',
      sender: 'security-service8492@mailinator.com',
      subject: 'CRITICAL ALERT: Your Bank Account Has Been Suspended',
      body: 'Immediate action required within 24 hours. Unauthorized activity detected. Enter your password and verify your OTP one-time password code immediately.'
    },
    {
      label: 'Prize / Lottery Bait',
      sender: 'rewards-dept@yahoo.com',
      subject: 'Congratulations! You have won $50,000 lottery claim',
      body: 'Claim your prize today. Confirm your PIN and send password to verify your account eligibility.'
    },
    {
      label: 'Legitimate Notice',
      sender: 'noreply@github.com',
      subject: 'Your security alert digest for repositories',
      body: 'Review the latest dependency vulnerabilities in your repository dashboard. No credential changes needed.'
    }
  ];

  const handleApplyPreset = (preset) => {
    setSenderEmail(preset.sender);
    setSubject(preset.subject);
    setBody(preset.body);
  };

  const handleAnalyze = async (e) => {
    if (e) e.preventDefault();
    if (!senderEmail.trim()) {
      onShowToast({ type: 'warning', title: 'Sender Required', message: 'Please enter a sender email address.' });
      return;
    }

    setLoading(true);
    setAnalysisResult(null);

    try {
      const res = await analyzeEmail(senderEmail, subject, body);
      setPendingResult(res);
    } catch (err) {
      setLoading(false);
      onShowToast({ type: 'danger', title: 'Analysis Error', message: err.message || 'Email verification failed.' });
    }
  };

  const handleScanComplete = () => {
    setLoading(false);
    if (pendingResult) {
      setAnalysisResult(pendingResult);
      onShowToast({
        type: pendingResult.risk_level === 'High Risk' ? 'danger' : pendingResult.risk_level === 'Medium Risk' ? 'warning' : 'success',
        title: 'Email Analysis Completed',
        message: `Assessed as ${pendingResult.risk_level} (${pendingResult.result})`
      });

      if (pendingResult.risk_score >= 40 && onTriggerThreatAlert) {
        onTriggerThreatAlert({
          type: 'Email Verification',
          inputValue: pendingResult.input_value,
          riskScore: pendingResult.risk_score,
          riskLevel: pendingResult.risk_level,
          reasons: pendingResult.evidence,
          recommendation: pendingResult.recommendation
        });
      }
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-purple)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              COMMUNICATION TRUST VERIFICATION
            </span>
          </div>
          <h1 style={{ fontSize: '2.2rem', color: '#f8fafc' }}>
            Email Trust Analyzer
          </h1>
          <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Detect social engineering, throwaway sender domains, urgent extortion language, and credential harvesting lures.
          </p>
        </div>

        {/* Input Card */}
        <div className="cyber-card cyber-card-purple" style={{ marginBottom: '36px' }}>
          <form onSubmit={handleAnalyze} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: '6px' }}>
                  SENDER EMAIL ADDRESS *
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail size={17} color="var(--accent-purple)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="email"
                    className="cyber-input"
                    style={{ paddingLeft: '48px' }}
                    placeholder="e.g. billing-department@security-update.com"
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: '6px' }}>
                  EMAIL SUBJECT (OPTIONAL)
                </label>
                <input
                  type="text"
                  className="cyber-input"
                  placeholder="e.g. Urgent: Account Verification Required"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: '6px' }}>
                EMAIL BODY CONTENT / MESSAGE SNIPPET (OPTIONAL)
              </label>
              <textarea
                className="cyber-input cyber-textarea"
                placeholder="Paste the email content or snippet here to analyze psychological pressure, OTP solicitation, or links..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', paddingTop: '8px' }}>
              {/* Presets */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>PRESETS:</span>
                {sampleEmails.map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleApplyPreset(sample)}
                    style={{
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: '6px',
                      padding: '4px 10px',
                      color: 'var(--text-secondary)',
                      fontSize: '0.75rem',
                      fontFamily: 'var(--font-mono)',
                      cursor: 'pointer'
                    }}
                  >
                    {sample.label}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="cyber-btn-primary"
                style={{ minWidth: '180px' }}
              >
                <Search size={16} />
                <span>{loading ? 'Analyzing...' : 'Verify Email'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Loading Scanner */}
        {loading && (
          <div style={{ marginBottom: '36px' }}>
            <LoadingScanner onComplete={handleScanComplete} duration={1800} />
          </div>
        )}

        {/* Results */}
        {analysisResult && (
          <div style={{ animation: 'fadeInUp 0.4s ease' }}>
            
            {/* Top Score & Verdict Grid */}
            <div className="grid-2" style={{ marginBottom: '28px' }}>
              
              <div className="cyber-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px' }}>
                <TrustScore
                  score={analysisResult.trust_score}
                  riskLevel={analysisResult.risk_level}
                  size={210}
                />
              </div>

              <div className="cyber-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-purple)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  COMMUNICATION RISK ASSESSMENT
                </div>
                <h3 style={{ fontSize: '1.6rem', color: '#f8fafc', marginTop: '6px', marginBottom: '12px' }}>
                  {analysisResult.result}
                </h3>

                <div
                  style={{
                    background: 'rgba(7, 10, 18, 0.65)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '10px',
                    padding: '16px',
                    marginBottom: '16px'
                  }}
                >
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: '4px' }}>
                    RECOMMENDED USER ACTION
                  </div>
                  <p style={{ fontSize: '0.9rem', color: '#f8fafc', lineHeight: 1.5, margin: 0 }}>
                    {analysisResult.recommendation}
                  </p>
                </div>

                {/* Identity breakdown preview */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                  {analysisResult.breakdown && (
                    <div style={{ display: 'flex', gap: '16px', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}>
                      <div>
                        <span style={{ color: 'var(--text-muted)' }}>Sender User: </span>
                        <span style={{ color: '#f8fafc' }}>{analysisResult.breakdown.username}</span>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-muted)' }}>Domain: </span>
                        <span style={{ color: 'var(--accent-purple)' }}>{analysisResult.breakdown.domain}</span>
                      </div>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => downloadPdfReportFromAnalysis(analysisResult).catch((e) => onShowToast?.({ type: 'danger', title: 'PDF Error', message: e.message }))}
                    className="cyber-btn-secondary"
                    style={{ padding: '7px 14px', fontSize: '0.8rem', color: 'var(--accent-cyan)', borderColor: 'rgba(0,240,255,0.35)' }}
                  >
                    <Download size={14} />
                    <span>Download PDF Report</span>
                  </button>
                </div>
              </div>

            </div>

            {/* Advanced Protocol Security Section (SPF, DKIM, DMARC) */}
            <div className="cyber-card" style={{ marginBottom: '28px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Lock size={18} color="var(--accent-purple)" />
                  <h3 style={{ fontSize: '1.1rem', color: '#f8fafc' }}>
                    Email Authentication Protocols (SPF / DKIM / DMARC)
                  </h3>
                </div>
                <span style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--warning-amber)', background: 'rgba(245, 158, 11, 0.1)', padding: '3px 8px', borderRadius: '4px', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
                  PROTOTYPE MODE — DNS QUERY READY
                </span>
              </div>

              <div className="grid-4" style={{ marginBottom: '16px' }}>
                <div style={protoCardStyle}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>SPF STATUS</span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--warning-amber)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>NOT CHECKED</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>Sender Policy Framework</span>
                </div>

                <div style={protoCardStyle}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>DKIM STATUS</span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--warning-amber)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>NOT CHECKED</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>DomainKeys Identified Mail</span>
                </div>

                <div style={protoCardStyle}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>DMARC STATUS</span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--warning-amber)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>NOT CHECKED</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>Domain Message Auth</span>
                </div>

                <div style={protoCardStyle}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>DOMAIN REPUTATION</span>
                  <span style={{ fontSize: '0.85rem', color: '#38bdf8', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>NEUTRAL / PENDING</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>Threat Intelligence DB</span>
                </div>
              </div>

              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.4, margin: 0 }}>
                <strong>Technical Transparency Note:</strong> In this local demonstration prototype, domain authentication is marked as NOT CHECKED to remain 100% localhost-contained without requiring external live DNS lookups. The backend architecture is modular and designed to connect real DNS record parsers in production deployments.
              </p>
            </div>

            {/* Evidence & Indicators Grid */}
            <div className="grid-2" style={{ marginBottom: '28px' }}>
              
              {/* Security Indicators */}
              <div className="cyber-card">
                <h3 style={{ fontSize: '1.1rem', color: '#f8fafc', marginBottom: '16px' }}>
                  Email Security Indicators
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {analysisResult.indicators?.map((ind, i) => (
                    <SecurityIndicator
                      key={i}
                      name={ind.name}
                      status={ind.status}
                      details={ind.details}
                      delay={i * 60}
                    />
                  ))}
                </div>
              </div>

              {/* Explainable Risk Factors */}
              <div className="cyber-card">
                <h3 style={{ fontSize: '1.1rem', color: '#f8fafc', marginBottom: '16px' }}>
                  Explainable Risk Factors ({analysisResult.evidence?.length || 0})
                </h3>

                {analysisResult.evidence?.length === 0 ? (
                  <div style={{ padding: '36px', textAlign: 'center', color: 'var(--safe-green)', background: 'rgba(16, 185, 129, 0.06)', borderRadius: '10px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                    <ShieldCheck size={32} style={{ margin: '0 auto 8px' }} />
                    <div style={{ fontWeight: 600 }}>Standard Communication Patterns</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      No deceptive domain structures, coercive threats, or credential requests identified.
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {analysisResult.evidence.map((factor, i) => (
                      <RiskCard
                        key={i}
                        factor={factor.factor}
                        impact={factor.impact}
                        scoreContribution={factor.score_contribution}
                        explanation={factor.explanation}
                        delay={i * 70}
                      />
                    ))}
                  </div>
                )}
              </div>

            </div>

            {/* Timeline */}
            <AnalysisTimeline />

          </div>
        )}

      </div>
    </div>
  );
}

const protoCardStyle = {
  background: 'rgba(7, 10, 18, 0.75)',
  border: '1px solid rgba(255, 255, 255, 0.06)',
  borderRadius: '8px',
  padding: '12px 14px',
  display: 'flex',
  flexDirection: 'column',
  gap: '4px'
};
