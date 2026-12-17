import React, { useState, useEffect } from 'react';
import {
  ShieldPlus,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Info,
  KeyRound,
  Smartphone,
  MailWarning,
  UserCheck
} from 'lucide-react';
import { getSecurityRecommendations } from '../services/api';

export default function RecommendationsCenter({ onShowToast }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await getSecurityRecommendations();
      setData(res);
    } catch (err) {
      onShowToast?.({ type: 'danger', title: 'Error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getGuideIcon = (id) => {
    if (id.includes('password')) return <KeyRound size={18} color="var(--accent-cyan)" />;
    if (id.includes('otp')) return <Smartphone size={18} color="var(--accent-purple)" />;
    if (id.includes('phishing')) return <MailWarning size={18} color="var(--warning-amber)" />;
    return <UserCheck size={18} color="var(--safe-green)" />;
  };

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: '1120px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
          <div>
            <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--safe-green)', letterSpacing: '0.08em' }}>
              ADVANCED SECURITY MODULE 07 • ADAPTIVE PLAYBOOKS
            </div>
            <h1 style={{ fontSize: '2.1rem', color: '#f8fafc', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <ShieldPlus size={30} color="var(--safe-green)" />
              <span>Security Recommendations Center</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: '4px' }}>
              Personalized safety actions tailored from observed threat indicators, paired with core Password, OTP, and Account Protection playbooks.
            </p>
          </div>

          <button onClick={loadData} className="cyber-btn-secondary" style={{ padding: '8px 14px', fontSize: '0.84rem' }}>
            <RefreshCw size={14} />
            <span>Re-evaluate Archive</span>
          </button>
        </div>

        {loading || !data ? (
          <div className="cyber-card" style={{ padding: '48px', textAlign: 'center', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>
            <RefreshCw size={24} className="animate-spin" style={{ margin: '0 auto 10px' }} />
            <div>SYNTHESIZING PERSONALIZED RECOMMENDATIONS...</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '26px' }}>
            {/* Archive Summary */}
            <div className="grid-3">
              <div className="cyber-card" style={{ padding: '18px' }}>
                <div style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>RECORDS INSPECTED (READ-ONLY)</div>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#f8fafc', marginTop: '4px' }}>{data.analyzed_records_inspected}</div>
              </div>
              <div className="cyber-card" style={{ padding: '18px' }}>
                <div style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>HIGH-RISK DETECTIONS OBSERVED</div>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--danger-crimson)', marginTop: '4px' }}>{data.high_risk_records_observed}</div>
              </div>
              <div className="cyber-card" style={{ padding: '18px' }}>
                <div style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>ACTIVE PERSONALIZED RULES</div>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--safe-green)', marginTop: '4px' }}>{data.personalized_recommendations.length}</div>
              </div>
            </div>

            {/* Personalized Recommendations */}
            <div>
              <h2 style={{ fontSize: '1.25rem', color: '#f8fafc', marginBottom: '14px' }}>
                Personalized Threat-Driven Recommendations
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {data.personalized_recommendations.map((rec) => {
                  const pColor = rec.priority === 'Critical' ? 'var(--danger-crimson)' : rec.priority === 'High' ? 'var(--warning-amber)' : 'var(--accent-cyan)';
                  return (
                    <div key={rec.id} className="cyber-card" style={{ borderColor: pColor, padding: '20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                        <span style={{ padding: '3px 10px', borderRadius: '14px', fontSize: '0.72rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color: pColor, background: 'rgba(255,255,255,0.05)', border: `1px solid ${pColor}` }}>
                          {rec.priority.toUpperCase()} PRIORITY
                        </span>
                        <h3 style={{ fontSize: '1.08rem', color: '#f8fafc', margin: 0 }}>{rec.title}</h3>
                      </div>

                      <div style={{ padding: '8px 12px', borderRadius: '8px', background: 'rgba(0,240,255,0.06)', border: '1px solid rgba(0,240,255,0.18)', fontSize: '0.82rem', color: 'var(--accent-cyan)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Info size={15} style={{ flexShrink: 0 }} />
                        <span><strong>Why displayed:</strong> {rec.why_displayed}</span>
                      </div>

                      <ul style={{ margin: 0, paddingLeft: '20px', color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.65 }}>
                        {rec.actions.map((act, i) => (
                          <li key={i}>{act}</li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Core Safety Playbooks */}
            <div>
              <h2 style={{ fontSize: '1.25rem', color: '#f8fafc', marginBottom: '14px' }}>
                Core Digital Hygiene Playbooks (Password, OTP, Phishing & Account Safety)
              </h2>
              <div className="grid-2">
                {data.playbook_guides.map((guide) => (
                  <div key={guide.id} className="cyber-card" style={{ padding: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                      {getGuideIcon(guide.id)}
                      <div>
                        <div style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)' }}>{guide.category.toUpperCase()}</div>
                        <h3 style={{ fontSize: '1.02rem', color: '#f8fafc', margin: 0 }}>{guide.title}</h3>
                      </div>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '10px' }}>
                      <strong>Why shown:</strong> {guide.why_displayed}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {guide.steps.map((step, idx) => (
                        <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                          <CheckCircle2 size={14} color="var(--safe-green)" style={{ marginTop: '3px', flexShrink: 0 }} />
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
