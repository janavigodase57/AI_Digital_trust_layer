import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  RefreshCw,
  ShieldCheck,
  Search,
  Link2,
  Mail,
  Image as ImageIcon,
  Lock
} from 'lucide-react';
import { getComparableRecords, downloadPdfReportFromHistory } from '../services/api';

export default function PDFReportsCenter({ onShowToast }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);
  const [typeFilter, setTypeFilter] = useState('all');
  const [search, setSearch] = useState('');

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const res = await getComparableRecords();
      setRecords(res.records || []);
    } catch (err) {
      onShowToast?.({ type: 'danger', title: 'Load Error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const handleDownload = async (rec) => {
    setDownloadingId(rec.id);
    try {
      await downloadPdfReportFromHistory(rec.id, rec.type);
      onShowToast?.({
        type: 'success',
        title: 'PDF Exported',
        message: `Security report for #${rec.id} (${rec.type.toUpperCase()}) downloaded.`
      });
    } catch (err) {
      onShowToast?.({ type: 'danger', title: 'PDF Export Error', message: err.message });
    } finally {
      setDownloadingId(null);
    }
  };

  const filtered = records.filter((r) => {
    if (typeFilter !== 'all' && r.type !== typeFilter) return false;
    if (search.trim() && !r.input_value.toLowerCase().includes(search.trim().toLowerCase())) return false;
    return true;
  });

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: '1120px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
          <div>
            <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', letterSpacing: '0.08em' }}>
              ADVANCED SECURITY MODULE 02 • READ-ONLY EXPORT
            </div>
            <h1 style={{ fontSize: '2.1rem', color: '#f8fafc', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <FileText size={30} color="var(--accent-cyan)" />
              <span>Professional PDF Security Reports</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: '4px' }}>
              Generate executive PDF security reports from existing URL, Email, and Screenshot verification analyses without exposing tokens, passwords, or OTPs.
            </p>
          </div>

          <button onClick={fetchRecords} className="cyber-btn-secondary" style={{ padding: '8px 14px', fontSize: '0.84rem' }}>
            <RefreshCw size={14} />
            <span>Refresh List</span>
          </button>
        </div>

        {/* Confidentiality Safeguard Notice */}
        <div
          style={{
            padding: '12px 16px',
            borderRadius: '10px',
            background: 'rgba(16, 185, 129, 0.06)',
            border: '1px solid rgba(16, 185, 129, 0.25)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '0.82rem',
            color: 'var(--text-secondary)',
            marginBottom: '20px'
          }}
        >
          <Lock size={16} color="var(--safe-green)" style={{ flexShrink: 0 }} />
          <span>
            <strong>Privacy & Secret Redaction Active:</strong> Generated PDFs automatically mask query tokens, passwords, OTP fields, and confidential email snippets, and read existing records strictly in read-only mode.
          </span>
        </div>

        {/* Filters */}
        <div className="cyber-card" style={{ padding: '16px 20px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {['all', 'url', 'email', 'screenshot'].map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '8px',
                  border: typeFilter === t ? '1px solid var(--accent-cyan)' : '1px solid rgba(255,255,255,0.1)',
                  background: typeFilter === t ? 'rgba(0, 240, 255, 0.15)' : 'rgba(255,255,255,0.03)',
                  color: typeFilter === t ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  cursor: 'pointer'
                }}
              >
                {t}
              </button>
            ))}
          </div>

          <div style={{ position: 'relative', minWidth: '240px', flex: '0 1 320px' }}>
            <Search size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              className="cyber-input"
              style={{ paddingLeft: '36px', fontSize: '0.84rem' }}
              placeholder="Filter target URL / email / file..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Records Table */}
        <div className="cyber-card" style={{ padding: '20px' }}>
          {loading ? (
            <div style={{ padding: '44px', textAlign: 'center', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>
              <RefreshCw size={22} className="animate-spin" style={{ margin: '0 auto 10px' }} />
              <div>LOADING VERIFICATION RECORDS...</div>
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
              No verification records match your current filter.
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-muted)', fontSize: '0.74rem', fontFamily: 'var(--font-mono)' }}>
                    <th style={{ padding: '12px 10px' }}>ID</th>
                    <th style={{ padding: '12px 10px' }}>TYPE</th>
                    <th style={{ padding: '12px 10px' }}>VERIFIED TARGET</th>
                    <th style={{ padding: '12px 10px' }}>RISK SCORE</th>
                    <th style={{ padding: '12px 10px' }}>CLASSIFICATION</th>
                    <th style={{ padding: '12px 10px' }}>TIMESTAMP</th>
                    <th style={{ padding: '12px 10px', textAlign: 'right' }}>EXPORT</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((rec) => {
                    const riskColor = rec.risk_score >= 60 ? 'var(--danger-crimson)' : rec.risk_score >= 30 ? 'var(--warning-amber)' : 'var(--safe-green)';
                    return (
                      <tr key={rec.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                        <td style={{ padding: '12px 10px', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>#{rec.id}</td>
                        <td style={{ padding: '12px 10px', fontFamily: 'var(--font-mono)', fontSize: '0.78rem', textTransform: 'uppercase', color: 'var(--accent-cyan)' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                            {rec.type === 'url' ? <Link2 size={13} /> : rec.type === 'email' ? <Mail size={13} /> : <ImageIcon size={13} />}
                            {rec.type}
                          </span>
                        </td>
                        <td style={{ padding: '12px 10px', fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: '#f8fafc', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {rec.input_value}
                        </td>
                        <td style={{ padding: '12px 10px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: riskColor }}>
                          {rec.risk_score}/100
                        </td>
                        <td style={{ padding: '12px 10px', fontSize: '0.82rem', color: riskColor, fontWeight: 600 }}>
                          {rec.risk_level}
                        </td>
                        <td style={{ padding: '12px 10px', fontSize: '0.76rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap' }}>
                          {new Date(rec.created_at).toLocaleDateString()}
                        </td>
                        <td style={{ padding: '12px 10px', textAlign: 'right' }}>
                          <button
                            onClick={() => handleDownload(rec)}
                            disabled={downloadingId === rec.id}
                            className="cyber-btn-secondary"
                            style={{ padding: '6px 12px', fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--accent-cyan)', borderColor: 'rgba(0,240,255,0.35)' }}
                          >
                            {downloadingId === rec.id ? <RefreshCw size={13} className="animate-spin" /> : <Download size={13} />}
                            <span>{downloadingId === rec.id ? 'Building...' : 'Download PDF'}</span>
                          </button>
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
