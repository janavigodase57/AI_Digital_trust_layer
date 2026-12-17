import React from 'react';
import { AlertCircle, ShieldAlert, AlertTriangle } from 'lucide-react';

export default function RiskCard({ factor, impact, scoreContribution, explanation, delay = 0 }) {
  const isHigh = impact === 'High';
  const isMedium = impact === 'Medium';

  const badgeColor = isHigh ? 'var(--danger-crimson)' : isMedium ? 'var(--warning-amber)' : 'var(--accent-cyan)';
  const badgeBg = isHigh ? 'rgba(239, 68, 68, 0.12)' : isMedium ? 'rgba(245, 158, 11, 0.12)' : 'rgba(0, 240, 255, 0.12)';
  const borderColor = isHigh ? 'rgba(239, 68, 68, 0.3)' : isMedium ? 'rgba(245, 158, 11, 0.3)' : 'rgba(0, 240, 255, 0.25)';
  const Icon = isHigh ? ShieldAlert : isMedium ? AlertTriangle : AlertCircle;

  return (
    <div
      style={{
        background: 'rgba(14, 20, 36, 0.7)',
        backdropFilter: 'blur(10px)',
        border: `1px solid ${borderColor}`,
        borderRadius: '12px',
        padding: '16px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        transition: 'all 0.25s ease',
        animation: `fadeInUp 0.4s ease forwards ${delay}ms`
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Icon size={17} color={badgeColor} />
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.95rem', color: '#f8fafc' }}>
            {factor}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            style={{
              padding: '3px 9px',
              borderRadius: '20px',
              fontSize: '0.72rem',
              fontFamily: 'var(--font-mono)',
              fontWeight: 700,
              background: badgeBg,
              color: badgeColor,
              border: `1px solid ${badgeColor}40`
            }}
          >
            {impact} Impact
          </span>

          <span
            style={{
              padding: '3px 9px',
              borderRadius: '20px',
              fontSize: '0.72rem',
              fontFamily: 'var(--font-mono)',
              fontWeight: 700,
              background: 'rgba(255, 255, 255, 0.05)',
              color: badgeColor,
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}
          >
            +{scoreContribution} Risk
          </span>
        </div>
      </div>

      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
        {explanation}
      </p>
    </div>
  );
}
