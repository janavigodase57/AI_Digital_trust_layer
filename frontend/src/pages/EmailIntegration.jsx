import React, { useState, useEffect } from 'react';
import { 
  Mail, 
  ShieldCheck, 
  ShieldAlert, 
  AlertTriangle, 
  RefreshCw, 
  FolderLock, 
  RotateCcw, 
  Key, 
  ExternalLink, 
  CheckCircle2, 
  Info, 
  Layers,
  Archive,
  ArrowRight
} from 'lucide-react';
import { 
  getEmailIntegrationStatus, 
  connectEmailProvider, 
  disconnectEmailProvider, 
  getIncomingEmailMessages, 
  scanEmailMailbox, 
  quarantineEmailMessage, 
  getQuarantinedEmails, 
  restoreQuarantinedEmail 
} from '../services/api';

export default function EmailIntegration({ onNavigate, onShowToast }) {
  const [activeTab, setActiveTab] = useState('scanner'); // 'scanner', 'quarantine', 'setup'
  const [statusData, setStatusData] = useState(null);
  const [messages, setMessages] = useState([]);
  const [quarantinedItems, setQuarantinedItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState('microsoft');
  const [integrationMode, setIntegrationMode] = useState('demo');
  const [confirmQuarantineItem, setConfirmQuarantineItem] = useState(null);
  const [quarantining, setQuarantining] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [statusRes, msgRes, quarRes] = await Promise.all([
        getEmailIntegrationStatus(),
        getIncomingEmailMessages(),
        getQuarantinedEmails()
      ]);
      setStatusData(statusRes);
      setMessages(msgRes.messages || []);
      setQuarantinedItems(quarRes.quarantined_items || []);
    } catch (err) {
      console.error('Failed to load email integration data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleConnect = async () => {
    try {
      const res = await connectEmailProvider(selectedProvider, integrationMode);
      onShowToast({
        type: 'success',
        title: 'Provider Connected',
        message: res.message,
        duration: 3500
      });
      loadData();
    } catch (err) {
      onShowToast({
        type: 'error',
        title: 'Connection Failed',
        message: err.message,
        duration: 4000
      });
    }
  };

  const handleDisconnect = async (provider) => {
    try {
      const res = await disconnectEmailProvider(provider);
      onShowToast({
        type: 'info',
        title: 'Provider Disconnected',
        message: res.message,
        duration: 3000
      });
      loadData();
    } catch (err) {
      onShowToast({
        type: 'error',
        title: 'Error',
        message: err.message,
        duration: 3000
      });
    }
  };

  const handleScanMailbox = async () => {
    try {
      setScanning(true);
      const res = await scanEmailMailbox();
      setMessages(res.results || []);
      onShowToast({
        type: 'success',
        title: 'Mailbox Scan Complete',
        message: `Inspected ${res.scanned_count} incoming messages. Flagged ${res.high_threat_count} high-risk items.`,
        duration: 4000
      });
      // Refresh quarantined list as well
      const quarRes = await getQuarantinedEmails();
      setQuarantinedItems(quarRes.quarantined_items || []);
    } catch (err) {
      onShowToast({
        type: 'error',
        title: 'Scan Failed',
        message: err.message,
        duration: 3500
      });
    } finally {
      setScanning(false);
    }
  };

  const executeQuarantine = async (actionType = 'quarantine') => {
    if (!confirmQuarantineItem) return;
    setQuarantining(true);

    try {
      const payload = {
        message_id: confirmQuarantineItem.id,
        sender: confirmQuarantineItem.sender,
        subject: confirmQuarantineItem.subject,
        body_snippet: confirmQuarantineItem.snippet || '',
        risk_score: confirmQuarantineItem.risk_score || 85,
        risk_level: confirmQuarantineItem.risk_level || 'High Risk',
        action: actionType
      };

      const res = await quarantineEmailMessage(payload);
      onShowToast({
        type: 'success',
        title: 'Email Safely Isolated',
        message: res.message,
        duration: 4000
      });

      setConfirmQuarantineItem(null);
      loadData();
    } catch (err) {
      onShowToast({
        type: 'error',
        title: 'Quarantine Error',
        message: err.message,
        duration: 3500
      });
    } finally {
      setQuarantining(false);
    }
  };

  const handleRestore = async (messageId) => {
    try {
      const res = await restoreQuarantinedEmail(messageId);
      onShowToast({
        type: 'info',
        title: 'Email Restored',
        message: res.message,
        duration: 3000
      });
      loadData();
    } catch (err) {
      onShowToast({
        type: 'error',
        title: 'Restore Failed',
        message: err.message,
        duration: 3000
      });
    }
  };

  return (
    <div className="container" style={{ padding: '40px 20px', maxWidth: '1060px' }}>
      
      {/* Page Title & Intro */}
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, rgba(168,85,247,0.2) 0%, rgba(0,240,255,0.2) 100%)',
            border: '1px solid var(--accent-purple)',
            boxShadow: '0 0 25px rgba(168, 85, 247, 0.3)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '16px'
          }}
        >
          <Mail size={28} color="var(--accent-purple)" />
        </div>

        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
          Email Protection <span style={{ color: 'var(--accent-purple)' }}>Integration Layer</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '680px', margin: '8px auto 0' }}>
          Official OAuth 2.0 API integration for Microsoft 365 and Google Workspace. Proactively detects incoming phishing vectors and safely isolates threats to quarantine without silent deletion.
        </p>
      </div>

      {/* Safety & No Silent Deletion Guarantee Banner */}
      <div
        style={{
          padding: '14px 20px',
          borderRadius: '12px',
          background: 'rgba(168, 85, 247, 0.08)',
          border: '1px solid rgba(168, 85, 247, 0.25)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          fontSize: '0.84rem',
          color: 'var(--text-primary)',
          marginBottom: '28px'
        }}
      >
        <ShieldCheck size={20} color="var(--accent-purple)" style={{ flexShrink: 0 }} />
        <span>
          <strong>Data Protection Policy:</strong> Incoming emails are analyzed strictly with explicit user consent. We never claim third-party communications are monitored without authorized tokens. Flagged messages are relocated to a designated Quarantine or Junk folder only upon explicit user confirmation—we <strong>never</strong> delete emails silently.
        </span>
      </div>

      {/* Connection Architecture Card */}
      <div
        className="card-cyber-glow"
        style={{
          background: 'rgba(12, 17, 31, 0.85)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '28px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Connected Provider Status
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '6px' }}>
              <span
                style={{
                  width: '9px',
                  height: '9px',
                  borderRadius: '50%',
                  background: statusData?.active_accounts?.length > 0 ? 'var(--safe-green)' : 'var(--warning-amber)',
                  boxShadow: `0 0 8px ${statusData?.active_accounts?.length > 0 ? 'var(--safe-green)' : 'var(--warning-amber)'}`
                }}
              />
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem', color: '#f8fafc' }}>
                {statusData?.active_accounts?.length > 0
                  ? `${statusData.active_accounts[0].provider.toUpperCase()} (${statusData.active_accounts[0].status === 'demo_mode' ? 'Demonstration Mode' : 'Live OAuth'})`
                  : 'No Active Provider Linked'}
              </span>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              {statusData?.active_accounts?.length > 0
                ? `Account: ${statusData.active_accounts[0].email_address} • Scopes: Mail.Read, Mail.ReadWrite`
                : 'Connect your corporate or demonstration inbox below to enable automated inspection'}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {statusData?.active_accounts?.length > 0 ? (
              <button
                onClick={() => handleDisconnect(statusData.active_accounts[0].provider)}
                className="btn btn-secondary"
                style={{ borderColor: 'rgba(239, 68, 68, 0.4)', color: 'var(--danger-crimson)', fontSize: '0.84rem' }}
              >
                Disconnect Provider
              </button>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <select
                  value={selectedProvider}
                  onChange={(e) => setSelectedProvider(e.target.value)}
                  className="input-cyber"
                  style={{ height: '40px', padding: '0 12px', fontSize: '0.84rem' }}
                >
                  <option value="microsoft">Microsoft 365 (Graph API)</option>
                  <option value="google">Google Workspace (Gmail API)</option>
                </select>

                <select
                  value={integrationMode}
                  onChange={(e) => setIntegrationMode(e.target.value)}
                  className="input-cyber"
                  style={{ height: '40px', padding: '0 12px', fontSize: '0.84rem' }}
                >
                  <option value="demo">Demonstration / Sandbox Mode</option>
                  <option value="live">Live OAuth API Mode</option>
                </select>

                <button
                  onClick={handleConnect}
                  className="btn btn-primary"
                  style={{ height: '40px', fontSize: '0.84rem' }}
                >
                  Authorize & Connect
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-subtle)', marginBottom: '24px' }}>
        <button
          onClick={() => setActiveTab('scanner')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'scanner' ? '2px solid var(--accent-purple)' : '2px solid transparent',
            color: activeTab === 'scanner' ? 'var(--accent-purple)' : 'var(--text-secondary)',
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: '0.92rem',
            padding: '10px 18px',
            cursor: 'pointer'
          }}
        >
          Inbox Inspection ({messages.length})
        </button>

        <button
          onClick={() => setActiveTab('quarantine')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'quarantine' ? '2px solid var(--accent-purple)' : '2px solid transparent',
            color: activeTab === 'quarantine' ? 'var(--accent-purple)' : 'var(--text-secondary)',
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: '0.92rem',
            padding: '10px 18px',
            cursor: 'pointer'
          }}
        >
          Quarantined Items Vault ({quarantinedItems.length})
        </button>

        <button
          onClick={() => setActiveTab('setup')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeTab === 'setup' ? '2px solid var(--accent-purple)' : '2px solid transparent',
            color: activeTab === 'setup' ? 'var(--accent-purple)' : 'var(--text-secondary)',
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: '0.92rem',
            padding: '10px 18px',
            cursor: 'pointer'
          }}
        >
          OAuth Setup & Permissions Architecture
        </button>
      </div>

      {/* Tab 1: Scanner & Incoming Messages */}
      {activeTab === 'scanner' && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Inspect pending messages for phishing language, disposable domains, and credential harvesting
            </div>

            <button
              onClick={handleScanMailbox}
              disabled={scanning}
              className="btn btn-primary"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: 'linear-gradient(135deg, var(--accent-purple) 0%, #7c3aed 100%)'
              }}
            >
              <RefreshCw size={16} className={scanning ? 'animate-spin' : ''} />
              <span>{scanning ? 'Scanning Mailbox...' : 'Run Automated Mailbox Scan'}</span>
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {messages.map((msg) => {
              const hasScore = msg.risk_score !== undefined;
              const isHigh = msg.risk_score >= 60;
              const isMed = msg.risk_score >= 30 && msg.risk_score < 60;
              const accent = isHigh ? 'var(--danger-crimson)' : isMed ? 'var(--warning-amber)' : 'var(--safe-green)';

              return (
                <div
                  key={msg.id}
                  className="card-cyber-glow"
                  style={{
                    background: 'rgba(12, 17, 31, 0.85)',
                    border: hasScore ? `1px solid ${accent}` : '1px solid var(--border-subtle)',
                    borderRadius: '14px',
                    padding: '20px',
                    position: 'relative'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#f8fafc', fontFamily: 'var(--font-mono)' }}>
                        From: {msg.sender}
                      </span>
                      <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        • {msg.date}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      {hasScore ? (
                        <span
                          style={{
                            padding: '3px 10px',
                            borderRadius: '16px',
                            background: `${accent}22`,
                            border: `1px solid ${accent}`,
                            color: accent,
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            fontFamily: 'var(--font-mono)'
                          }}
                        >
                          {msg.risk_level} • Score {msg.risk_score}/100
                        </span>
                      ) : (
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                          Pending Heuristic Inspection
                        </span>
                      )}

                      {/* Quarantine Action Button */}
                      {!msg.is_quarantined ? (
                        <button
                          onClick={() => setConfirmQuarantineItem(msg)}
                          style={{
                            padding: '5px 12px',
                            borderRadius: '8px',
                            background: 'rgba(239, 68, 68, 0.12)',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            color: 'var(--danger-crimson)',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px'
                          }}
                        >
                          <FolderLock size={14} />
                          <span>Quarantine / Junk</span>
                        </button>
                      ) : (
                        <span
                          style={{
                            padding: '4px 10px',
                            borderRadius: '8px',
                            background: 'rgba(168, 85, 247, 0.15)',
                            color: 'var(--accent-purple)',
                            fontSize: '0.75rem',
                            fontWeight: 600
                          }}
                        >
                          ✓ Isolated in Quarantine
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: '#f8fafc', margin: '10px 0 6px' }}>
                    {msg.subject}
                  </h3>

                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.84rem', lineHeight: 1.4, margin: '0 0 10px' }}>
                    {msg.snippet}
                  </p>

                  {/* Reasons Breakdown if scanned */}
                  {msg.reasons && msg.reasons.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
                      {msg.reasons.map((r, i) => (
                        <span
                          key={i}
                          style={{
                            padding: '3px 8px',
                            borderRadius: '6px',
                            background: 'rgba(255, 255, 255, 0.04)',
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                            fontSize: '0.74rem',
                            color: 'var(--text-secondary)'
                          }}
                        >
                          ⚠ {typeof r === 'string' ? r : r.factor || 'Risk factor'}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 2: Quarantine Vault */}
      {activeTab === 'quarantine' && (
        <div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '18px' }}>
            Safely isolated phishing and spam emails. You can review threat indicators or restore legitimate messages if misclassified.
          </div>

          {quarantinedItems.length === 0 ? (
            <div
              className="card-cyber-glow"
              style={{
                textAlign: 'center',
                padding: '60px 20px',
                background: 'rgba(12, 17, 31, 0.7)',
                borderRadius: '16px'
              }}
            >
              <FolderLock size={44} color="var(--accent-purple)" style={{ margin: '0 auto 14px' }} />
              <h3 style={{ fontFamily: 'var(--font-display)', color: '#f8fafc', margin: 0 }}>
                Quarantine Vault is Empty
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '6px' }}>
                No emails are currently isolated. Use the Inbox Inspection tab to scan incoming mail.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {quarantinedItems.map((item) => (
                <div
                  key={item.id}
                  className="card-cyber-glow"
                  style={{
                    background: 'rgba(12, 17, 31, 0.85)',
                    border: '1px solid rgba(168, 85, 247, 0.3)',
                    borderRadius: '14px',
                    padding: '20px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span
                        style={{
                          padding: '3px 10px',
                          borderRadius: '12px',
                          background: 'rgba(168, 85, 247, 0.15)',
                          border: '1px solid var(--accent-purple)',
                          color: 'var(--accent-purple)',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          fontFamily: 'var(--font-mono)'
                        }}
                      >
                        ISOLATED: {item.quarantined_action.toUpperCase()}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                        From: {item.sender}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        Quarantined: {item.quarantined_at}
                      </span>

                      <button
                        onClick={() => handleRestore(item.message_id)}
                        className="btn btn-secondary"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '0.78rem',
                          padding: '6px 12px'
                        }}
                      >
                        <RotateCcw size={14} />
                        <span>Restore to Inbox</span>
                      </button>
                    </div>
                  </div>

                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: '#f8fafc', margin: '10px 0 6px' }}>
                    {item.subject}
                  </h3>

                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.84rem', margin: 0 }}>
                    {item.body_snippet}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: OAuth Setup Architecture */}
      {activeTab === 'setup' && (
        <div
          className="card-cyber-glow"
          style={{
            background: 'rgba(12, 17, 31, 0.85)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '16px',
            padding: '30px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <Key size={24} color="var(--accent-cyan)" />
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', color: '#f8fafc', margin: 0 }}>
              Live Provider Integration Configuration
            </h2>
          </div>

          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6, marginBottom: '20px' }}>
            To connect live production enterprise mailboxes instead of our demonstration simulation, configure official OAuth 2.0 application credentials in your backend <code>.env</code> file:
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', marginBottom: '28px' }}>
            
            {/* Microsoft 365 Config Box */}
            <div style={{ padding: '20px', borderRadius: '12px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontWeight: 700, color: 'var(--accent-cyan)', fontSize: '0.95rem', marginBottom: '8px' }}>
                Microsoft Entra ID (Azure App Registration)
              </div>
              <ol style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', paddingLeft: '20px', lineHeight: 1.6, margin: '0 0 14px' }}>
                <li>Register a multi-tenant web application in Azure Portal.</li>
                <li>Add delegated Graph permissions: <code>Mail.Read</code>, <code>Mail.ReadWrite</code>, <code>offline_access</code>.</li>
                <li>Set Redirect URI to: <code>http://localhost:8000/api/email-integration/oauth/callback</code></li>
                <li>Supply <code>MICROSOFT_CLIENT_ID</code> and <code>MICROSOFT_CLIENT_SECRET</code> in backend environment.</li>
              </ol>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                Config status: {statusData?.live_oauth_configured?.microsoft ? '✓ Configured' : '○ Pending Setup (Demo Mode active)'}
              </div>
            </div>

            {/* Google Workspace Config Box */}
            <div style={{ padding: '20px', borderRadius: '12px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontWeight: 700, color: 'var(--accent-purple)', fontSize: '0.95rem', marginBottom: '8px' }}>
                Google Cloud Console (Gmail API)
              </div>
              <ol style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', paddingLeft: '20px', lineHeight: 1.6, margin: '0 0 14px' }}>
                <li>Create an OAuth 2.0 Web Client in Google Cloud Console.</li>
                <li>Enable Gmail API and specify authorized scopes: <code>gmail.readonly</code>, <code>gmail.modify</code>.</li>
                <li>Set Authorized redirect URI to: <code>http://localhost:8000/api/email-integration/google/callback</code></li>
                <li>Supply <code>GOOGLE_CLIENT_ID</code> and <code>GOOGLE_CLIENT_SECRET</code> in backend environment.</li>
              </ol>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                Config status: {statusData?.live_oauth_configured?.google ? '✓ Configured' : '○ Pending Setup (Demo Mode active)'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interactive User-Confirmation Modal for Quarantine */}
      {confirmQuarantineItem && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(5, 8, 15, 0.85)',
            backdropFilter: 'blur(16px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
        >
          <div
            className="card-cyber-glow"
            style={{
              maxWidth: '520px',
              width: '100%',
              background: 'rgba(16, 22, 38, 0.98)',
              border: '1.5px solid var(--danger-crimson)',
              borderRadius: '16px',
              padding: '28px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <FolderLock size={26} color="var(--danger-crimson)" />
              <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', color: '#f8fafc', fontSize: '1.2rem' }}>
                Confirm Email Quarantine Action
              </h3>
            </div>

            <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', lineHeight: 1.5, marginBottom: '16px' }}>
              Are you sure you want to isolate this email? The message will be moved out of your primary inbox into your designated Quarantine folder:
            </p>

            <div
              style={{
                padding: '12px',
                borderRadius: '8px',
                background: 'rgba(0, 0, 0, 0.3)',
                border: '1px solid var(--border-subtle)',
                marginBottom: '20px',
                fontSize: '0.8rem'
              }}
            >
              <div style={{ color: 'var(--text-muted)' }}>From: <span style={{ color: '#f8fafc' }}>{confirmQuarantineItem.sender}</span></div>
              <div style={{ color: 'var(--text-muted)', marginTop: '4px' }}>Subject: <span style={{ color: '#f8fafc', fontWeight: 600 }}>{confirmQuarantineItem.subject}</span></div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                onClick={() => setConfirmQuarantineItem(null)}
                className="btn btn-secondary"
                disabled={quarantining}
              >
                Cancel
              </button>

              <button
                onClick={() => executeQuarantine('quarantine')}
                disabled={quarantining}
                className="btn btn-primary"
                style={{
                  background: 'linear-gradient(135deg, var(--danger-crimson) 0%, #b91c1c 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <span>{quarantining ? 'Quarantining...' : 'Confirm: Move to Quarantine'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
