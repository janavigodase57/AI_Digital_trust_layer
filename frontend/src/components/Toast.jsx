import React, { useEffect } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

export default function Toast({ toasts = [], onRemove }) {
  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        maxWidth: '380px',
        pointerEvents: 'none'
      }}
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onRemove }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onRemove(toast.id);
    }, toast.duration || 4000);
    return () => clearTimeout(timer);
  }, [toast, onRemove]);

  const type = toast.type || 'info';
  const isSuccess = type === 'success';
  const isWarning = type === 'warning';
  const isDanger = type === 'danger';

  const borderColor = isSuccess ? 'var(--safe-green)' : isWarning ? 'var(--warning-amber)' : isDanger ? 'var(--danger-crimson)' : 'var(--accent-cyan)';
  const glowColor = isSuccess ? 'var(--safe-glow)' : isWarning ? 'var(--warning-glow)' : isDanger ? 'var(--danger-glow)' : 'var(--accent-cyan-glow)';
  const Icon = isSuccess ? CheckCircle2 : isWarning ? AlertTriangle : isDanger ? XCircle : Info;

  return (
    <div
      style={{
        pointerEvents: 'auto',
        background: 'rgba(11, 15, 26, 0.95)',
        backdropFilter: 'blur(16px)',
        border: `1px solid ${borderColor}`,
        boxShadow: `0 8px 24px ${glowColor}`,
        borderRadius: '12px',
        padding: '14px 18px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        animation: 'slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <Icon size={20} color={borderColor} style={{ flexShrink: 0 }} />
        <div>
          {toast.title && (
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f8fafc', fontFamily: 'var(--font-display)' }}>
              {toast.title}
            </div>
          )}
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            {toast.message}
          </div>
        </div>
      </div>

      <button
        onClick={() => onRemove(toast.id)}
        style={{
          background: 'none',
          border: 'none',
          color: 'var(--text-muted)',
          cursor: 'pointer',
          padding: '2px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <X size={15} />
      </button>
    </div>
  );
}
