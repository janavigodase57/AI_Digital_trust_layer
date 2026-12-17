import React, { useState } from 'react';
import { 
  Sliders, 
  Moon, 
  Sun, 
  Bell, 
  Shield, 
  Trash2, 
  Server, 
  Zap, 
  RefreshCw,
  CheckCircle2,
  HardDrive
} from 'lucide-react';
import { clearAllHistory } from '../services/api';

export default function Settings({ theme, toggleTheme, onShowToast }) {
  const [animationsEnabled, setAnimationsEnabled] = useState(true);
  const [notifyOnComplete, setNotifyOnComplete] = useState(true);
  const [notifyOnHighRisk, setNotifyOnHighRisk] = useState(true);
  const [pingLatency, setPingLatency] = useState(null);
  const [pinging, setPinging] = useState(false);

  const handlePingBackend = async () => {
    setPinging(true);
    setPingLatency(null);
    const start = performance.now();
    try {
      const res = await fetch('http://localhost:8000/api/health');
      const end = performance.now();
      if (res.ok) {
        setPingLatency(Math.round(end - start));
        onShowToast({ type: 'success', title: 'Latency Test Complete', message: `Backend responded in ${Math.round(end - start)}ms.` });
      } else {
        throw new Error('Unhealthy status');
      }
    } catch (err) {
      setPingLatency('Offline');
      onShowToast({ type: 'danger', title: 'Ping Failed', message: 'FastAPI service on port 8000 is unreachable.' });
    } finally {
      setPinging(false);
    }
  };

  const handleClearHistory = async () => {
    if (!window.confirm('Are you sure you want to clear all verification records?')) return;
    try {
      await clearAllHistory();
      onShowToast({ type: 'info', title: 'History Cleared', message: 'All database verification logs purged.' });
    } catch (err) {
      onShowToast({ type: 'danger', title: 'Clear Failed', message: 'Failed to purge database records.' });
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: '850px' }}>
        
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              CONFIGURATION & PREFERENCES
            </span>
          </div>
          <h1 style={{ fontSize: '2.2rem', color: '#f8fafc' }}>
            System Settings
          </h1>
          <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Adjust visualization themes, notifications, database privacy, and test real-time backend latency.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Section 1: Appearance */}
          <div className="cyber-card">
            <h3 style={{ fontSize: '1.15rem', color: '#f8fafc', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sun size={18} color="var(--accent-cyan)" />
              <span>Appearance & Display</span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '0.92rem', color: '#f8fafc', fontWeight: 600 }}>Theme Mode</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Current: {theme === 'dark' ? 'Futuristic Cyber Dark' : 'Clean High-Contrast Light'}
                  </div>
                </div>
                <button
                  onClick={toggleTheme}
                  className="cyber-btn-secondary"
                  style={{ padding: '8px 18px', fontSize: '0.85rem' }}
                >
                  {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                  <span>Switch to {theme === 'dark' ? 'Light' : 'Dark'}</span>
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}>
                <div>
                  <div style={{ fontSize: '0.92rem', color: '#f8fafc', fontWeight: 600 }}>Particle & Orbital Animations</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Background nodes, laser scanning lines, and rotating orbital rings
                  </div>
                </div>
                <button
                  onClick={() => setAnimationsEnabled(!animationsEnabled)}
                  style={{
                    background: animationsEnabled ? 'var(--accent-cyan)' : 'rgba(255, 255, 255, 0.1)',
                    color: animationsEnabled ? '#06080e' : 'var(--text-muted)',
                    border: 'none',
                    borderRadius: '20px',
                    padding: '6px 14px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {animationsEnabled ? 'ENABLED' : 'PAUSED'}
                </button>
              </div>
            </div>
          </div>

          {/* Section 2: Notifications */}
          <div className="cyber-card">
            <h3 style={{ fontSize: '1.15rem', color: '#f8fafc', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Bell size={18} color="var(--accent-purple)" />
              <span>Notification Preferences</span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '0.92rem', color: '#f8fafc', fontWeight: 600 }}>Verification Completion Toasts</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Display popup toasts upon analysis finish</div>
                </div>
                <button
                  onClick={() => setNotifyOnComplete(!notifyOnComplete)}
                  style={{
                    background: notifyOnComplete ? 'var(--accent-purple)' : 'rgba(255, 255, 255, 0.1)',
                    color: notifyOnComplete ? '#ffffff' : 'var(--text-muted)',
                    border: 'none',
                    borderRadius: '20px',
                    padding: '6px 14px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {notifyOnComplete ? 'ACTIVE' : 'OFF'}
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}>
                <div>
                  <div style={{ fontSize: '0.92rem', color: '#f8fafc', fontWeight: 600 }}>High-Risk Threat Alerts</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Prominent warning alerts on high phishing scores</div>
                </div>
                <button
                  onClick={() => setNotifyOnHighRisk(!notifyOnHighRisk)}
                  style={{
                    background: notifyOnHighRisk ? 'var(--danger-crimson)' : 'rgba(255, 255, 255, 0.1)',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '20px',
                    padding: '6px 14px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {notifyOnHighRisk ? 'ACTIVE' : 'OFF'}
                </button>
              </div>
            </div>
          </div>

          {/* Section 3: Privacy & Data */}
          <div className="cyber-card">
            <h3 style={{ fontSize: '1.15rem', color: '#f8fafc', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Shield size={18} color="var(--safe-green)" />
              <span>Privacy & Storage Management</span>
            </h3>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <div style={{ fontSize: '0.92rem', color: '#f8fafc', fontWeight: 600 }}>Purge Database Logs</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Clear all historical URL, email, and screenshot verification records from SQLite
                </div>
              </div>

              <button
                onClick={handleClearHistory}
                className="cyber-btn-secondary"
                style={{ color: 'var(--danger-crimson)', borderColor: 'rgba(239, 68, 68, 0.3)', padding: '8px 16px', fontSize: '0.85rem' }}
              >
                <Trash2 size={14} />
                <span>Clear All History</span>
              </button>
            </div>
          </div>

          {/* Section 4: System Diagnostics */}
          <div className="cyber-card">
            <h3 style={{ fontSize: '1.15rem', color: '#f8fafc', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Server size={18} color="var(--accent-cyan)" />
              <span>Backend Connectivity & Latency Diagnostic</span>
            </h3>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <div style={{ fontSize: '0.92rem', color: '#f8fafc', fontWeight: 600 }}>FastAPI REST Endpoint</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                  Target: http://localhost:8000/api/health
                </div>
                {pingLatency !== null && (
                  <div style={{ fontSize: '0.85rem', color: typeof pingLatency === 'number' ? 'var(--safe-green)' : 'var(--danger-crimson)', fontFamily: 'var(--font-mono)', marginTop: '6px', fontWeight: 600 }}>
                    Round-Trip Response Time: {pingLatency} {typeof pingLatency === 'number' ? 'ms' : ''}
                  </div>
                )}
              </div>

              <button
                onClick={handlePingBackend}
                disabled={pinging}
                className="cyber-btn-primary"
                style={{ padding: '8px 18px', fontSize: '0.85rem' }}
              >
                <Zap size={14} />
                <span>{pinging ? 'Pinging...' : 'Test API Ping'}</span>
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
