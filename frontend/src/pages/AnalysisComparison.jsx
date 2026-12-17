import React, { useState, useEffect } from 'react';
import {
  GitCompare,
  RefreshCw,
  ArrowRight,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { getComparableRecords, compareTwoReports } from '../services/api';

export default function AnalysisComparison({ onShowToast }) {
  const [records, setRecords] = useState([]);
  const [idA, setIdA] = useState('');
  const [idB, setIdB] = useState('');
  const [comparison, setComparison] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [comparing, setComparing] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getComparableRecords();
        const recs = res.records || [];
        setRecords(recs);
        if (recs.length >= 2) {
          setIdA(String(recs[0].id));
          setIdB(String(recs[1].id));
        }
      } catch (err) {
        onShowToast?.({ type: 'danger', title: 'Load Error', message: err.message });
      } finally {
        setLoadingList(false);
      }
    };
    load();
  }, []);

  const handleCompare = async () => {
    if (!idA || !idB) {
      onShowToast?.({ type: 'warning', title: 'Selection Required', message: 'Choose two records to compare.' });
      return;
    }
    if (idA === idB) {
      onShowToast?.({ type: 'warning', title: 'Same Record', message: 'Please select two different analysis records.' });
      return;
    }
    setComparing(true);
    try {
      const res = await compareTwoReports(idA, idB);
      setComparison(res);
    } catch (err) {
      onShowToast?.({ type: 'danger', title: 'Comparison Error', message: err.message });
    } finally {
      setComparing(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: '1120px' }}>
        <div style={{ marginBottom: '26px' }}>
          <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', letterSpacing: '0.08em' }}>
            ADVANCED SECURITY MODULE 06 • READ-ONLY DIFF ENGINE
          </div>
          <h1 style={{ fontSize: '2.1rem', color: '#f8fafc', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <GitCompare size={30} color="var(--accent-cyan)" />
            <span>Advanced Analysis Comparison</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: '4px' }}>
            Compare any two saved verification reports side-by-side to inspect risk score deltas, classification transitions, and indicator differences.
          </p>
        </div>

        {/* Selector Panel */}
        <div className="cyber-card" style={{ marginBottom: '24px', padding: '22px' }}>
          {loadingList ? (
            <div style={{ color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>Loading saved records...</div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '14px', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: '240px' }}>
                <label style={{ display: 'block', fontSize: '0.74rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', marginBottom: '6px' }}>
                  REPORT A (BASELINE)
                </label>
                <select className="cyber-input" value={idA} onChange={(e) => setIdA(e.target.value)}>
                  {records.map((r) => (
                    <option key={r.id} value={r.id}>
                      #{r.id} [{r.type.toUpperCase()}] Risk {r.risk_score} — {r.input_value.slice(0, 48)}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ flex: 1, minWidth: '240px' }}>
                <label style={{ display: 'block', fontSize: '0.74rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-purple)', marginBottom: '6px' }}>
                  REPORT B (TARGET)
                </label>
                <select className="cyber-input" value={idB} onChange={(e) => setIdB(e.target.value)}>
                  {records.map((r) => (
                    <option key={r.id} value={r.id}>
                      #{r.id} [{r.type.toUpperCase()}] Risk {r.risk_score} — {r.input_value.slice(0, 48)}
                    </option>
                  ))}
                </select>
              </div>

              <button onClick={handleCompare} disabled={comparing} className="cyber-btn-primary" style={{ height: '44px', minWidth: '170px' }}>
                {comparing ? <RefreshCw size={15} className="animate-spin" /> : <GitCompare size={15} />}
                <span>{comparing ? 'Comparing...' : 'Compare Reports'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Comparison Diff Output */}
        {comparison && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            {/* Summary Delta Strip */}
            <div className="cyber-card" style={{ borderColor: 'var(--accent-cyan)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                  <div style={{ fontSize: '0.74rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)' }}>
                    {comparison.mode}
                  </div>
                  <h2 style={{ fontSize: '1.3rem', color: '#f8fafc', margin: '6px 0 4px' }}>
                    Classification: {comparison.comparison.classification_change}
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: 0 }}>
                    {comparison.comparison.summary}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '14px', fontFamily: 'var(--font-mono)' }}>
                  <div style={deltaBox}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>RISK DELTA (B - A)</span>
                    <span
                      style={{
                        fontSize: '1.5rem',
                        fontWeight: 800,
                        color: comparison.comparison.risk_score_delta > 0 ? 'var(--danger-crimson)' : comparison.comparison.risk_score_delta < 0 ? 'var(--safe-green)' : '#f8fafc'
                      }}
                    >
                      {comparison.comparison.risk_score_delta > 0 ? `+${comparison.comparison.risk_score_delta}` : comparison.comparison.risk_score_delta} pts
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Side-by-Side Report Cards */}
            <div className="grid-2">
              {[
                { label: 'REPORT A', data: comparison.report_a, accent: 'var(--accent-cyan)' },
                { label: 'REPORT B', data: comparison.report_b, accent: 'var(--accent-purple)' }
              ].map((panel) => {
                const riskColor = panel.data.risk_score >= 60 ? 'var(--danger-crimson)' : panel.data.risk_score >= 30 ? 'var(--warning-amber)' : 'var(--safe-green)';
                return (
                  <div key={panel.label} className="cyber-card" style={{ borderColor: panel.accent }}>
                    <div style={{ fontSize: '0.74rem', fontFamily: 'var(--font-mono)', color: panel.accent }}>
                      {panel.label} • #{panel.data.id} ({panel.data.type.toUpperCase()})
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.84rem', color: '#f8fafc', wordBreak: 'break-all', margin: '8px 0 12px' }}>
                      {panel.data.input_value}
                    </div>
                    <div style={{ display: 'flex', gap: '16px', fontFamily: 'var(--font-mono)', marginBottom: '12px' }}>
                      <span style={{ color: riskColor, fontWeight: 700 }}>Risk: {panel.data.risk_score}/100 ({panel.data.risk_level})</span>
                      <span style={{ color: 'var(--safe-green)', fontWeight: 700 }}>Trust: {panel.data.trust_score}/100</span>
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                      Verdict: <strong style={{ color: '#f8fafc' }}>{panel.data.result}</strong>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Indicator Differences */}
            <div className="grid-3">
              <div className="cyber-card">
                <h3 style={{ fontSize: '0.98rem', color: 'var(--accent-cyan)', marginBottom: '12px' }}>
                  Unique to Report A ({comparison.comparison.unique_to_a.length})
                </h3>
                {comparison.comparison.unique_to_a.length === 0 ? (
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>No unique factors only in Report A.</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {comparison.comparison.unique_to_a.map((f, i) => (
                      <div key={i} style={{ padding: '8px 10px', borderRadius: '8px', background: 'rgba(0,240,255,0.06)', fontSize: '0.8rem', color: '#e2e8f0' }}>
                        <strong>{f.factor}</strong> (+{f.score_contribution} pts)
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="cyber-card">
                <h3 style={{ fontSize: '0.98rem', color: 'var(--warning-amber)', marginBottom: '12px' }}>
                  Shared Risk Factors ({comparison.comparison.shared_indicators.length})
                </h3>
                {comparison.comparison.shared_indicators.length === 0 ? (
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>No overlapping risk factors.</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {comparison.comparison.shared_indicators.map((f, i) => (
                      <div key={i} style={{ padding: '8px 10px', borderRadius: '8px', background: 'rgba(245,158,11,0.08)', fontSize: '0.8rem', color: '#fde68a' }}>
                        <strong>{f.factor}</strong> (+{f.score_contribution} pts)
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="cyber-card">
                <h3 style={{ fontSize: '0.98rem', color: 'var(--accent-purple)', marginBottom: '12px' }}>
                  Unique to Report B ({comparison.comparison.unique_to_b.length})
                </h3>
                {comparison.comparison.unique_to_b.length === 0 ? (
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>No unique factors only in Report B.</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {comparison.comparison.unique_to_b.map((f, i) => (
                      <div key={i} style={{ padding: '8px 10px', borderRadius: '8px', background: 'rgba(168,85,247,0.1)', fontSize: '0.8rem', color: '#e9d5ff' }}>
                        <strong>{f.factor}</strong> (+{f.score_contribution} pts)
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const deltaBox = {
  background: 'rgba(7, 10, 18, 0.75)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '10px',
  padding: '10px 16px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center'
};
