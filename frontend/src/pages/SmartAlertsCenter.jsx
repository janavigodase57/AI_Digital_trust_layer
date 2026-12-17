import React, { useState, useEffect } from 'react';
import {
  BellRing,
  CheckCheck,
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
  Clock,
  Link2,
  Mail,
  Image as ImageIcon,
  Plus,
  Info
} from 'lucide-react';
import {
  getSmartAlerts,
  createSmartAlert,
  toggleSmartAlertRead,
  markAllSmartAlertsRead
} from '../services/api';

const SEVERITIES = ['all', 'Critical', 'High', 'Medium', 'Low'];
const VECTORS = ['all', 'url', 'email', 'screenshot'];

export default function SmartAlertsCenter({ onShowToast }) {
  const [alerts, setAlerts] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [vectorCounts, setVectorCounts] = useState({ url: 0, email: 0, screenshot: 0 });
  const [severityFilter, setSeverityFilter] = useState('all');
  const [vectorFilter, setVectorFilter] = useState('all');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newSeverity, setNewSeverity] = useState('High');
  const [newVector, setNewVector] = useState('url');
  const [newExplanation, setNewExplanation] = useState('');
  const [newAction, setNewAction] = useState('');
  const [creating, setCreating] = useState(false);

  const fetchSmartAlerts = async () => {
    setLoading(true);
    try {
      const res = await getSmartAlerts({
        severity: severityFilter,
        vector_type: vectorFilter,
        unread_only: unreadOnly
      });
      setAlerts(res.alerts || []);
      setUnreadCount(res.unread_count || 0);
      setVectorCounts(res.counts_by_vector || { url: 0, email: 0, screenshot: 0 });
    } catch (err) {
      onShowToast?.({ type: 'danger', title: 'Smart Alerts Error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSmartAlerts();
  }, [severityFilter, vectorFilter, unreadOnly]);

  const handleToggleRead = async (alert) => {
    try {
      await toggleSmartAlertRead(alert.id, !alert.is_read);
      fetchSmartAlerts();
    } catch (err) {
      onShowToast?.({ type: 'danger', title: 'Update Error', message: err.message });
    }
  };

  const handleMarkAll = async () => {
    try {
      await markAllSmartAlertsRead();
      onShowToast?.({ type: 'success', title: 'Updated', message: 'All Smart Alerts marked as read in isolated storage.' });
      fetchSmartAlerts();
    } catch (err) {
      onShowToast?.({ type: 'danger', title: 'Error', message: err.message });
    }
  };

  const handleCreateAlert = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newExplanation.trim() || !newAction.trim()) {
      onShowToast?.({ type: 'warning', title: 'Missing Fields', message: 'Provide alert title, explanation, and recommended action.' });
      return;
    }
    setCreating(true);
    try {
      await createSmartAlert({
        title: newTitle.trim(),
        severity: newSeverity,
        vector_type: newVector,
        risk_score: newSeverity === 'Critical' ? 90 : newSeverity === 'High' ? 75 : newSeverity === 'Medium' ? 45 : 20,
        explanation: newExplanation.trim(),
        recommended_action: newAction.trim()
      });
      setNewTitle('');
      setNewExplanation('');
      setNewAction('');
      setShowCreate(false);
      onShowToast?.({ type: 'success', title: 'Smart Alert Recorded', message: 'Stored in isolated advanced_security.db.' });
      fetchSmartAlerts();
    } catch (err) {
      onShowToast?.({ type: 'danger', title: 'Creation Failed', message: err.message });
    } finally {
      setCreating(false);
    }
  };

  const getSeverityBadge = (sev) => {
    const s = (sev || '').toLowerCase();
    if (s === 'critical') return { color: 'var(--danger-crimson)', bg: 'rgba(239,68,68,0.14)', border: 'var(--danger-crimson)' };
    if (s === 'high') return { color: '#fb7185', bg: 'rgba(244,63,94,0.14)', border: '#f43f5e' };
    if (s === 'medium') return { color: 'var(--warning-amber)', bg: 'rgba(245,158,11,0.14)', border: 'var(--warning-amber)' };
    return { color: 'var(--accent-cyan)', bg: 'rgba(0,240,255,0.12)', border: 'var(--accent-cyan)' };
  };

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: '1120px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
          <div>
            <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-purple)', letterSpacing: '0.08em' }}>
              ADVANCED SECURITY MODULE 04 • ISOLATED SMART STORAGE
            </div>
            <h1 style={{ fontSize: '2.1rem', color: '#f8fafc', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <BellRing size={30} color="var(--accent-purple)" />
              <span>Enhanced Smart Alert Center</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: '4px' }}>
              Filter alerts across URL, Email, and Screenshot vectors with severity tiers and isolated read-state persistence.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button onClick={() => setShowCreate(!showCreate)} className="cyber-btn-secondary" style={{ padding: '8px 14px', fontSize: '0.84rem' }}>
              <Plus size={15} />
              <span>New Smart Alert</span>
            </button>
            {unreadCount > 0 && (
              <button onClick={handleMarkAll} className="cyber-btn-primary" style={{ padding: '8px 16px', fontSize: '0.84rem' }}>
                <CheckCheck size={15} />
                <span>Mark All Read ({unreadCount})</span>
              </button>
            )}
          </div>
        </div>

        {/* Create Alert Drawer */}
        {showCreate && (
          <form onSubmit={handleCreateAlert} className="cyber-card" style={{ marginBottom: '22px', borderColor: 'var(--accent-purple)' }}>
            <h3 style={{ fontSize: '1.05rem', color: '#f8fafc', marginBottom: '14px' }}>Log Custom Threat Alert (Saved to advanced_security.db)</h3>
            <div className="grid-3" style={{ marginBottom: '12px' }}>
              <input
                className="cyber-input"
                placeholder="Alert Title..."
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
              />
              <select className="cyber-input" value={newSeverity} onChange={(e) => setNewSeverity(e.target.value)}>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
              <select className="cyber-input" value={newVector} onChange={(e) => setNewVector(e.target.value)}>
                <option value="url">URL Vector</option>
                <option value="email">Email Vector</option>
                <option value="screenshot">Screenshot Vector</option>
              </select>
            </div>
            <div className="grid-2" style={{ marginBottom: '14px' }}>
              <input
                className="cyber-input"
                placeholder="Why did this alert trigger? (Explanation)"
                value={newExplanation}
                onChange={(e) => setNewExplanation(e.target.value)}
              />
              <input
                className="cyber-input"
                placeholder="Recommended mitigation action..."
                value={newAction}
                onChange={(e) => setNewAction(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setShowCreate(false)} className="cyber-btn-secondary" style={{ padding: '8px 16px' }}>Cancel</button>
              <button type="submit" disabled={creating} className="cyber-btn-primary" style={{ padding: '8px 20px' }}>
                {creating ? 'Saving...' : 'Save Smart Alert'}
              </button>
            </div>
          </form>
        )}

        {/* Vector & Severity Filter Bar */}
        <div className="cyber-card" style={{ padding: '18px 20px', marginBottom: '22px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.74rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>SEVERITY:</span>
              {SEVERITIES.map((sev) => (
                <button
                  key={sev}
                  onClick={() => setSeverityFilter(sev)}
                  style={{
                    padding: '5px 12px',
                    borderRadius: '7px',
                    border: severityFilter === sev ? '1px solid var(--accent-cyan)' : '1px solid rgba(255,255,255,0.1)',
                    background: severityFilter === sev ? 'rgba(0,240,255,0.15)' : 'rgba(255,255,255,0.03)',
                    color: severityFilter === sev ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {sev === 'all' ? 'All Severities' : sev}
                </button>
              ))}
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
              <input type="checkbox" checked={unreadOnly} onChange={(e) => setUnreadOnly(e.target.checked)} style={{ accentColor: 'var(--accent-cyan)' }} />
              <span>Unread Only ({unreadCount})</span>
            </label>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <span style={{ fontSize: '0.74rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>SURFACE VECTOR:</span>
            {VECTORS.map((vec) => (
              <button
                key={vec}
                onClick={() => setVectorFilter(vec)}
                style={{
                  padding: '5px 12px',
                  borderRadius: '7px',
                  border: vectorFilter === vec ? '1px solid var(--accent-purple)' : '1px solid rgba(255,255,255,0.1)',
                  background: vectorFilter === vec ? 'rgba(168,85,247,0.18)' : 'rgba(255,255,255,0.03)',
                  color: vectorFilter === vec ? '#e9d5ff' : 'var(--text-secondary)',
                  fontSize: '0.8rem',
                  fontFamily: 'var(--font-mono)',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                {vec === 'url' && <Link2 size={13} />}
                {vec === 'email' && <Mail size={13} />}
                {vec === 'screenshot' && <ImageIcon size={13} />}
                <span>
                  {vec === 'all' ? 'All Vectors' : `${vec.toUpperCase()} (${vectorCounts[vec] || 0})`}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Alerts Feed */}
        {loading ? (
          <div className="cyber-card" style={{ padding: '48px', textAlign: 'center', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>
            <RefreshCw size={24} className="animate-spin" style={{ margin: '0 auto 10px' }} />
            <div>SYNCHRONIZING SMART ALERTS...</div>
          </div>
        ) : alerts.length === 0 ? (
          <div className="cyber-card" style={{ padding: '48px', textAlign: 'center' }}>
            <ShieldCheck size={42} color="var(--safe-green)" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ color: '#f8fafc' }}>No Smart Alerts Match Active Filters</h3>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {alerts.map((al) => {
              const sev = getSeverityBadge(al.severity);
              return (
                <div
                  key={al.id}
                  className="cyber-card"
                  style={{
                    borderColor: al.is_read ? 'rgba(255,255,255,0.08)' : sev.border,
                    background: al.is_read ? 'rgba(12,17,31,0.75)' : 'rgba(16,24,44,0.94)',
                    padding: '20px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      {!al.is_read && (
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: sev.color, boxShadow: `0 0 8px ${sev.color}` }} />
                      )}
                      <span style={{ padding: '3px 10px', borderRadius: '16px', fontSize: '0.72rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color: sev.color, background: sev.bg, border: `1px solid ${sev.border}` }}>
                        {al.severity} • Risk {al.risk_score}/100
                      </span>
                      <span style={{ padding: '3px 10px', borderRadius: '16px', fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', background: 'rgba(0,240,255,0.08)' }}>
                        {al.vector_type.toUpperCase()}
                      </span>
                      <span style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                        [{al.storage_source}]
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={13} />
                        {new Date(al.created_at).toLocaleString()}
                      </span>
                      <button
                        onClick={() => handleToggleRead(al)}
                        className="cyber-btn-secondary"
                        style={{ padding: '4px 10px', fontSize: '0.74rem' }}
                      >
                        {al.is_read ? 'Mark Unread' : 'Mark Read'}
                      </button>
                    </div>
                  </div>

                  <h3 style={{ fontSize: '1.08rem', color: '#f8fafc', margin: '0 0 8px' }}>{al.title}</h3>
                  <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '10px', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                    <Info size={15} color="var(--accent-cyan)" style={{ marginTop: '2px', flexShrink: 0 }} />
                    <span>{al.explanation}</span>
                  </div>
                  <div style={{ padding: '10px 12px', borderRadius: '8px', background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.2)', fontSize: '0.82rem', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <AlertTriangle size={14} color="var(--danger-crimson)" style={{ flexShrink: 0 }} />
                    <span><strong>Action:</strong> {al.recommended_action}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
