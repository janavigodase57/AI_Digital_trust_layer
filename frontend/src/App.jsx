import React, { useState, useEffect } from 'react';
import CyberBackground from './components/CyberBackground';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import ThreatAlertModal from './components/ThreatAlertModal';
import { AuthProvider } from './context/AuthContext';

// Existing Pages
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import URLVerification from './pages/URLVerification';
import EmailVerification from './pages/EmailVerification';
import ScreenshotAnalysis from './pages/ScreenshotAnalysis';
import ThreatCenter from './pages/ThreatCenter';
import History from './pages/History';
import AdminDashboard from './pages/AdminDashboard';
import About from './pages/About';
import Settings from './pages/Settings';

// New Enhanced Security Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import Profile from './pages/Profile';
import AlertsCenter from './pages/AlertsCenter';
import SafeLinkPreview from './pages/SafeLinkPreview';
import EmailIntegration from './pages/EmailIntegration';

// Advanced Security Expansion Pages
import CyberAwareness from './pages/CyberAwareness';
import PDFReportsCenter from './pages/PDFReportsCenter';
import DomainIntelligence from './pages/DomainIntelligence';
import SmartAlertsCenter from './pages/SmartAlertsCenter';
import SecurityAuditLog from './pages/SecurityAuditLog';
import AnalysisComparison from './pages/AnalysisComparison';
import RecommendationsCenter from './pages/RecommendationsCenter';

function AppContent() {
  const [activeRoute, setActiveRoute] = useState('home');
  const [theme, setTheme] = useState('dark');
  const [toasts, setToasts] = useState([]);
  const [activeThreatAlert, setActiveThreatAlert] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const showToast = ({ type = 'info', title = '', message = '', duration = 4000 }) => {
    const id = Date.now() + Math.random().toString();
    setToasts((prev) => [...prev, { id, type, title, message, duration }]);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const triggerThreatAlert = (alertData) => {
    setActiveThreatAlert(alertData);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      {/* Dynamic Cyber Background */}
      <CyberBackground />

      {/* Sticky Glass Navbar */}
      <Navbar
        activeRoute={activeRoute}
        setActiveRoute={setActiveRoute}
        theme={theme}
        toggleTheme={toggleTheme}
      />

      {/* Active Page View */}
      <main style={{ flex: 1, zIndex: 1, position: 'relative', paddingTop: '76px' }}>
        {activeRoute === 'home' && (
          <Home onNavigate={setActiveRoute} onShowToast={showToast} />
        )}
        {activeRoute === 'dashboard' && (
          <Dashboard onNavigate={setActiveRoute} onShowToast={showToast} />
        )}
        {activeRoute === 'verify-url' && (
          <URLVerification onShowToast={showToast} onTriggerThreatAlert={triggerThreatAlert} />
        )}
        {activeRoute === 'verify-email' && (
          <EmailVerification onShowToast={showToast} onTriggerThreatAlert={triggerThreatAlert} />
        )}
        {activeRoute === 'verify-screenshot' && (
          <ScreenshotAnalysis onShowToast={showToast} onTriggerThreatAlert={triggerThreatAlert} />
        )}
        {activeRoute === 'safe-preview' && (
          <SafeLinkPreview onNavigate={setActiveRoute} onShowToast={showToast} />
        )}
        {activeRoute === 'email-integration' && (
          <EmailIntegration onNavigate={setActiveRoute} onShowToast={showToast} />
        )}
        {activeRoute === 'alerts-center' && (
          <AlertsCenter onNavigate={setActiveRoute} onShowToast={showToast} />
        )}
        {activeRoute === 'threat-center' && (
          <ThreatCenter onNavigate={setActiveRoute} onShowToast={showToast} />
        )}
        {activeRoute === 'history' && (
          <History onNavigate={setActiveRoute} onShowToast={showToast} />
        )}
        {activeRoute === 'admin' && (
          <AdminDashboard onShowToast={showToast} />
        )}
        {activeRoute === 'about' && (
          <About />
        )}
        {activeRoute === 'settings' && (
          <Settings theme={theme} toggleTheme={toggleTheme} onShowToast={showToast} />
        )}
        {activeRoute === 'login' && (
          <Login onNavigate={setActiveRoute} onShowToast={showToast} />
        )}
        {activeRoute === 'signup' && (
          <Signup onNavigate={setActiveRoute} onShowToast={showToast} />
        )}
        {activeRoute === 'profile' && (
          <Profile onNavigate={setActiveRoute} onShowToast={showToast} />
        )}
        {activeRoute === 'cyber-awareness' && (
          <CyberAwareness onShowToast={showToast} />
        )}
        {activeRoute === 'pdf-reports' && (
          <PDFReportsCenter onShowToast={showToast} />
        )}
        {activeRoute === 'domain-intel' && (
          <DomainIntelligence onShowToast={showToast} />
        )}
        {activeRoute === 'smart-alerts' && (
          <SmartAlertsCenter onShowToast={showToast} />
        )}
        {activeRoute === 'audit-log' && (
          <SecurityAuditLog onShowToast={showToast} />
        )}
        {activeRoute === 'analysis-compare' && (
          <AnalysisComparison onShowToast={showToast} />
        )}
        {activeRoute === 'recommendations' && (
          <RecommendationsCenter onShowToast={showToast} />
        )}
      </main>

      {/* Threat Alert Instant Modal */}
      {activeThreatAlert && (
        <ThreatAlertModal
          alertData={activeThreatAlert}
          onClose={() => setActiveThreatAlert(null)}
          onNavigate={setActiveRoute}
        />
      )}

      {/* Toast Alert System */}
      <Toast toasts={toasts} onRemove={removeToast} />

      {/* Futuristic Cybersecurity Footer */}
      <footer
        style={{
          borderTop: '1px solid rgba(255, 255, 255, 0.06)',
          background: 'rgba(5, 7, 13, 0.94)',
          backdropFilter: 'blur(16px)',
          padding: '24px 0',
          zIndex: 1,
          position: 'relative'
        }}
      >
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.95rem', color: '#f8fafc' }}>
              AI DIGITAL <span style={{ color: 'var(--accent-cyan)' }}>TRUST LAYER</span>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Intelligent Digital Content Verification Platform • Secure Authentication & Proactive Phishing Protection
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '0.78rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', flexWrap: 'wrap' }}>
            <span>FastAPI Backend</span>
            <span>•</span>
            <span>Bcrypt + JWT Auth</span>
            <span>•</span>
            <span>SQLite Per-User Isolation</span>
            <span>•</span>
            <span style={{ color: 'var(--safe-green)' }}>● 100% Localhost Ready</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
