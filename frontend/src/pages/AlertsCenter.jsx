import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCheck, 
  Trash2, 
  Filter, 
  RefreshCw, 
  CheckCircle2, 
  ExternalLink,
  Info,
  Clock,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { 
  getThreatAlerts, 
  markAlertAsRead, 
  markAllAlertsAsRead, 
  deleteThreatAlert 
} from '../services/api';

export default function AlertsCenter({ onNavigate, onShowToast }) {
  const [alerts, setAlerts] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAlerts = async () => {
    try {
      setRefreshing(true);
      const res = await getThreatAlerts({
        severity: filterSeverity,
        unread_only: unreadOnly
      });
      setAlerts(res.alerts || []);
      setUnreadCount(res.unread_count || 0);
    } catch (err) {
      console.error('Failed to fetch threat alerts:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, [filterSeverity, unreadOnly]);

  const handleMarkRead = async (id) => {
    try {
      await markAlertAsRead(id);
      setAlerts((prev) =>
        prev.map((a) => (a.id === id ? { ...a, is_read: true } : a))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
      onShowToast({
        type: 'info',
        title: 'Alert Updated',
        message: 'Marked as read.',
        duration: 2000
      });
    } catch (err) {
      onShowToast({
        type: 'error',
        title: 'Error',
        message: err.message,
        duration: 3000
      });
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllAlertsAsRead();
      setAlerts((prev) => prev.map((a) => ({ ...a, is_read: true })));
      setUnreadCount(0);
      onShowToast({
        type: 'success',
        title: 'All Alerts Marked Read',
        message: 'Your notification center has been updated.',
        duration: 2500
      });
    } catch (err) {
      onShowToast({
        type: 'error',
        title: 'Error',
        message: err.message,
        duration: 3000
      });
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteThreatAlert(id);
      setAlerts((prev) => prev.filter((a) => a.id !== id));
      onShowToast({
        type: 'info',
        title: 'Alert Dismissed',
        message: 'Notification removed from your history.',
        duration: 2000
      });
    } catch (err) {
      onShowToast({
        type: 'error',
        title: 'Error',
        message: err.message,
        duration: 3000
      });
    }
  };

  const getSeverityStyle = (severity) => {
    switch ((severity || '').toLowerCase()) {
      case 'critical':
        return {
          bg: 'rgba(239, 68, 68, 0.12)',
          border: 'var(--danger-crimson)',
          text: 'var(--danger-crimson)'
        };
      case 'high':
        return {
          bg: 'rgba(244, 63, 94, 0.12)',
          border: '#f43f5e',
          text: '#f43f5e'
        };
      case 'medium':
        return {
          bg: 'rgba(245, 158, 11, 0.12)',
          border: 'var(--warning-amber)',
          text: 'var(--warning-amber)'
        };
      default:
        return {
          bg: 'rgba(0, 240, 255, 0.1)',
          border: 'var(--accent-cyan)',
          text: 'var(--accent-cyan)'
        };
    }
  };

  return (
    <div className="container" style={{ padding: '40px 20px', maxWidth: '1080px' }}>
      
      {/* Header Banner */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '28px'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid var(--danger-crimson)',
                boxShadow: '0 0 20px rgba(239, 68, 68, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--danger-crimson)'
              }}
            >
              <Bell size={22} />
            </div>
            <div>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                Alerts <span style={{ color: 'var(--danger-crimson)' }}>Center</span>
              </h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>
                Centralized real-time log of high-risk indicators, phishing alerts, and quarantine actions
              </p>
            </div>
          </div>
        </div>

        {/* Global Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={fetchAlerts}
            disabled={refreshing}
            className="btn btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}
          >
            <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>

          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="btn btn-primary"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.85rem',
                background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)'
              }}
            >
              <CheckCheck size={16} />
              <span>Mark All as Read ({unreadCount})</span>
            </button>
          )}
        </div>
      </div>

      {/* Safety Notice & Educational Disclaimer */}
      <div
        style={{
          padding: '12px 18px',
          borderRadius: '12px',
          background: 'rgba(0, 240, 255, 0.05)',
          border: '1px solid rgba(0, 240, 255, 0.2)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          fontSize: '0.82rem',
          color: 'var(--text-secondary)',
          marginBottom: '24px'
        }}
      >
        <Info size={18} color="var(--accent-cyan)" style={{ flexShrink: 0 }} />
        <span>
          <strong>Proactive Threat Notice:</strong> Threat alerts are deterministic heuristic risk assessments generated upon detecting credential requests, deceptive links, or disposable infrastructure. No digital tool guarantees 100% safety; always verify unexpected communications through authentic channels.
        </span>
      </div>

      {/* Filter Tabs */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '20px',
          paddingBottom: '14px',
          borderBottom: '1px solid var(--border-subtle)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {['all', 'critical', 'high', 'medium'].map((sev) => (
            <button
              key={sev}
              onClick={() => setFilterSeverity(sev)}
              style={{
                padding: '6px 14px',
                borderRadius: '8px',
                border: filterSeverity === sev ? '1px solid var(--accent-cyan)' : '1px solid var(--border-subtle)',
                background: filterSeverity === sev ? 'rgba(0, 240, 255, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                color: filterSeverity === sev ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                fontFamily: 'var(--font-display)',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer',
                textTransform: 'capitalize'
              }}
            >
              {sev === 'all' ? 'All Severities' : `${sev} Threats`}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={unreadOnly}
              onChange={(e) => setUnreadOnly(e.target.checked)}
              style={{ accentColor: 'var(--accent-cyan)', cursor: 'pointer' }}
            />
            <span>Unread Only ({unreadCount})</span>
          </label>
        </div>
      </div>

      {/* Alerts List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
          <RefreshCw size={32} className="animate-spin" style={{ margin: '0 auto 16px' }} />
          <div>Loading real-time threat intelligence...</div>
        </div>
      ) : alerts.length === 0 ? (
        <div
          className="card-cyber-glow"
          style={{
            textAlign: 'center',
            padding: '50px 20px',
            background: 'rgba(12, 17, 31, 0.7)',
            borderRadius: '16px'
          }}
        >
          <ShieldCheck size={48} color="var(--safe-green)" style={{ margin: '0 auto 16px' }} />
          <h3 style={{ fontFamily: 'var(--font-display)', color: '#f8fafc', margin: 0 }}>
            No Active Threat Alerts
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: '6px' }}>
            {unreadOnly
              ? 'All threat notifications have been reviewed and acknowledged.'
              : 'No alerts match your current filter criteria.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {alerts.map((alert) => {
            const sevStyle = getSeverityStyle(alert.severity);
            const dateStr = new Date(alert.created_at).toLocaleString();

            return (
              <div
                key={alert.id}
                className="card-cyber-glow"
                style={{
                  background: alert.is_read ? 'rgba(12, 17, 31, 0.75)' : 'rgba(16, 23, 42, 0.95)',
                  border: alert.is_read ? '1px solid var(--border-subtle)' : `1px solid ${sevStyle.border}`,
                  boxShadow: alert.is_read ? 'none' : `0 0 15px ${sevStyle.border}22`,
                  borderRadius: '14px',
                  padding: '20px',
                  transition: 'all 0.2s ease',
                  position: 'relative'
                }}
              >
                {/* Header Line */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    
                    {/* Unread Indicator Dot */}
                    {!alert.is_read && (
                      <span
                        title="Unread Alert"
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          background: sevStyle.text,
                          boxShadow: `0 0 8px ${sevStyle.text}`,
                          flexShrink: 0
                        }}
                      />
                    )}

                    {/* Severity Badge */}
                    <span
                      style={{
                        padding: '3px 10px',
                        borderRadius: '20px',
                        background: sevStyle.bg,
                        border: `1px solid ${sevStyle.border}`,
                        color: sevStyle.text,
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        fontFamily: 'var(--font-mono)'
                      }}
                    >
                      {alert.severity} • Risk {alert.risk_score}/100
                    </span>

                    {/* Category */}
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                      [{alert.category}]
                    </span>
                  </div>

                  {/* Timestamp & Actions */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      <Clock size={13} />
                      <span>{dateStr}</span>
                    </div>

                    {!alert.is_read && (
                      <button
                        onClick={() => handleMarkRead(alert.id)}
                        title="Mark as Read"
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--accent-cyan)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '0.75rem'
                        }}
                      >
                        <CheckCheck size={14} />
                        <span>Acknowledge</span>
                      </button>
                    )}

                    <button
                      onClick={() => handleDelete(alert.id)}
                      title="Dismiss Alert"
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-muted)',
                        cursor: 'pointer',
                        padding: '4px'
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {/* Title */}
                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.05rem',
                    fontWeight: 700,
                    color: '#f8fafc',
                    margin: '10px 0 8px'
                  }}
                >
                  {alert.title}
                </h3>

                {/* Reasons List */}
                {alert.reasons && alert.reasons.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', margin: '10px 0' }}>
                    {alert.reasons.map((r, i) => (
                      <span
                        key={i}
                        style={{
                          padding: '4px 10px',
                          borderRadius: '6px',
                          background: 'rgba(255, 255, 255, 0.04)',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                          fontSize: '0.75rem',
                          color: 'var(--text-secondary)'
                        }}
                      >
                        ⚠ {typeof r === 'string' ? r : r.factor || 'Risk factor'}
                      </span>
                    ))}
                  </div>
                )}

                {/* Recommended Action */}
                <div
                  style={{
                    marginTop: '12px',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    background: 'rgba(239, 68, 68, 0.06)',
                    border: '1px solid rgba(239, 68, 68, 0.2)',
                    fontSize: '0.8rem',
                    color: 'var(--text-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <AlertTriangle size={15} color="var(--danger-crimson)" style={{ flexShrink: 0 }} />
                  <span><strong>Recommended:</strong> {alert.recommended_action}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
