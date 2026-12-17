import React, { useState } from 'react';
import { 
  Link2, 
  Search, 
  ShieldCheck, 
  AlertTriangle, 
  ExternalLink, 
  Layers, 
  Code, 
  CheckCircle,
  Copy,
  Info,
  Download
} from 'lucide-react';
import { analyzeURL, downloadPdfReportFromAnalysis } from '../services/api';
import TrustScore from '../components/TrustScore';
import RiskCard from '../components/RiskCard';
import SecurityIndicator from '../components/SecurityIndicator';
import AnalysisTimeline from '../components/AnalysisTimeline';
import LoadingScanner from '../components/LoadingScanner';

export default function URLVerification({ onShowToast, onTriggerThreatAlert }) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [pendingResult, setPendingResult] = useState(null);

  // Preset sample testing URLs for exhibition / viva demonstration
  const sampleUrls = [
    { label: 'Phishing Lookalike', url: 'http://paypa1-security-verification.account-update.xyz/login?redirect=bank' },
    { label: 'Shortened Link', url: 'https://bit.ly/3x8K9m2' },
    { label: 'Direct IP Host', url: 'http://192.168.1.105:8080/secure/auth' },
    { label: 'Legitimate Portal', url: 'https://github.com/security/advisories' }
  ];

  const handleAnalyze = async (e) => {
    if (e) e.preventDefault();
    if (!url.trim()) {
      onShowToast({ type: 'warning', title: 'Input Required', message: 'Please enter a URL to inspect.' });
      return;
    }

    setLoading(true);
    setAnalysisResult(null);

    try {
      const res = await analyzeURL(url);
      setPendingResult(res);
    } catch (err) {
      setLoading(false);
      onShowToast({ type: 'danger', title: 'Analysis Error', message: err.message || 'URL verification failed.' });
    }
  };

  const handleScanComplete = () => {
    setLoading(false);
    if (pendingResult) {
      setAnalysisResult(pendingResult);
      onShowToast({
        type: pendingResult.risk_level === 'High Risk' ? 'danger' : pendingResult.risk_level === 'Medium Risk' ? 'warning' : 'success',
        title: 'URL Analysis Completed',
        message: `Calculated ${pendingResult.risk_level} (${pendingResult.result})`
      });

      if (pendingResult.risk_score >= 40 && onTriggerThreatAlert) {
        onTriggerThreatAlert({
          type: 'URL Verification',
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
            <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              DEEP INSPECTION ENGINE
            </span>
          </div>
          <h1 style={{ fontSize: '2.2rem', color: '#f8fafc' }}>
            URL Trust Analyzer
          </h1>
          <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Comprehensive 15-point structural, behavioral, and heuristic analysis for suspicious links and deceptive domains.
          </p>
        </div>

        {/* Input Card */}
        <div className="cyber-card" style={{ marginBottom: '36px' }}>
          <form onSubmit={handleAnalyze} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', flex: 1, minWidth: '280px' }}>
                <Link2 size={18} color="var(--accent-cyan)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  className="cyber-input"
                  style={{ paddingLeft: '48px' }}
                  placeholder="Enter target URL (e.g. https://domain.com/path?query=token)"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="cyber-btn-primary"
                style={{ minWidth: '180px' }}
              >
                <Search size={16} />
                <span>{loading ? 'Analyzing...' : 'Analyze URL'}</span>
              </button>
            </div>

            {/* Quick Demo Test Presets */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', paddingTop: '8px', borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                DEMO PRESETS:
              </span>
              {sampleUrls.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setUrl(s.url)}
                  style={{
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '6px',
                    padding: '4px 10px',
                    color: 'var(--text-secondary)',
                    fontSize: '0.75rem',
                    fontFamily: 'var(--font-mono)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--accent-cyan)';
                    e.currentTarget.style.color = 'var(--accent-cyan)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                    e.currentTarget.style.color = 'var(--text-secondary)';
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </form>
        </div>

        {/* Loading Scanner Overlay */}
        {loading && (
          <div style={{ marginBottom: '36px' }}>
            <LoadingScanner onComplete={handleScanComplete} duration={1800} />
          </div>
        )}

        {/* Analysis Results Display */}
        {analysisResult && (
          <div style={{ animation: 'fadeInUp 0.4s ease' }}>
            
            {/* Top Score & Verdict Grid */}
            <div className="grid-2" style={{ marginBottom: '28px' }}>
              
              {/* Trust Score Gauge Card */}
              <div className="cyber-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px' }}>
                <TrustScore
                  score={analysisResult.trust_score}
                  riskLevel={analysisResult.risk_level}
                  size={210}
                />
              </div>

              {/* Assessment Verdict & Recommendation Card */}
              <div className="cyber-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  EXECUTIVE SECURITY ASSESSMENT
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
                    ACTIONABLE RECOMMENDATION
                  </div>
                  <p style={{ fontSize: '0.9rem', color: '#f8fafc', lineHeight: 1.5, margin: 0 }}>
                    {analysisResult.recommendation}
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                  <div style={{ display: 'flex', gap: '16px', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}>
                    <div>
                      <span style={{ color: 'var(--text-muted)' }}>Risk Score: </span>
                      <span style={{ color: 'var(--danger-crimson)', fontWeight: 700 }}>{analysisResult.risk_score} / 100</span>
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-muted)' }}>Trust Score: </span>
                      <span style={{ color: 'var(--safe-green)', fontWeight: 700 }}>{analysisResult.trust_score} / 100</span>
                    </div>
                  </div>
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

            {/* URL Breakdown Card */}
            {analysisResult.breakdown && (
              <div className="cyber-card" style={{ marginBottom: '28px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                  <Layers size={18} color="var(--accent-cyan)" />
                  <h3 style={{ fontSize: '1.1rem', color: '#f8fafc' }}>
                    URL Structural Breakdown
                  </h3>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                    gap: '12px'
                  }}
                >
                  <div style={breakdownItemStyle}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>PROTOCOL</span>
                    <span style={{ fontSize: '0.9rem', color: analysisResult.breakdown.protocol === 'https' ? 'var(--safe-green)' : 'var(--warning-amber)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                      {analysisResult.breakdown.protocol}
                    </span>
                  </div>

                  <div style={breakdownItemStyle}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>REGISTERED DOMAIN</span>
                    <span style={{ fontSize: '0.9rem', color: '#f8fafc', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                      {analysisResult.breakdown.domain}
                    </span>
                  </div>

                  <div style={breakdownItemStyle}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>SUBDOMAINS</span>
                    <span style={{ fontSize: '0.9rem', color: '#f8fafc', fontFamily: 'var(--font-mono)' }}>
                      {analysisResult.breakdown.subdomain}
                    </span>
                  </div>

                  <div style={breakdownItemStyle}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>DESTINATION PATH</span>
                    <span style={{ fontSize: '0.9rem', color: '#f8fafc', fontFamily: 'var(--font-mono)' }}>
                      {analysisResult.breakdown.path}
                    </span>
                  </div>

                  <div style={breakdownItemStyle}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>QUERY PARAMS</span>
                    <span style={{ fontSize: '0.9rem', color: '#f8fafc', fontFamily: 'var(--font-mono)' }}>
                      {analysisResult.breakdown.query_params}
                    </span>
                  </div>

                  <div style={breakdownItemStyle}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>TLD</span>
                    <span style={{ fontSize: '0.9rem', color: 'var(--accent-purple)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                      {analysisResult.breakdown.tld}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Security Indicators & Explainable Risk Factors */}
            <div className="grid-2" style={{ marginBottom: '28px' }}>
              
              {/* Left: Security Indicators (Checklist) */}
              <div className="cyber-card">
                <h3 style={{ fontSize: '1.1rem', color: '#f8fafc', marginBottom: '16px' }}>
                  Security Indicators ({analysisResult.indicators?.length || 0})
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

              {/* Right: Explainable AI Evidence Breakdown */}
              <div className="cyber-card">
                <h3 style={{ fontSize: '1.1rem', color: '#f8fafc', marginBottom: '16px' }}>
                  Explainable Risk Factors ({analysisResult.evidence?.length || 0})
                </h3>
                
                {analysisResult.evidence?.length === 0 ? (
                  <div style={{ padding: '36px', textAlign: 'center', color: 'var(--safe-green)', background: 'rgba(16, 185, 129, 0.06)', borderRadius: '10px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                    <ShieldCheck size={32} style={{ margin: '0 auto 8px' }} />
                    <div style={{ fontWeight: 600 }}>Zero Risk Factors Detected</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      All 15 structural and heuristic security criteria passed without violation.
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

            {/* Verification Pipeline Audit Timeline */}
            <AnalysisTimeline />

          </div>
        )}

      </div>
    </div>
  );
}

const breakdownItemStyle = {
  background: 'rgba(7, 10, 18, 0.75)',
  border: '1px solid rgba(255, 255, 255, 0.06)',
  borderRadius: '8px',
  padding: '12px 14px',
  display: 'flex',
  flexDirection: 'column',
  gap: '4px'
};
