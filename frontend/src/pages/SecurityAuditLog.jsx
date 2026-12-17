import React, { useState, useEffect } from 'react';
import {
  FileKey2,
  RefreshCw,
  Search,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Info
} from 'lucide-react';
import { getSecurityAuditLogs } from '../services/api';

export default function SecurityAuditLog({ onShowToast }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await getSecurityAuditLogs({ status: statusFilter, search });
      setLogs(res.logs || []);
    } catch (err) {
      onShowToast?.({ type: 'danger', title: 'Audit Log Error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [statusFilter]);

  const getStatusBadge = (st) => {
    const s = (st || '').toUpperCase();
    if (s === 'WARNING' || s === 'BLOCKED') return { color: 'var(--warning-amber)', icon: <AlertTriangle size={13} /> };
    if (s === 'SUCCESS') return { color: 'var(--safe-green)', icon: <CheckCircle2 size={13} /> };
    return { color: 'var(--accent-cyan)', icon: <Info size={13} /> };
  };

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: '1120px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
          <div>
            <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', letterSpacing: '0.08em' }}>
              ADVANCED SECURITY MODULE 05 • ISOLATED IMMUTABLE LOG
            </div>
            <h1 style={{ fontSize: '2.1rem', color: '#f8fafc', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <FileKey2 size={30} color="var(--accent-cyan)" />
              <span>Security Audit Log</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: '4px' }}>
              Separate audit trail tracking logins, signups, logouts, PDF exports, and threat inspections in advanced_security.db.
            </p>
          </div>

          <button onClick={fetchLogs} className="cyber-btn-secondary" style={{ padding: '8px 14px', fontSize: '0.84rem' }}>
            <RefreshCw size={14} />
            <span>Refresh Logs</span>
          </button>
        </div>

        {/* Secret Redaction Safeguard */}
        <div
          style={{
            padding: '12px 16px',
            borderRadius: '10px',
            background: 'rgba(0, 240, 255, 0.05)',
            border: '1px solid rgba(0, 240, 255, 0.22)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '0.82rem',
            color: 'var(--text-secondary)',
            marginBottom: '20px'
          }}
        >
          <Lock size={16} color="var(--accent-cyan)" style={{ flexShrink: 0 }} />
          <span>
            <strong>Credential Isolation Guarantee:</strong> Passwords, JWT access tokens, cookies, and API credentials are never logged or stored in plaintext. Existing authentication tables in <code style={{ color: 'var(--accent-cyan)' }}>trust_layer.db</code> remain untouched.
          </span>
        </div>

        {/* Filter Bar */}
        <div className="cyber-card" style={{ padding: '16px 20px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {['all', 'SUCCESS', 'WARNING', 'INFO'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '8px',
                  border: statusFilter === st ? '1px solid var(--accent-cyan)' : '1px solid rgba(255,255,255,0.1)',
                  background: statusFilter === st ? 'rgba(0,240,255,0.15)' : 'rgba(255,255,255,0.03)',
                  color: statusFilter === st ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {st === 'all' ? 'ALL STATUSES' : st}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchLogs();
            }}
            style={{ display: 'flex', gap: '8px', minWidth: '240px' }}
          >
            <input
              type="text"
              className="cyber-input"
              style={{ fontSize: '0.84rem' }}
              placeholder="Search actor, module, summary..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit" className="cyber-btn-secondary" style={{ padding: '8px 12px' }}>
              <Search size={14} />
            </button>
          </form>
        </div>

        {/* Logs Table */}
        <div className="cyber-card" style={{ padding: '20px' }}>
          {loading ? (
            <div style={{ padding: '44px', textAlign: 'center', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>
              <RefreshCw size={22} className="animate-spin" style={{ margin: '0 auto 10px' }} />
              <div>LOADING AUDIT TRAIL...</div>
            </div>
          ) : logs.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
              No audit log entries match the current filter. Perform a login, domain check, quiz, or PDF export to generate live entries.
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-muted)', fontSize: '0.74rem', fontFamily: 'var(--font-mono)' }}>
                    <th style={{ padding: '12px 10px' }}>TIMESTAMP</th>
                    <th style={{ padding: '12px 10px' }}>EVENT TYPE</th>
                    <th style={{ padding: '12px 10px' }}>ACTOR</th>
                    <th style={{ padding: '12px 10px' }}>MODULE</th>
                    <th style={{ padding: '12px 10px' }}>STATUS</th>
                    <th style={{ padding: '12px 10px' }}>SUMMARY</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => {
                    const badge = getStatusBadge(log.status);
                    return (
                      <tr key={log.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                        <td style={{ padding: '12px 10px', fontSize: '0.76rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap' }}>
                          {new Date(log.created_at).toLocaleString()}
                        </td>
                        <td style={{ padding: '12px 10px', fontSize: '0.78rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', whiteSpace: 'nowrap' }}>
                          {log.event_type}
                        </td>
                        <td style={{ padding: '12px 10px', fontSize: '0.82rem', fontFamily: 'var(--font-mono)', color: '#f8fafc' }}>
                          {log.actor}
                        </td>
                        <td style={{ padding: '12px 10px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          {log.module}
                        </td>
                        <td style={{ padding: '12px 10px', fontSize: '0.76rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color: badge.color, whiteSpace: 'nowrap' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                            {badge.icon}
                            {log.status}
                          </span>
                        </td>
                        <td style={{ padding: '12px 10px', fontSize: '0.84rem', color: '#e2e8f0' }}>
                          {log.summary}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
