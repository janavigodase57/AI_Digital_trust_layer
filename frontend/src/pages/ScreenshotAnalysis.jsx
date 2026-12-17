import React, { useState } from 'react';
import { 
  Image as ImageIcon, 
  Upload, 
  Search, 
  ShieldCheck, 
  AlertTriangle, 
  FileText, 
  Cpu, 
  Layers,
  CheckCircle,
  Eye,
  Trash2,
  Download
} from 'lucide-react';
import { analyzeScreenshot, downloadPdfReportFromAnalysis } from '../services/api';
import TrustScore from '../components/TrustScore';
import RiskCard from '../components/RiskCard';
import SecurityIndicator from '../components/SecurityIndicator';
import AnalysisTimeline from '../components/AnalysisTimeline';
import LoadingScanner from '../components/LoadingScanner';

export default function ScreenshotAnalysis({ onShowToast, onTriggerThreatAlert }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const [loading, setLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [pendingResult, setPendingResult] = useState(null);

  const handleFile = (file) => {
    if (!file) return;
    if (!file.type.match(/^image\/(png|jpeg|jpg|webp)$/)) {
      onShowToast({ type: 'danger', title: 'Invalid File', message: 'Please upload a PNG, JPG, JPEG, or WEBP image.' });
      return;
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setAnalysisResult(null);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      onShowToast({ type: 'warning', title: 'Image Required', message: 'Please select a screenshot to analyze.' });
      return;
    }

    setLoading(true);
    setAnalysisResult(null);

    try {
      const res = await analyzeScreenshot(selectedFile);
      setPendingResult(res);
    } catch (err) {
      setLoading(false);
      onShowToast({ type: 'danger', title: 'Analysis Error', message: err.message || 'Screenshot analysis failed.' });
    }
  };

  const handleScanComplete = () => {
    setLoading(false);
    if (pendingResult) {
      setAnalysisResult(pendingResult);
      onShowToast({
        type: pendingResult.risk_level === 'High Risk' ? 'danger' : pendingResult.risk_level === 'Medium Risk' ? 'warning' : 'success',
        title: 'Visual Scan Completed',
        message: `Assessed as ${pendingResult.risk_level} (${pendingResult.result})`
      });

      if (pendingResult.risk_score >= 40 && onTriggerThreatAlert) {
        onTriggerThreatAlert({
          type: 'Screenshot Analysis',
          inputValue: pendingResult.input_value || selectedFile?.name || 'Uploaded Screenshot',
          riskScore: pendingResult.risk_score,
          riskLevel: pendingResult.risk_level,
          reasons: pendingResult.evidence,
          recommendation: pendingResult.recommendation
        });
      }
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setAnalysisResult(null);
  };

  // Create demo canvas test image for quick test during presentation
  const generateSampleImage = (type) => {
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 360;
    const ctx = canvas.getContext('2d');

    if (type === 'phishing') {
      ctx.fillStyle = '#1e1022';
      ctx.fillRect(0, 0, 600, 360);
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('CRITICAL SECURITY ALERT', 40, 60);
      ctx.fillStyle = '#ffffff';
      ctx.font = '16px sans-serif';
      ctx.fillText('Your banking access has been SUSPENDED.', 40, 110);
      ctx.fillText('Unauthorized activity detected within 24 hours.', 40, 140);
      ctx.fillText('Verify your identity: Enter your password and OTP.', 40, 170);
      ctx.fillStyle = '#38bdf8';
      ctx.fillText('Destination: http://secure-portal-verify.xyz/auth', 40, 220);
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 600, 360);
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('DIGITAL DASHBOARD RECEIPT', 40, 60);
      ctx.fillStyle = '#ffffff';
      ctx.font = '16px sans-serif';
      ctx.fillText('Monthly cloud infrastructure summary.', 40, 110);
      ctx.fillText('All services nominal. Zero pending verification notices.', 40, 140);
      ctx.fillText('Protected by AI Digital Trust Layer.', 40, 170);
    }

    canvas.toBlob((blob) => {
      const file = new File([blob], `${type}_test_sample.png`, { type: 'image/png' });
      handleFile(file);
    }, 'image/png');
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              OPTICAL & HEURISTIC SECURITY AUDIT
            </span>
          </div>
          <h1 style={{ fontSize: '2.2rem', color: '#f8fafc' }}>
            Visual Threat Analyzer
          </h1>
          <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            OCR-ready screenshot decomposition extracting fake warnings, OTP harvesting prompts, and embedded deceptive links.
          </p>
        </div>

        {/* Drag & Drop Area */}
        <div className="cyber-card" style={{ marginBottom: '36px' }}>
          
          {!previewUrl ? (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => document.getElementById('screenshot-upload-input').click()}
              style={{
                border: `2px dashed ${isDragging ? 'var(--accent-cyan)' : 'rgba(0, 240, 255, 0.3)'}`,
                background: isDragging ? 'rgba(0, 240, 255, 0.08)' : 'rgba(7, 10, 18, 0.5)',
                borderRadius: '16px',
                padding: '48px 24px',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <input
                id="screenshot-upload-input"
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                style={{ display: 'none' }}
                onChange={(e) => handleFile(e.target.files[0])}
              />
              <div
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '16px',
                  background: 'rgba(0, 240, 255, 0.1)',
                  border: '1px solid rgba(0, 240, 255, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px'
                }}
              >
                <Upload size={28} color="var(--accent-cyan)" />
              </div>
              <h3 style={{ fontSize: '1.2rem', color: '#f8fafc', marginBottom: '6px' }}>
                Drag & Drop Screenshot
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                or click to browse from device (PNG, JPG, JPEG, WEBP up to 10MB)
              </p>

              <button type="button" className="cyber-btn-secondary" style={{ padding: '8px 20px', fontSize: '0.85rem' }}>
                Choose Image
              </button>
            </div>
          ) : (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <ImageIcon size={20} color="#38bdf8" />
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem', color: '#f8fafc' }}>
                    {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    onClick={handleClear}
                    className="cyber-btn-secondary"
                    style={{ padding: '8px 14px', fontSize: '0.85rem', color: 'var(--danger-crimson)' }}
                  >
                    <Trash2 size={14} />
                    <span>Remove</span>
                  </button>

                  <button
                    onClick={handleAnalyze}
                    disabled={loading}
                    className="cyber-btn-primary"
                    style={{ padding: '8px 20px', fontSize: '0.85rem' }}
                  >
                    <Search size={14} />
                    <span>{loading ? 'Analyzing...' : 'Analyze Screenshot'}</span>
                  </button>
                </div>
              </div>

              {/* Image Preview Box */}
              <div
                style={{
                  maxHeight: '340px',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  background: '#04060a',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <img
                  src={previewUrl}
                  alt="Screenshot preview"
                  style={{ maxWidth: '100%', maxHeight: '340px', objectFit: 'contain' }}
                />
              </div>
            </div>
          )}

          {/* Quick Viva Test Generators */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.05)', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              GENERATE TEST SAMPLES:
            </span>
            <button
              type="button"
              onClick={() => generateSampleImage('phishing')}
              style={{
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: 'var(--danger-crimson)',
                borderRadius: '6px',
                padding: '4px 10px',
                fontSize: '0.75rem',
                fontFamily: 'var(--font-mono)',
                cursor: 'pointer'
              }}
            >
              Generate Phishing Warning Screenshot
            </button>
            <button
              type="button"
              onClick={() => generateSampleImage('benign')}
              style={{
                background: 'rgba(16, 185, 129, 0.1)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                color: 'var(--safe-green)',
                borderRadius: '6px',
                padding: '4px 10px',
                fontSize: '0.75rem',
                fontFamily: 'var(--font-mono)',
                cursor: 'pointer'
              }}
            >
              Generate Clean Interface Screenshot
            </button>
          </div>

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
                <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  OPTICAL RISK AUDIT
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
                    ACTIONABLE SAFETY GUIDANCE
                  </div>
                  <p style={{ fontSize: '0.9rem', color: '#f8fafc', lineHeight: 1.5, margin: 0 }}>
                    {analysisResult.recommendation}
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                  <div style={{ display: 'flex', gap: '16px', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}>
                    <div>
                      <span style={{ color: 'var(--text-muted)' }}>Target: </span>
                      <span style={{ color: '#f8fafc' }}>{analysisResult.input_value}</span>
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-muted)' }}>OCR Pipeline: </span>
                      <span style={{ color: '#38bdf8' }}>{analysisResult.breakdown?.ocr_engine || 'Optical Heuristic Engine'}</span>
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

            {/* Extracted Text & Optical Signals Card */}
            {analysisResult.breakdown && (
              <div className="cyber-card" style={{ marginBottom: '28px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <FileText size={18} color="#38bdf8" />
                  <h3 style={{ fontSize: '1.1rem', color: '#f8fafc' }}>
                    Extracted Optical Text & Visual Triggers
                  </h3>
                </div>

                <div
                  style={{
                    background: 'rgba(5, 8, 14, 0.85)',
                    border: '1px solid rgba(0, 240, 255, 0.15)',
                    borderRadius: '8px',
                    padding: '14px 18px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.85rem',
                    color: '#e2e8f0',
                    lineHeight: 1.5,
                    marginBottom: '16px',
                    whiteSpace: 'pre-wrap'
                  }}
                >
                  {analysisResult.breakdown.extracted_text}
                </div>

                {/* Detected Keywords Tag Clouds */}
                {analysisResult.breakdown.detected_phrases?.length > 0 && (
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginRight: '10px' }}>
                      SUSPICIOUS TRIGGER PHRASES FLAGGED:
                    </span>
                    <div style={{ display: 'inline-flex', flexWrap: 'wrap', gap: '6px', marginTop: '6px' }}>
                      {analysisResult.breakdown.detected_phrases.map((phrase, idx) => (
                        <span
                          key={idx}
                          style={{
                            background: 'rgba(239, 68, 68, 0.15)',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            color: 'var(--danger-crimson)',
                            padding: '3px 8px',
                            borderRadius: '4px',
                            fontSize: '0.75rem',
                            fontFamily: 'var(--font-mono)',
                            fontWeight: 600
                          }}
                        >
                          "{phrase}"
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Evidence & Indicators Grid */}
            <div className="grid-2" style={{ marginBottom: '28px' }}>
              
              {/* Security Indicators */}
              <div className="cyber-card">
                <h3 style={{ fontSize: '1.1rem', color: '#f8fafc', marginBottom: '16px' }}>
                  Visual Security Indicators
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
                    <div style={{ fontWeight: 600 }}>Zero Deceptive UI Triggers Found</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      No deceptive credential dialogues, extortion alerts, or scam keywords detected.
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
