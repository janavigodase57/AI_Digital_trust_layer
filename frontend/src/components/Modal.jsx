import React from 'react';
import { X, Calendar, Shield, ExternalLink, Download } from 'lucide-react';
import TrustScore from './TrustScore';
import RiskCard from './RiskCard';
import SecurityIndicator from './SecurityIndicator';
import { downloadPdfReportFromHistory } from '../services/api';

export default function Modal({ isOpen, onClose, data }) {
  if (!isOpen || !data) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        background: 'rgba(4, 6, 12, 0.85)',
        backdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: 'rgba(12, 17, 30, 0.96)',
          border: '1px solid var(--accent-cyan)',
          boxShadow: '0 0 40px var(--accent-cyan-glow)',
          borderRadius: '16px',
          width: '100%',
          maxWidth: '750px',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '28px',
          position: 'relative'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '16px' }}>
          <div>
            <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Verification Record #{data.id} • {data.type?.toUpperCase()}
            </div>
            <h3 style={{ fontSize: '1.25rem', color: '#f8fafc', marginTop: '4px' }}>
              Security Audit Details
            </h3>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {data.id && (
              <button
                onClick={() => downloadPdfReportFromHistory(data.id, data.type)}
                style={{
                  background: 'rgba(0, 240, 255, 0.1)',
                  border: '1px solid rgba(0, 240, 255, 0.35)',
                  borderRadius: '8px',
                  padding: '6px 12px',
                  color: 'var(--accent-cyan)',
                  fontSize: '0.78rem',
                  fontFamily: 'var(--font-mono)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Download size={14} />
                <span>PDF</span>
              </button>
            )}
            <button
              onClick={onClose}
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '8px',
                padding: '6px',
                color: 'var(--text-secondary)',
                cursor: 'pointer'
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Input Target */}
        <div style={{ background: 'rgba(7, 10, 18, 0.7)', borderRadius: '10px', padding: '14px 18px', border: '1px solid rgba(255, 255, 255, 0.06)', marginBottom: '24px' }}>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: '4px' }}>
            VERIFIED TARGET INPUT
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem', color: 'var(--accent-cyan)', wordBreak: 'break-all' }}>
            {data.input_value}
          </div>
        </div>

        {/* Score & Verdict Row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', flexWrap: 'wrap', gap: '20px', marginBottom: '24px', padding: '16px 0', borderBottom: '1px solid rgba(255, 255, 255, 0.06)' }}>
          <TrustScore score={data.trust_score} riskLevel={data.risk_level} size={170} />

          <div style={{ maxWidth: '380px' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              PRIMARY VERDICT
            </div>
            <div style={{ fontSize: '1.3rem', fontWeight: 700, fontFamily: 'var(--font-display)', color: '#f8fafc', marginTop: '4px' }}>
              {data.result}
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '8px', lineHeight: 1.5 }}>
              {data.recommendation}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '12px', fontSize: '0.75rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
              <Calendar size={13} />
              <span>{new Date(data.created_at).toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Evidence Breakdown */}
        {data.reasons && data.reasons.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <h4 style={{ fontSize: '0.9rem', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', marginBottom: '12px' }}>
              Explainable Risk Evidence ({data.reasons.length})
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {data.reasons.map((r, i) => (
                <RiskCard
                  key={i}
                  factor={r.factor}
                  impact={r.impact}
                  scoreContribution={r.score_contribution}
                  explanation={r.explanation}
                />
              ))}
            </div>
          </div>
        )}

        {/* Indicators */}
        {data.indicators && data.indicators.length > 0 && (
          <div>
            <h4 style={{ fontSize: '0.9rem', color: 'var(--accent-purple)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', marginBottom: '12px' }}>
              Security Indicators
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
              {data.indicators.map((ind, i) => (
                <SecurityIndicator
                  key={i}
                  name={ind.name}
                  status={ind.status}
                  details={ind.details}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
