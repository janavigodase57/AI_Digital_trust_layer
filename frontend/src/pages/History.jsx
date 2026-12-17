import React, { useState, useEffect } from 'react';
import { 
  History as HistoryIcon, 
  Search, 
  Filter, 
  Trash2, 
  Eye, 
  Calendar, 
  Link2, 
  Mail, 
  Image as ImageIcon,
  RefreshCw,
  AlertCircle,
  Activity,
  ShieldAlert,
  X,
  ArrowRight,
  ShieldCheck,
  RotateCcw
} from 'lucide-react';
import { getHistory, deleteHistoryItem, clearAllHistory } from '../services/api';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';

export default function History({ onNavigate, onShowToast }) {
  const { user, isAuthenticated } = useAuth();
  const [historyList, setHistoryList] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [selectedType, setSelectedType] = useState('all');
  const [selectedRisk, setSelectedRisk] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal selection
  const [selectedItem, setSelectedItem] = useState(null);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const items = await getHistory({
        type: selectedType,
        risk_level: selectedRisk,
        search: searchQuery
      });
      setHistoryList(items);
    } catch (err) {
      onShowToast({ type: 'danger', title: 'History Error', message: 'Failed to retrieve verification records.' });
    } finally {
      setLoading(false);
    }
  };

  const handleResetFilters = () => {
    setSelectedType('all');
    setSelectedRisk('all');
    setSearchQuery('');
  };

  useEffect(() => {
    fetchHistory();
  }, [selectedType, selectedRisk]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchHistory();
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm(`Delete verification audit record #${id}?`)) return;

    try {
      await deleteHistoryItem(id);
      setHistoryList((prev) => prev.filter((item) => item.id !== id));
      onShowToast({ type: 'info', title: 'Record Removed', message: `Audit record #${id} removed.` });
    } catch (err) {
      onShowToast({ type: 'danger', title: 'Error', message: 'Failed to delete record.' });
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('Clear all verification history records? This cannot be undone.')) return;

    try {
      await clearAllHistory();
      setHistoryList([]);
      onShowToast({ type: 'info', title: 'History Cleared', message: 'All verification logs have been purged.' });
    } catch (err) {
      onShowToast({ type: 'danger', title: 'Error', message: 'Failed to clear history.' });
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                AUDIT LOGS & EVENT ARCHIVE
              </span>
            </div>
            <h1 style={{ fontSize: '2.2rem', color: '#f8fafc' }}>
              Verification History
            </h1>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Comprehensive immutable record of all processed URLs, emails, and visual screenshots.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {onNavigate && (
              <>
                <button
                  onClick={() => onNavigate('dashboard')}
                  className="cyber-btn-secondary"
                  style={{ padding: '8px 14px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <Activity size={14} color="var(--accent-cyan)" />
                  <span>Dashboard</span>
                </button>

                <button
                  onClick={() => onNavigate('threat-center')}
                  className="cyber-btn-secondary"
                  style={{ padding: '8px 14px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <ShieldAlert size={14} color="var(--accent-purple)" />
                  <span>Threat Center</span>
                </button>
              </>
            )}

            <button
              onClick={fetchHistory}
              className="cyber-btn-secondary"
              style={{ padding: '8px 14px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <RefreshCw size={14} />
              <span>Refresh</span>
            </button>

            {historyList.length > 0 && (
              <button
                onClick={handleClearAll}
                className="cyber-btn-secondary"
                style={{ padding: '8px 14px', fontSize: '0.85rem', color: 'var(--danger-crimson)', borderColor: 'rgba(239, 68, 68, 0.3)', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <Trash2 size={14} />
                <span>Clear All</span>
              </button>
            )}
          </div>
        </div>



        {/* Filter & Search Bar Card */}
        <div className="cyber-card" style={{ marginBottom: '28px', padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
            
            {/* Type Filters */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                TYPE:
              </span>
              {['all', 'url', 'email', 'screenshot'].map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedType(type)}
                  style={{
                    background: selectedType === type ? 'var(--accent-cyan)' : 'rgba(255, 255, 255, 0.04)',
                    color: selectedType === type ? '#06080e' : 'var(--text-secondary)',
                    border: '1px solid ' + (selectedType === type ? 'var(--accent-cyan)' : 'rgba(255, 255, 255, 0.1)'),
                    borderRadius: '6px',
                    padding: '4px 12px',
                    fontSize: '0.78rem',
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    cursor: 'pointer'
                  }}
                >
                  {type}
                </button>
              ))}
            </div>

            {/* Risk Filters */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                RISK:
              </span>
              {['all', 'Low', 'Medium', 'High'].map((risk) => (
                <button
                  key={risk}
                  onClick={() => setSelectedRisk(risk)}
                  style={{
                    background: selectedRisk === risk ? 'var(--accent-purple)' : 'rgba(255, 255, 255, 0.04)',
                    color: selectedRisk === risk ? '#ffffff' : 'var(--text-secondary)',
                    border: '1px solid ' + (selectedRisk === risk ? 'var(--accent-purple)' : 'rgba(255, 255, 255, 0.1)'),
                    borderRadius: '6px',
                    padding: '4px 12px',
                    fontSize: '0.78rem',
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {risk}
                </button>
              ))}
            </div>

            {/* Keyword Search Form */}
            <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '8px', minWidth: '240px', alignItems: 'center' }}>
              <input
                type="text"
                className="cyber-input"
                style={{ padding: '8px 14px', fontSize: '0.85rem' }}
                placeholder="Search input text..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button
                type="submit"
                className="cyber-btn-secondary"
                style={{ padding: '8px 12px' }}
                title="Search"
              >
                <Search size={14} />
              </button>
              {(selectedType !== 'all' || selectedRisk !== 'all' || searchQuery.trim() !== '') && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="cyber-btn-secondary"
                  style={{ padding: '8px 12px', color: 'var(--warning-amber)' }}
                  title="Reset Filters"
                >
                  <RotateCcw size={14} />
                </button>
              )}
            </form>

          </div>
        </div>

        {/* History Table Card */}
        <div className="cyber-card" style={{ padding: '24px' }}>
          {loading ? (
            <div style={{ padding: '48px', textAlign: 'center', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)' }}>
              <RefreshCw className="animate-orbit-fast" size={24} style={{ margin: '0 auto 12px' }} />
              <div>QUERYING AUDIT DATABASE...</div>
            </div>
          ) : historyList.length === 0 ? (
            <div style={{ padding: '48px 24px', textAlign: 'center', color: 'var(--text-muted)' }}>
              <AlertCircle size={36} style={{ margin: '0 auto 12px', color: 'var(--text-dim)' }} />
              <div style={{ fontSize: '1.1rem', color: '#f8fafc', fontWeight: 600 }}>No matching verification records found.</div>
              <div style={{ fontSize: '0.85rem', marginTop: '6px', color: 'var(--text-secondary)' }}>
                {searchQuery || selectedType !== 'all' || selectedRisk !== 'all'
                  ? 'No records match the active filter criteria.'
                  : 'The audit archive currently has no records recorded.'}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', marginTop: '20px', flexWrap: 'wrap' }}>
                {(searchQuery || selectedType !== 'all' || selectedRisk !== 'all') && (
                  <button
                    onClick={handleResetFilters}
                    className="cyber-btn-secondary"
                    style={{ padding: '8px 16px', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                  >
                    <RotateCcw size={14} />
                    <span>Reset Filter</span>
                  </button>
                )}

                {onNavigate && (
                  <>
                    <button
                      onClick={() => onNavigate('verify-url')}
                      className="cyber-btn-primary"
                      style={{ padding: '8px 16px', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                    >
                      <Link2 size={14} />
                      <span>Verify URL</span>
                    </button>
                    <button
                      onClick={() => onNavigate('verify-email')}
                      className="cyber-btn-secondary"
                      style={{ padding: '8px 16px', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                    >
                      <Mail size={14} color="var(--accent-purple)" />
                      <span>Verify Email</span>
                    </button>
                    <button
                      onClick={() => onNavigate('dashboard')}
                      className="cyber-btn-secondary"
                      style={{ padding: '8px 16px', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                    >
                      <Activity size={14} color="var(--accent-cyan)" />
                      <span>Command Dashboard</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)', color: 'var(--text-muted)', fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}>
                    <th style={{ padding: '12px 14px' }}>DATE / TIME</th>
                    <th style={{ padding: '12px 14px' }}>TYPE</th>
                    <th style={{ padding: '12px 14px' }}>INPUT VALUE</th>
                    <th style={{ padding: '12px 14px' }}>TRUST SCORE</th>
                    <th style={{ padding: '12px 14px' }}>RISK LEVEL</th>
                    <th style={{ padding: '12px 14px' }}>RESULT VERDICT</th>
                    <th style={{ padding: '12px 14px', textAlign: 'right' }}>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {historyList.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedItem(item)}
                      style={{
                        borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                        cursor: 'pointer',
                        transition: 'background 0.15s ease'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(0, 240, 255, 0.03)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      <td style={{ padding: '14px', fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap' }}>
                        {new Date(item.created_at).toLocaleDateString()} {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>

                      <td style={{ padding: '14px', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}>
                        <span style={{ textTransform: 'uppercase', color: item.type === 'url' ? 'var(--accent-cyan)' : item.type === 'email' ? 'var(--accent-purple)' : '#38bdf8' }}>
                          {item.type}
                        </span>
                      </td>

                      <td style={{ padding: '14px', fontSize: '0.85rem', fontFamily: 'var(--font-mono)', color: '#f8fafc', maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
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
                        <div style={{ display: 'inline-flex', gap: '8px' }}>
                          <button
                            onClick={(e) => { e.stopPropagation(); setSelectedItem(item); }}
                            className="cyber-btn-secondary"
                            style={{ padding: '6px 10px', fontSize: '0.75rem', color: 'var(--accent-cyan)' }}
                          >
                            <Eye size={13} />
                            <span>View</span>
                          </button>

                          <button
                            onClick={(e) => handleDelete(item.id, e)}
                            style={{
                              background: 'rgba(239, 68, 68, 0.1)',
                              border: '1px solid rgba(239, 68, 68, 0.25)',
                              borderRadius: '6px',
                              padding: '6px 8px',
                              color: 'var(--danger-crimson)',
                              cursor: 'pointer'
                            }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>

      {/* Modal for inspection */}
      <Modal
        isOpen={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        data={selectedItem}
      />
    </div>
  );
}
