import React, { useState, useEffect } from 'react';
import { 
  Server, 
  Database, 
  Cpu, 
  ShieldCheck, 
  Users, 
  Activity, 
  Bell, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw,
  HardDrive
} from 'lucide-react';
import { getDashboardStats, checkBackendHealth } from '../services/api';

export default function AdminDashboard({ onShowToast }) {
  const [stats, setStats] = useState(null);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsData, healthData] = await Promise.all([
        getDashboardStats(),
        checkBackendHealth()
      ]);
      setStats(statsData);
      setHealth(healthData);
    } catch (err) {
      onShowToast({ type: 'danger', title: 'Admin Error', message: 'Failed to load system diagnostics.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="page-wrapper">
      <div className="container">
        
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                ADMINISTRATIVE OPERATIONS & CONTROL
              </span>
            </div>
            <h1 style={{ fontSize: '2.2rem', color: '#f8fafc' }}>
              Admin Operations Dashboard
            </h1>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Live infrastructure heartbeat, database status, and real-time security incident telemetry.
            </p>
          </div>

          <button
            onClick={fetchData}
            className="cyber-btn-secondary"
            style={{ padding: '8px 16px', fontSize: '0.85rem' }}
          >
            <RefreshCw size={14} />
            <span>Poll Health Status</span>
          </button>
        </div>

        {/* System Component Health Cards */}
        <div className="grid-4" style={{ marginBottom: '32px' }}>
          
          {/* Frontend */}
          <div className="cyber-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>FRONTEND ENGINE</span>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--safe-green)', boxShadow: '0 0 8px var(--safe-green)' }} />
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, fontFamily: 'var(--font-display)', color: '#f8fafc' }}>
              React + Vite 5
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--safe-green)', fontFamily: 'var(--font-mono)', marginTop: '6px' }}>
              Port 5173 • Online
            </div>
          </div>

          {/* Backend */}
          <div className="cyber-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>BACKEND SERVICE</span>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: health?.status === 'Operational' ? 'var(--safe-green)' : 'var(--danger-crimson)', boxShadow: '0 0 8px var(--safe-green)' }} />
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, fontFamily: 'var(--font-display)', color: '#f8fafc' }}>
              FastAPI + Uvicorn
            </div>
            <div style={{ fontSize: '0.78rem', color: health?.status === 'Operational' ? 'var(--safe-green)' : 'var(--danger-crimson)', fontFamily: 'var(--font-mono)', marginTop: '6px' }}>
              Port 8000 • {health?.status || 'Active'}
            </div>
          </div>

          {/* Database */}
          <div className="cyber-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>DATABASE ORM</span>
              <Database size={16} color="var(--accent-purple)" />
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, fontFamily: 'var(--font-display)', color: '#f8fafc' }}>
              SQLite 3 + SQLAlchemy
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--accent-purple)', fontFamily: 'var(--font-mono)', marginTop: '6px' }}>
              trust_layer.db • Synced
            </div>
          </div>

          {/* Analysis Engine */}
          <div className="cyber-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>ANALYSIS ENGINE</span>
              <Cpu size={16} color="var(--accent-cyan)" />
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, fontFamily: 'var(--font-display)', color: '#f8fafc' }}>
              Deterministic Trust Engine
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)', marginTop: '6px' }}>
              15 Heuristic Rules Loaded
            </div>
          </div>

        </div>

        {/* Operational Statistics */}
        <div className="grid-2" style={{ marginBottom: '32px' }}>
          
          {/* Left: Verification Metrics */}
          <div className="cyber-card">
            <h3 style={{ fontSize: '1.1rem', color: '#f8fafc', marginBottom: '18px' }}>
              Verification Stream Telemetry
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 14px', background: 'rgba(7, 10, 18, 0.6)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Total Audit Entries</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#f8fafc' }}>{stats?.total_verifications || 0}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 14px', background: 'rgba(7, 10, 18, 0.6)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>High-Risk Threats Flagged</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--danger-crimson)' }}>{stats?.high_risk_count || 0} ({stats?.high_risk_percentage || 0}%)</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 14px', background: 'rgba(7, 10, 18, 0.6)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Medium-Risk Cautions Flagged</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--warning-amber)' }}>{stats?.medium_risk_count || 0} ({stats?.medium_risk_percentage || 0}%)</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 14px', background: 'rgba(7, 10, 18, 0.6)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Benign Low-Risk Passed</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--safe-green)' }}>{stats?.low_risk_count || 0} ({stats?.low_risk_percentage || 0}%)</span>
              </div>
            </div>
          </div>

          {/* Right: Recent Security Alerts / Audit Feed */}
          <div className="cyber-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px' }}>
              <Bell size={18} color="var(--accent-purple)" />
              <h3 style={{ fontSize: '1.1rem', color: '#f8fafc' }}>
                System Security Incidents & Alerts
              </h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {stats?.recent_alerts && stats.recent_alerts.length > 0 ? (
                stats.recent_alerts.map((alert) => (
                  <div
                    key={alert.id}
                    style={{
                      background: 'rgba(7, 10, 18, 0.6)',
                      border: `1px solid ${alert.severity === 'High' ? 'rgba(239, 68, 68, 0.25)' : 'rgba(168, 85, 247, 0.25)'}`,
                      borderRadius: '8px',
                      padding: '12px 16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f8fafc', fontFamily: 'var(--font-sans)' }}>
                        {alert.title}
                      </span>
                      <span
                        style={{
                          fontSize: '0.68rem',
                          fontFamily: 'var(--font-mono)',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          color: alert.severity === 'High' ? 'var(--danger-crimson)' : 'var(--accent-purple)',
                          background: 'rgba(255, 255, 255, 0.05)'
                        }}
                      >
                        {alert.severity}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      {alert.details}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
                      {alert.timestamp} • Category: {alert.category}
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No security alerts registered.
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
