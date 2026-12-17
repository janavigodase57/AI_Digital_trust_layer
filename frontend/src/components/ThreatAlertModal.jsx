import React from 'react';
import { 
  ShieldAlert, 
  AlertTriangle, 
  X, 
  ArrowRight, 
  CheckCircle2, 
  ExternalLink,
  Info,
  ShieldCheck
} from 'lucide-react';

export default function ThreatAlertModal({ alertData, onClose, onNavigate }) {
  if (!alertData) return null;

  const {
    type = 'Analysis',
    inputValue = '',
    riskScore = 85,
    riskLevel = 'High Risk',
    reasons = [],
    recommendation = '',
    onActionClick = null
  } = alertData;

  const isCritical = riskScore >= 75;
  const isHigh = riskScore >= 60;
  const accentColor = isCritical 
    ? 'var(--danger-crimson)' 
    : isHigh 
    ? '#ef4444' 
    : 'var(--warning-amber)';

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(5, 8, 15, 0.88)',
        backdropFilter: 'blur(16px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        animation: 'fadeIn 0.25s ease'
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="card-cyber-glow"
        style={{
          width: '100%',
          maxWidth: '620px',
          background: 'linear-gradient(145deg, rgba(17, 24, 39, 0.98) 0%, rgba(10, 15, 29, 0.98) 100%)',
          border: `1.5px solid ${accentColor}`,
          boxShadow: `0 0 35px ${accentColor}33`,
          borderRadius: '18px',
          overflow: 'hidden',
          position: 'relative'
        }}
      >
        {/* Top Warning Strip */}
        <div
          style={{
            background: `linear-gradient(90deg, ${accentColor}33 0%, rgba(0,0,0,0) 100%)`,
            borderBottom: `1px solid ${accentColor}44`,
            padding: '14px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: `${accentColor}22`,
                border: `1px solid ${accentColor}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: accentColor
              }}
            >
              <ShieldAlert size={20} />
            </div>
            <div>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.95rem', color: '#f8fafc', letterSpacing: '0.04em' }}>
                SECURITY ALERT: SUSPICIOUS CONTENT INTERCEPTED
              </span>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                Real-Time Threat Notification Engine • Threat Tag #{Math.floor(1000 + Math.random() * 9000)}
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              padding: '6px'
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '24px' }}>
          
          {/* Risk Level & Target Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px',
              paddingBottom: '16px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
            }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Target Inspected ({type})
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.92rem',
                  color: 'var(--accent-cyan)',
                  marginTop: '4px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}
                title={inputValue}
              >
                {inputValue}
              </div>
            </div>

            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div
                style={{
                  display: 'inline-block',
                  padding: '4px 12px',
                  borderRadius: '20px',
                  background: `${accentColor}22`,
                  border: `1px solid ${accentColor}`,
                  color: accentColor,
                  fontWeight: 700,
                  fontSize: '0.82rem',
                  fontFamily: 'var(--font-mono)'
                }}
              >
                {riskLevel} • {riskScore}/100
              </div>
            </div>
          </div>

          {/* Suspicious Reasons List */}
          <div style={{ marginTop: '18px' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '10px' }}>
              Identified Threat Vectors & Reasons:
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '160px', overflowY: 'auto' }}>
              {reasons.length > 0 ? (
                reasons.map((r, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '8px',
                      background: 'rgba(255, 255, 255, 0.03)',
                      border: '1px solid rgba(255, 255, 255, 0.06)',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '10px',
                      fontSize: '0.82rem'
                    }}
                  >
                    <AlertTriangle size={15} color={accentColor} style={{ marginTop: '2px', flexShrink: 0 }} />
                    <div>
                      <span style={{ fontWeight: 600, color: '#f1f5f9' }}>
                        {typeof r === 'string' ? r : r.factor || 'Risk Indicator'}:
                      </span>{' '}
                      <span style={{ color: 'var(--text-secondary)' }}>
                        {typeof r === 'object' && r.explanation ? r.explanation : ''}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Elevated heuristic patterns detected matching automated fraud vectors.
                </div>
              )}
            </div>
          </div>

          {/* Recommended Protective Actions */}
          <div
            style={{
              marginTop: '18px',
              padding: '12px 14px',
              borderRadius: '10px',
              background: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.25)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--danger-crimson)', fontSize: '0.82rem', fontWeight: 700 }}>
              <ShieldAlert size={16} />
              <span>Recommended Immediate Action:</span>
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-primary)', marginTop: '4px', lineHeight: 1.4 }}>
              {recommendation || 'Do not click links, submit credentials, or share verification OTPs. Verify directly through official verified channels.'}
            </div>
          </div>

          {/* Educational Disclaimer */}
          <div
            style={{
              marginTop: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.72rem',
              color: 'var(--text-muted)'
            }}
          >
            <Info size={13} />
            <span>Deterministic heuristic risk assessment. No automated tool can guarantee 100% safety. Always exercise caution.</span>
          </div>

          {/* Modal Actions */}
          <div
            style={{
              marginTop: '22px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '12px'
            }}
          >
            <button
              onClick={onClose}
              className="btn btn-secondary"
              style={{ fontSize: '0.85rem', padding: '8px 18px' }}
            >
              Acknowledge & Close
            </button>

            {onNavigate && (
              <button
                onClick={() => {
                  onClose();
                  onNavigate('alerts-center');
                }}
                className="btn btn-primary"
                style={{
                  fontSize: '0.85rem',
                  padding: '8px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)'
                }}
              >
                <span>View in Alerts Center</span>
                <ArrowRight size={15} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
