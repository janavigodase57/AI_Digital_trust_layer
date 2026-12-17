import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  ShieldAlert, 
  Activity, 
  TrendingUp, 
  Link2, 
  Mail, 
  Image as ImageIcon,
  Clock,
  ArrowUpRight,
  Eye,
  RefreshCw,
  Bell,
  Shield,
  CheckCircle2,
  ArrowRight,
  Zap,
  BookOpen
} from 'lucide-react';
import { getDashboardStats } from '../services/api';
import Modal from '../components/Modal';

export default function Dashboard({ onNavigate, onShowToast }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const data = await getDashboardStats();
      setStats(data);
    } catch (err) {
      onShowToast({ type: 'danger', title: 'Dashboard Error', message: 'Failed to retrieve telemetry data.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading && !stats) {
    return (
      <div className="page-wrapper" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>
          <RefreshCw className="animate-orbit-fast" size={22} />
          <span>LOADING TELEMETRY METRICS...</span>
        </div>
      </div>
    );
  }

  const {
    total_verifications = 0,
    low_risk_count = 0,
    medium_risk_count = 0,
    high_risk_count = 0,
    low_risk_percentage = 0,
    medium_risk_percentage = 0,
    high_risk_percentage = 0,
    type_distribution = { urls: 0, emails: 0, screenshots: 0 },
    daily_activity = [],
    recent_verifications = [],
    recent_alerts = []
  } = stats || {};

  return (
    <div className="page-wrapper">
      <div className="container">
        
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                SECURITY INTELLIGENCE MONITOR
              </span>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--safe-green)' }} />
            </div>
            <h1 style={{ fontSize: '2rem', color: '#f8fafc', marginTop: '4px' }}>
              Command Center Dashboard
            </h1>
          </div>

          <button
            onClick={fetchStats}
            className="cyber-btn-secondary"
            style={{ padding: '8px 16px', fontSize: '0.85rem' }}
          >
            <RefreshCw size={14} />
            <span>Refresh Telemetry</span>
          </button>
        </div>

        {/* 4 Stat Overview Cards */}
        <div className="grid-4" style={{ marginBottom: '32px' }}>
          
          {/* Card 1: Total Verifications */}
          <div className="cyber-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>TOTAL VERIFIED</span>
              <Activity size={18} color="var(--accent-cyan)" />
            </div>
            <div style={{ fontSize: '2.2rem', fontWeight: 800, fontFamily: 'var(--font-display)', color: '#f8fafc' }}>
              {total_verifications}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px', fontSize: '0.75rem', color: 'var(--safe-green)', fontFamily: 'var(--font-mono)' }}>
              <TrendingUp size={13} />
              <span>+18.4% this week</span>
            </div>
          </div>

          {/* Card 2: Low Risk */}
          <div className="cyber-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>LOW RISK (SAFE)</span>
              <ShieldCheck size={18} color="var(--safe-green)" />
            </div>
            <div style={{ fontSize: '2.2rem', fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--safe-green)' }}>
              {low_risk_count}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px', fontSize: '0.75rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
              <span>{low_risk_percentage}% of total stream</span>
            </div>
          </div>

          {/* Card 3: Medium Risk */}
          <div className="cyber-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>MEDIUM RISK</span>
              <AlertTriangle size={18} color="var(--warning-amber)" />
            </div>
            <div style={{ fontSize: '2.2rem', fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--warning-amber)' }}>
              {medium_risk_count}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px', fontSize: '0.75rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
              <span>{medium_risk_percentage}% of total stream</span>
            </div>
          </div>

          {/* Card 4: High Risk */}
          <div className="cyber-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>HIGH RISK (SUSPICIOUS)</span>
              <ShieldAlert size={18} color="var(--danger-crimson)" />
            </div>
            <div style={{ fontSize: '2.2rem', fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--danger-crimson)' }}>
              {high_risk_count}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px', fontSize: '0.75rem', color: 'var(--danger-crimson)', fontFamily: 'var(--font-mono)' }}>
              <span>{high_risk_percentage}% threat mitigation</span>
            </div>
          </div>

        </div>

        {/* 3 Interactive Analytics Charts */}
        <div className="grid-3" style={{ marginBottom: '36px' }}>
          
          {/* Chart 1: Risk Distribution (Donut Chart) */}
          <div className="cyber-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1rem', color: '#f8fafc', alignSelf: 'flex-start', marginBottom: '16px' }}>
              Risk Distribution
            </h3>

            <div style={{ position: 'relative', width: '180px', height: '180px', margin: '10px 0' }}>
              <svg width="180" height="180" viewBox="0 0 180 180" style={{ transform: 'rotate(-90deg)' }}>
                {/* SVG Donut Ring Segments */}
                <circle cx="90" cy="90" r="70" fill="transparent" stroke="rgba(255,255,255,0.05)" strokeWidth="22" />
                
                {/* Safe segment */}
                <circle
                  cx="90" cy="90" r="70"
                  fill="transparent"
                  stroke="var(--safe-green)"
                  strokeWidth="22"
                  strokeDasharray={`${(low_risk_percentage / 100) * 440} 440`}
                  strokeDashoffset="0"
                  style={{ transition: 'stroke-dasharray 1s ease' }}
                />

                {/* Medium segment */}
                <circle
                  cx="90" cy="90" r="70"
                  fill="transparent"
                  stroke="var(--warning-amber)"
                  strokeWidth="22"
                  strokeDasharray={`${(medium_risk_percentage / 100) * 440} 440`}
                  strokeDashoffset={`-${(low_risk_percentage / 100) * 440}`}
                  style={{ transition: 'stroke-dasharray 1s ease' }}
                />

                {/* High segment */}
                <circle
                  cx="90" cy="90" r="70"
                  fill="transparent"
                  stroke="var(--danger-crimson)"
                  strokeWidth="22"
                  strokeDasharray={`${(high_risk_percentage / 100) * 440} 440`}
                  strokeDashoffset={`-${((low_risk_percentage + medium_risk_percentage) / 100) * 440}`}
                  style={{ transition: 'stroke-dasharray 1s ease' }}
                />
              </svg>

              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'var(--font-display)', color: '#f8fafc' }}>
                  {total_verifications}
                </span>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>TOTAL</span>
              </div>
            </div>

            {/* Legend */}
            <div style={{ display: 'flex', justifyContent: 'space-around', width: '100%', marginTop: '12px', fontSize: '0.78rem', fontFamily: 'var(--font-mono)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--safe-green)' }} />
                <span>Low ({low_risk_count})</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--warning-amber)' }} />
                <span>Med ({medium_risk_count})</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--danger-crimson)' }} />
                <span>High ({high_risk_count})</span>
              </div>
            </div>
          </div>

          {/* Chart 2: Daily Verification Activity (Bar Chart) */}
          <div className="cyber-card">
            <h3 style={{ fontSize: '1rem', color: '#f8fafc', marginBottom: '16px' }}>
              Verification Activity (7-Day Trend)
            </h3>

            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: '180px', paddingTop: '20px', paddingBottom: '10px' }}>
              {daily_activity.map((item, i) => {
                const maxVal = Math.max(...daily_activity.map(d => d.count), 5);
                const heightPct = Math.max(15, (item.count / maxVal) * 100);

                return (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', flex: 1 }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>
                      {item.count}
                    </span>
                    <div
                      style={{
                        width: '24px',
                        height: `${heightPct}%`,
                        background: 'linear-gradient(180deg, var(--accent-cyan) 0%, rgba(0, 240, 255, 0.2) 100%)',
                        borderRadius: '6px 6px 2px 2px',
                        boxShadow: '0 0 10px rgba(0, 240, 255, 0.25)',
                        transition: 'height 0.6s ease'
                      }}
                    />
                    <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                      {item.date}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Chart 3: Verification Type Distribution (Progress Bars) */}
          <div className="cyber-card">
            <h3 style={{ fontSize: '1rem', color: '#f8fafc', marginBottom: '20px' }}>
              Vector Breakdown
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {/* URLs */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.82rem', fontFamily: 'var(--font-mono)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc' }}>
                    <Link2 size={14} color="var(--accent-cyan)" />
                    <span>URLs Verified</span>
                  </span>
                  <span style={{ color: 'var(--accent-cyan)' }}>{type_distribution.urls}</span>
                </div>
                <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '999px', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${total_verifications > 0 ? (type_distribution.urls / total_verifications) * 100 : 0}%`,
                      height: '100%',
                      background: 'var(--accent-cyan)',
                      boxShadow: '0 0 10px var(--accent-cyan-glow)'
                    }}
                  />
                </div>
              </div>

              {/* Emails */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.82rem', fontFamily: 'var(--font-mono)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc' }}>
                    <Mail size={14} color="var(--accent-purple)" />
                    <span>Emails Verified</span>
                  </span>
                  <span style={{ color: 'var(--accent-purple)' }}>{type_distribution.emails}</span>
                </div>
                <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '999px', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${total_verifications > 0 ? (type_distribution.emails / total_verifications) * 100 : 0}%`,
                      height: '100%',
                      background: 'var(--accent-purple)',
                      boxShadow: '0 0 10px var(--accent-purple-glow)'
                    }}
                  />
                </div>
              </div>

              {/* Screenshots */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.82rem', fontFamily: 'var(--font-mono)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc' }}>
                    <ImageIcon size={14} color="#38bdf8" />
                    <span>Screenshots Analyzed</span>
                  </span>
                  <span style={{ color: '#38bdf8' }}>{type_distribution.screenshots}</span>
                </div>
                <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '999px', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${total_verifications > 0 ? (type_distribution.screenshots / total_verifications) * 100 : 0}%`,
                      height: '100%',
                      background: '#38bdf8',
                      boxShadow: '0 0 10px rgba(56,189,248,0.3)'
                    }}
                  />
                </div>
              </div>
            </div>

            <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Multi-Surface Coverage</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--safe-green)', fontFamily: 'var(--font-mono)' }}>100% Operational</span>
            </div>
          </div>

        </div>

        {/* Quick Action Verification Hub */}
        <div 
          className="cyber-card" 
          style={{ 
            marginBottom: '32px', 
            padding: '18px 24px', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between', 
            flexWrap: 'wrap', 
            gap: '16px',
            background: 'linear-gradient(90deg, rgba(12, 17, 30, 0.9) 0%, rgba(18, 25, 45, 0.8) 100%)',
            border: '1px solid rgba(0, 240, 255, 0.2)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(0, 240, 255, 0.1)', border: '1px solid var(--accent-cyan)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={20} color="var(--accent-cyan)" />
            </div>
            <div>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f8fafc', fontFamily: 'var(--font-sans)' }}>
                Rapid Artifact Verification Actions
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Directly dispatch new digital payloads into the explainable verification engine
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <button
              onClick={() => onNavigate('verify-url')}
              className="cyber-btn-secondary"
              style={{ padding: '8px 14px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <Link2 size={14} color="var(--accent-cyan)" />
              <span>Verify URL</span>
            </button>
            <button
              onClick={() => onNavigate('verify-email')}
              className="cyber-btn-secondary"
              style={{ padding: '8px 14px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <Mail size={14} color="var(--accent-purple)" />
              <span>Verify Email</span>
            </button>
            <button
              onClick={() => onNavigate('verify-screenshot')}
              className="cyber-btn-secondary"
              style={{ padding: '8px 14px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <ImageIcon size={14} color="#38bdf8" />
              <span>Analyze Screenshot</span>
            </button>
            <button
              onClick={() => onNavigate('threat-center')}
              className="cyber-btn-secondary"
              style={{ padding: '8px 14px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px', borderColor: 'rgba(168, 85, 247, 0.4)' }}
            >
              <BookOpen size={14} color="var(--accent-purple)" />
              <span>Threat Intelligence</span>
            </button>
          </div>
        </div>

        {/* Risk Summaries & System Incident Alerts Section */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '24px', marginBottom: '32px' }}>
          
          {/* Left: Risk Breakdown Summary */}
          <div className="cyber-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Shield size={18} color="var(--accent-cyan)" />
                  <h3 style={{ fontSize: '1.1rem', color: '#f8fafc' }}>
                    Executive Risk Posture Summary
                  </h3>
                </div>
                <span style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', background: 'rgba(0, 240, 255, 0.1)', padding: '3px 8px', borderRadius: '4px' }}>
                  AUDIT AGGREGATE
                </span>
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '18px', lineHeight: 1.5 }}>
                Cumulative risk analysis across all scanned URLs, headers, and visual interface screenshots stored in the verification database.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {/* High Risk summary */}
                <div style={{ background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: '8px', padding: '12px 14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--danger-crimson)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <ShieldAlert size={14} />
                      High Risk Threats Mitigated
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--danger-crimson)', fontSize: '0.88rem' }}>
                      {high_risk_count} ({high_risk_percentage}%)
                    </span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Exploitation vectors, phishing lookalikes, disposable senders & urgent lures blocked.
                  </div>
                </div>

                {/* Medium Risk summary */}
                <div style={{ background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.25)', borderRadius: '8px', padding: '12px 14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--warning-amber)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <AlertTriangle size={14} />
                      Caution / Anomalous Flagged Items
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--warning-amber)', fontSize: '0.88rem' }}>
                      {medium_risk_count} ({medium_risk_percentage}%)
                    </span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Heuristic anomalies, unencrypted protocols, and redirect shorteners requiring scrutiny.
                  </div>
                </div>

                {/* Low Risk summary */}
                <div style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: '8px', padding: '12px 14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--safe-green)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <CheckCircle2 size={14} />
                      Verified Safe / Low-Risk Artifacts
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--safe-green)', fontSize: '0.88rem' }}>
                      {low_risk_count} ({low_risk_percentage}%)
                    </span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Clean digital destinations with valid TLS certificates and authentic domain authority.
                  </div>
                </div>
              </div>
            </div>

            {/* Global platform trust health bar */}
            <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', fontSize: '0.78rem', fontFamily: 'var(--font-mono)' }}>
                <span style={{ color: 'var(--text-secondary)' }}>PLATFORM OVERALL TRUST INDEX</span>
                <span style={{ color: 'var(--accent-cyan)', fontWeight: 700 }}>
                  {total_verifications > 0 ? Math.round(((low_risk_count * 95) + (medium_risk_count * 55) + (high_risk_count * 15)) / total_verifications) : 100} / 100
                </span>
              </div>
              <div style={{ width: '100%', height: '6px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '999px', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${total_verifications > 0 ? Math.round(((low_risk_count * 95) + (medium_risk_count * 55) + (high_risk_count * 15)) / total_verifications) : 100}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, var(--danger-crimson) 0%, var(--warning-amber) 50%, var(--safe-green) 100%)',
                    borderRadius: '999px'
                  }}
                />
              </div>
            </div>
          </div>

          {/* Right: Real-time Incident & Alert Feed */}
          <div className="cyber-card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Bell size={18} color="var(--accent-purple)" />
                <h3 style={{ fontSize: '1.1rem', color: '#f8fafc' }}>
                  Live Security Alerts & Incident Feed
                </h3>
              </div>
              <span style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--safe-green)', background: 'rgba(16, 185, 129, 0.1)', padding: '3px 8px', borderRadius: '4px' }}>
                LIVE FEED
              </span>
            </div>

            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Real-time security telemetry events detected by the rule execution engine.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {recent_alerts && recent_alerts.length > 0 ? (
                recent_alerts.map((alert) => (
                  <div
                    key={alert.id}
                    style={{
                      background: 'rgba(7, 10, 18, 0.65)',
                      border: `1px solid ${alert.severity === 'High' ? 'rgba(239, 68, 68, 0.3)' : alert.severity === 'Medium' ? 'rgba(245, 158, 11, 0.3)' : 'rgba(168, 85, 247, 0.3)'}`,
                      borderRadius: '8px',
                      padding: '12px 14px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f8fafc', fontFamily: 'var(--font-sans)' }}>
                        {alert.title}
                      </span>
                      <span
                        style={{
                          fontSize: '0.68rem',
                          fontFamily: 'var(--font-mono)',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          fontWeight: 700,
                          color: alert.severity === 'High' ? 'var(--danger-crimson)' : alert.severity === 'Medium' ? 'var(--warning-amber)' : 'var(--accent-cyan)',
                          background: alert.severity === 'High' ? 'rgba(239, 68, 68, 0.15)' : alert.severity === 'Medium' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(0, 240, 255, 0.15)'
                        }}
                      >
                        {alert.severity}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                      {alert.details}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)', marginTop: '2px' }}>
                      {alert.timestamp} • Vector: {alert.category}
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  No active security events flagged. System running smoothly.
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Recent Verifications Table */}
        <div className="cyber-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h3 style={{ fontSize: '1.15rem', color: '#f8fafc' }}>
                Recent Verification Stream
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Live feed of incoming content validation requests
              </p>
            </div>

            <button
              onClick={() => onNavigate('history')}
              className="cyber-btn-secondary"
              style={{ padding: '8px 16px', fontSize: '0.85rem' }}
            >
              <span>View Full History</span>
              <ArrowUpRight size={14} />
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)', color: 'var(--text-muted)', fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}>
                  <th style={{ padding: '12px 14px' }}>TYPE</th>
                  <th style={{ padding: '12px 14px' }}>INPUT CONTENT</th>
                  <th style={{ padding: '12px 14px' }}>TRUST SCORE</th>
                  <th style={{ padding: '12px 14px' }}>RISK LEVEL</th>
                  <th style={{ padding: '12px 14px' }}>VERDICT</th>
                  <th style={{ padding: '12px 14px', textAlign: 'right' }}>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {recent_verifications.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
                      No verifications recorded yet. Try analyzing a URL, email, or screenshot!
                    </td>
                  </tr>
                ) : (
                  recent_verifications.map((item) => (
                    <tr
                      key={item.id}
                      style={{
                        borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                        transition: 'background 0.15s ease'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      <td style={{ padding: '14px', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}>
                        <span style={{ textTransform: 'uppercase', color: item.type === 'url' ? 'var(--accent-cyan)' : item.type === 'email' ? 'var(--accent-purple)' : '#38bdf8' }}>
                          {item.type}
                        </span>
                      </td>

                      <td style={{ padding: '14px', fontSize: '0.85rem', fontFamily: 'var(--font-mono)', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#f8fafc' }}>
                        {item.input_value}
                      </td>

                      <td style={{ padding: '14px', fontSize: '0.9rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color: item.trust_score >= 70 ? 'var(--safe-green)' : item.trust_score >= 40 ? 'var(--warning-amber)' : 'var(--danger-crimson)' }}>
                        {item.trust_score} / 100
                      </td>

                      <td style={{ padding: '14px' }}>
                        <span className={item.risk_level === 'Low Risk' ? 'badge-low' : item.risk_level === 'Medium Risk' ? 'badge-medium' : 'badge-high'}>
                          {item.risk_level}
                        </span>
                      </td>

                      <td style={{ padding: '14px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        {item.result}
                      </td>

                      <td style={{ padding: '14px', textAlign: 'right' }}>
                        <button
                          onClick={() => setSelectedItem(item)}
                          style={{
                            background: 'rgba(0, 240, 255, 0.1)',
                            border: '1px solid rgba(0, 240, 255, 0.25)',
                            borderRadius: '6px',
                            color: 'var(--accent-cyan)',
                            padding: '6px 12px',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            fontSize: '0.78rem',
                            fontFamily: 'var(--font-mono)'
                          }}
                        >
                          <Eye size={13} />
                          <span>Inspect</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Modal for detail inspection */}
      <Modal
        isOpen={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        data={selectedItem}
      />
    </div>
  );
}
