import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';

export default function SecurityIndicator({ name, status, details, delay = 0 }) {
  const isSafe = status === 'safe';
  const isWarning = status === 'warning';
  const isDanger = status === 'danger';

  const color = isSafe ? 'var(--safe-green)' : isWarning ? 'var(--warning-amber)' : 'var(--danger-crimson)';
  const bg = isSafe ? 'rgba(16, 185, 129, 0.08)' : isWarning ? 'rgba(245, 158, 11, 0.08)' : 'rgba(239, 68, 68, 0.08)';
  const border = isSafe ? 'rgba(16, 185, 129, 0.25)' : isWarning ? 'rgba(245, 158, 11, 0.25)' : 'rgba(239, 68, 68, 0.3)';

  const Icon = isSafe ? CheckCircle2 : isWarning ? AlertTriangle : XCircle;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '12px 16px',
        borderRadius: '10px',
        background: bg,
        border: `1px solid ${border}`,
        gap: '12px',
        animation: `fadeInUp 0.35s ease forwards ${delay}ms`
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <Icon size={18} color={color} style={{ flexShrink: 0 }} />
        <div>
          <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#f8fafc', fontFamily: 'var(--font-sans)' }}>
            {name}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            {details}
          </div>
        </div>
      </div>

      <span
        style={{
          fontSize: '0.72rem',
          fontFamily: 'var(--font-mono)',
          fontWeight: 700,
          textTransform: 'uppercase',
          color: color,
          padding: '2px 8px',
          borderRadius: '4px',
          background: 'rgba(255, 255, 255, 0.05)',
          flexShrink: 0
        }}
      >
        {isSafe ? 'PASS' : isWarning ? 'CAUTION' : 'THREAT'}
      </span>
    </div>
  );
}
