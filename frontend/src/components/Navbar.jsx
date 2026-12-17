import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import {
  ShieldCheck,
  ChevronDown,
  Link2,
  Mail,
  Image as ImageIcon,
  Menu,
  X,
  Moon,
  Sun,
  Bell,
  Compass,
  LogIn,
  GraduationCap,
  FileText,
  Globe,
  BellRing,
  FileKey2,
  GitCompare,
  ShieldPlus,
  Sparkles,
  Sliders
} from 'lucide-react';
import { checkBackendHealth, getThreatAlerts } from '../services/api';
import { useAuth } from '../context/AuthContext';

const VERIFY_SUBITEMS = [
  { route: 'verify-url', label: 'URL Verification', icon: Link2, iconColor: 'var(--accent-cyan)' },
  { route: 'verify-email', label: 'Email Verification', icon: Mail, iconColor: 'var(--accent-purple)' },
  { route: 'verify-screenshot', label: 'Screenshot Analysis', icon: ImageIcon, iconColor: '#38bdf8' }
];

const ADVANCED_SUBITEMS = [
  { route: 'cyber-awareness', label: 'Cyber Awareness Center', icon: GraduationCap, iconColor: 'var(--accent-cyan)' },
  { route: 'pdf-reports', label: 'PDF Security Reports', icon: FileText, iconColor: 'var(--accent-cyan)' },
  { route: 'domain-intel', label: 'Domain Intelligence', icon: Globe, iconColor: '#38bdf8' },
  { route: 'smart-alerts', label: 'Smart Alert Center', icon: BellRing, iconColor: 'var(--accent-purple)' },
  { route: 'audit-log', label: 'Security Audit Log', icon: FileKey2, iconColor: 'var(--accent-cyan)' },
  { route: 'analysis-compare', label: 'Analysis Comparison', icon: GitCompare, iconColor: 'var(--accent-purple)' },
  { route: 'recommendations', label: 'Recommendations Center', icon: ShieldPlus, iconColor: 'var(--safe-green)' }
];

const VERIFY_ROUTES = VERIFY_SUBITEMS.map((item) => item.route);
const ADVANCED_ROUTES = ADVANCED_SUBITEMS.map((item) => item.route);

const NAV_ITEMS = [
  { key: 'home', label: 'Home', route: 'home' },
  { key: 'dashboard', label: 'Dashboard', route: 'dashboard' },
  { key: 'verify', label: 'Verify', kind: 'verify', routes: VERIFY_ROUTES },
  { key: 'safe-preview', label: 'Safe Preview', route: 'safe-preview' },
  { key: 'email-integration', label: 'Email Protect', route: 'email-integration' },
  { key: 'alerts-center', label: 'Alerts', route: 'alerts-center' },
  { key: 'threat-center', label: 'Threat Center', route: 'threat-center' },
  { key: 'history', label: 'History', route: 'history' },
  { key: 'admin', label: 'Admin', route: 'admin' },
  { key: 'advanced', label: 'Advanced Security', kind: 'advanced', routes: ADVANCED_ROUTES }
];

const NAV_GAP_PX = 12;
const HAMBURGER_RESERVED_PX = 50;

export default function Navbar({ activeRoute, setActiveRoute, theme, toggleTheme }) {
  const { user, isAuthenticated } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [overflowGroups, setOverflowGroups] = useState({ verify: true, advanced: true });
  const [apiOnline, setApiOnline] = useState(false);
  const [apiChecked, setApiChecked] = useState(false);
  const [unreadAlerts, setUnreadAlerts] = useState(0);
  const [visibleCount, setVisibleCount] = useState(NAV_ITEMS.length);
  const [isCompactViewport, setIsCompactViewport] = useState(
    typeof window !== 'undefined' ? window.innerWidth <= 640 : false
  );

  const headerRef = useRef(null);
  const rowRef = useRef(null);
  const brandRef = useRef(null);
  const rightUtilitiesRef = useRef(null);
  const measureItemRefs = useRef([]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Poll API health and threat alerts count - NEVER display ONLINE unless health check succeeds
  useEffect(() => {
    let mounted = true;
    const check = async () => {
      try {
        const health = await checkBackendHealth();
        if (mounted) {
          setApiOnline(health.status === 'Operational');
          setApiChecked(true);
        }
      } catch (err) {
        if (mounted) {
          setApiOnline(false);
          setApiChecked(true);
        }
      }

      try {
        const alertsRes = await getThreatAlerts({ limit: 1 });
        if (mounted) {
          setUnreadAlerts(alertsRes.unread_count || 0);
        }
      } catch (err) {
        // Standby
      }
    };
    check();
    const interval = setInterval(check, 8000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [user]);

  const recomputeVisibleNav = useCallback(() => {
    const rowEl = rowRef.current;
    const brandEl = brandRef.current;
    const rightEl = rightUtilitiesRef.current;
    if (!rowEl || !brandEl || !rightEl) return;

    const compact = window.innerWidth <= 640;
    setIsCompactViewport((prev) => (prev === compact ? prev : compact));

    const computed = window.getComputedStyle(rowEl);
    const padLeft = parseFloat(computed.paddingLeft) || 0;
    const padRight = parseFloat(computed.paddingRight) || 0;
    const innerWidth = rowEl.clientWidth - padLeft - padRight;

    const brandWidth = brandEl.getBoundingClientRect().width;
    const rightWidth = rightEl.getBoundingClientRect().width;
    const outerGapsAndBuffer = compact ? 22 : 36;

    const availWithoutHamburger = innerWidth - brandWidth - rightWidth - outerGapsAndBuffer;
    const itemWidths = NAV_ITEMS.map((_, idx) => {
      const el = measureItemRefs.current[idx];
      return el ? el.getBoundingClientRect().width : 0;
    });

    const totalAllWidth =
      itemWidths.reduce((sum, w) => sum + w, 0) + NAV_GAP_PX * Math.max(0, itemWidths.length - 1);

    let nextCount = 0;
    if (!compact && totalAllWidth <= availWithoutHamburger) {
      nextCount = NAV_ITEMS.length;
    } else {
      const availWithHamburger = availWithoutHamburger - HAMBURGER_RESERVED_PX;
      let used = 0;
      for (let i = 0; i < itemWidths.length; i++) {
        const nextUsed = used + (i > 0 ? NAV_GAP_PX : 0) + itemWidths[i];
        if (nextUsed <= availWithHamburger) {
          used = nextUsed;
          nextCount += 1;
        } else {
          break;
        }
      }
    }

    setVisibleCount((prev) => (prev === nextCount ? prev : nextCount));
  }, []);

  useLayoutEffect(() => {
    recomputeVisibleNav();

    let rafId = null;
    const scheduleRecompute = () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        recomputeVisibleNav();
      });
    };

    let ro;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(scheduleRecompute);
      if (rowRef.current) ro.observe(rowRef.current);
      if (brandRef.current) ro.observe(brandRef.current);
      if (rightUtilitiesRef.current) ro.observe(rightUtilitiesRef.current);
    }

    window.addEventListener('resize', scheduleRecompute);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(scheduleRecompute).catch(() => {});
    }

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      window.removeEventListener('resize', scheduleRecompute);
    };
  }, [recomputeVisibleNav, unreadAlerts, isAuthenticated, user]);

  // Close open dropdowns / overflow menu when resizing moves them or removes overflow
  useEffect(() => {
    const visibleKeys = new Set(NAV_ITEMS.slice(0, visibleCount).map((item) => item.key));
    if (!visibleKeys.has('verify') && verifyOpen) setVerifyOpen(false);
    if (!visibleKeys.has('advanced') && advancedOpen) setAdvancedOpen(false);
    if (visibleCount >= NAV_ITEMS.length && !isCompactViewport && mobileMenuOpen) {
      setMobileMenuOpen(false);
    }
  }, [visibleCount, isCompactViewport, verifyOpen, advancedOpen, mobileMenuOpen]);

  // Close menus on outside click or Escape key
  useEffect(() => {
    const handlePointerDown = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setVerifyOpen(false);
        setAdvancedOpen(false);
        setMobileMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setVerifyOpen(false);
        setAdvancedOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const navigateTo = (route) => {
    setActiveRoute(route);
    setVerifyOpen(false);
    setAdvancedOpen(false);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleOverflowGroup = (key) => {
    setOverflowGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isVerifyActive = VERIFY_ROUTES.includes(activeRoute);
  const isAdvancedActive = ADVANCED_ROUTES.includes(activeRoute);

  const visibleItems = NAV_ITEMS.slice(0, visibleCount);
  const overflowItems = NAV_ITEMS.slice(visibleCount);
  const showHamburger = overflowItems.length > 0 || isCompactViewport;

  const hasActiveOverflow = overflowItems.some((item) => {
    if (item.kind === 'verify') return isVerifyActive;
    if (item.kind === 'advanced') return isAdvancedActive;
    return activeRoute === item.route;
  });

  const renderNavItemContent = (item, isMeasure = false) => {
    if (item.kind === 'verify') {
      return (
        <button
          type="button"
          onClick={
            isMeasure
              ? undefined
              : () => {
                  setVerifyOpen((prev) => !prev);
                  setAdvancedOpen(false);
                  setMobileMenuOpen(false);
                }
          }
          onMouseEnter={
            isMeasure
              ? undefined
              : () => {
                  setVerifyOpen(true);
                  setAdvancedOpen(false);
                }
          }
          style={{
            ...navItemStyle(!isMeasure && isVerifyActive),
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px'
          }}
        >
          <span>Verify</span>
          <ChevronDown
            size={15}
            style={{ transform: !isMeasure && verifyOpen ? 'rotate(180deg)' : 'none', transition: '0.2s' }}
          />
          {!isMeasure && isVerifyActive && <span style={activeUnderlineStyle} />}
        </button>
      );
    }

    if (item.kind === 'advanced') {
      const active = !isMeasure && isAdvancedActive;
      return (
        <button
          type="button"
          onClick={
            isMeasure
              ? undefined
              : () => {
                  setAdvancedOpen((prev) => !prev);
                  setVerifyOpen(false);
                  setMobileMenuOpen(false);
                }
          }
          onMouseEnter={
            isMeasure
              ? undefined
              : () => {
                  setAdvancedOpen(true);
                  setVerifyOpen(false);
                }
          }
          style={{
            ...navItemStyle(active),
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            padding: '6px 10px',
            borderRadius: '8px',
            background: active ? 'rgba(168, 85, 247, 0.16)' : 'rgba(168, 85, 247, 0.08)',
            border: `1px solid ${active ? 'var(--accent-purple)' : 'rgba(168, 85, 247, 0.25)'}`,
            color: active ? '#e9d5ff' : '#d8b4fe'
          }}
        >
          <Sparkles size={14} color="var(--accent-purple)" />
          <span>Advanced Security</span>
          <ChevronDown
            size={14}
            style={{ transform: !isMeasure && advancedOpen ? 'rotate(180deg)' : 'none', transition: '0.2s' }}
          />
        </button>
      );
    }

    const active = !isMeasure && activeRoute === item.route;

    if (item.key === 'safe-preview') {
      return (
        <button
          type="button"
          onClick={isMeasure ? undefined : () => navigateTo('safe-preview')}
          style={{
            ...navItemStyle(active),
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Compass size={15} color={active ? 'var(--accent-cyan)' : 'var(--text-secondary)'} />
          <span>Safe Preview</span>
          {active && <span style={activeUnderlineStyle} />}
        </button>
      );
    }

    if (item.key === 'email-integration') {
      return (
        <button
          type="button"
          onClick={isMeasure ? undefined : () => navigateTo('email-integration')}
          style={{
            ...navItemStyle(active),
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Mail size={15} color={active ? 'var(--accent-purple)' : 'var(--text-secondary)'} />
          <span>Email Protect</span>
          {active && <span style={activeUnderlineStyle} />}
        </button>
      );
    }

    if (item.key === 'alerts-center') {
      return (
        <button
          type="button"
          onClick={isMeasure ? undefined : () => navigateTo('alerts-center')}
          style={{
            ...navItemStyle(active),
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Bell size={15} color={unreadAlerts > 0 ? 'var(--danger-crimson)' : 'currentColor'} />
          <span>Alerts</span>
          {unreadAlerts > 0 && (
            <span
              style={{
                background: 'var(--danger-crimson)',
                color: '#fff',
                borderRadius: '10px',
                padding: '1px 6px',
                fontSize: '0.68rem',
                fontWeight: 700,
                boxShadow: '0 0 8px rgba(239, 68, 68, 0.5)'
              }}
            >
              {unreadAlerts}
            </span>
          )}
          {active && <span style={activeUnderlineStyle} />}
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={isMeasure ? undefined : () => navigateTo(item.route)}
        style={navItemStyle(active)}
      >
        <span>{item.label}</span>
        {active && <span style={activeUnderlineStyle} />}
      </button>
    );
  };

  return (
    <header
      ref={headerRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        transition: 'all 0.3s ease',
        background: scrolled ? 'rgba(7, 10, 18, 0.92)' : 'rgba(7, 10, 18, 0.55)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: scrolled ? '1px solid rgba(0, 240, 255, 0.18)' : '1px solid rgba(255, 255, 255, 0.05)'
      }}
    >
      {/* Hidden offscreen strip for exact pixel-width measurement of all nav items */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '-9999px',
          left: 0,
          visibility: 'hidden',
          pointerEvents: 'none',
          display: 'flex',
          alignItems: 'center',
          gap: `${NAV_GAP_PX}px`,
          whiteSpace: 'nowrap',
          width: 'max-content'
        }}
      >
        {NAV_ITEMS.map((item, idx) => (
          <div
            key={item.key}
            ref={(el) => {
              measureItemRefs.current[idx] = el;
            }}
            style={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}
          >
            {renderNavItemContent(item, true)}
          </div>
        ))}
      </div>

      <div
        ref={rowRef}
        className="nav-header-inner"
        style={{
          width: '100%',
          maxWidth: '1600px',
          margin: '0 auto',
          padding: '0 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
          height: '76px',
          position: 'relative'
        }}
      >
        {/* Brand / Logo */}
        <div
          ref={brandRef}
          onClick={() => navigateTo('home')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            cursor: 'pointer',
            userSelect: 'none',
            flexShrink: 0,
            whiteSpace: 'nowrap'
          }}
        >
          <div
            className="nav-brand-icon"
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, rgba(0,240,255,0.15) 0%, rgba(168,85,247,0.2) 100%)',
              border: '1px solid var(--accent-cyan)',
              boxShadow: '0 0 15px rgba(0, 240, 255, 0.35)'
            }}
          >
            <ShieldCheck size={24} color="#00f0ff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                className="nav-brand-title"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: '1.15rem',
                  letterSpacing: '0.04em',
                  color: '#f8fafc'
                }}
              >
                AI DIGITAL <span style={{ color: 'var(--accent-cyan)' }}>TRUST LAYER</span>
              </span>
            </div>
            <div
              className="nav-brand-subtitle"
              style={{
                fontSize: '0.72rem',
                color: 'var(--text-muted)',
                letterSpacing: '0.06em',
                textTransform: 'uppercase'
              }}
            >
              Intelligent Digital Security
            </div>
          </div>
        </div>

        {/* Dynamic Priority+ Horizontal Navigation Bar */}
        {visibleItems.length > 0 && (
          <nav
            aria-label="Primary Navigation"
            className="nav-desktop-links"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: `${NAV_GAP_PX}px`,
              flex: '1 1 auto',
              minWidth: 0,
              whiteSpace: 'nowrap'
            }}
          >
            {visibleItems.map((item) => {
              if (item.kind === 'verify') {
                return (
                  <div key={item.key} style={{ position: 'relative', flexShrink: 0 }}>
                    {renderNavItemContent(item, false)}
                    {verifyOpen && (
                      <div
                        onMouseLeave={() => setVerifyOpen(false)}
                        style={{
                          position: 'absolute',
                          top: '100%',
                          left: 0,
                          marginTop: '10px',
                          width: '230px',
                          background: 'rgba(12, 16, 28, 0.95)',
                          backdropFilter: 'blur(20px)',
                          border: '1px solid rgba(0, 240, 255, 0.25)',
                          borderRadius: '12px',
                          boxShadow: '0 12px 30px rgba(0,0,0,0.6)',
                          padding: '8px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                          zIndex: 1100
                        }}
                      >
                        {VERIFY_SUBITEMS.map((sub) => {
                          const Icon = sub.icon;
                          return (
                            <div
                              key={sub.route}
                              onClick={() => navigateTo(sub.route)}
                              style={dropdownItemStyle(activeRoute === sub.route)}
                            >
                              <Icon size={16} color={sub.iconColor} />
                              <span>{sub.label}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              if (item.kind === 'advanced') {
                return (
                  <div key={item.key} style={{ position: 'relative', flexShrink: 0 }}>
                    {renderNavItemContent(item, false)}
                    {advancedOpen && (
                      <div
                        onMouseLeave={() => setAdvancedOpen(false)}
                        style={{
                          position: 'absolute',
                          top: '100%',
                          right: 0,
                          marginTop: '10px',
                          width: '275px',
                          background: 'rgba(10, 14, 26, 0.97)',
                          backdropFilter: 'blur(20px)',
                          border: '1px solid rgba(168, 85, 247, 0.35)',
                          borderRadius: '12px',
                          boxShadow: '0 14px 36px rgba(0,0,0,0.7)',
                          padding: '8px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                          zIndex: 1100
                        }}
                      >
                        {ADVANCED_SUBITEMS.map((sub) => {
                          const Icon = sub.icon;
                          return (
                            <div
                              key={sub.route}
                              onClick={() => navigateTo(sub.route)}
                              style={dropdownItemStyle(activeRoute === sub.route)}
                            >
                              <Icon size={16} color={sub.iconColor} />
                              <span>{sub.label}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <div key={item.key} style={{ flexShrink: 0, display: 'inline-flex', alignItems: 'center' }}>
                  {renderNavItemContent(item, false)}
                </div>
              );
            })}
          </nav>
        )}

        {/* Right Action Icons, User Profile, API Status & Adaptive Hamburger */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            flexShrink: 0,
            whiteSpace: 'nowrap'
          }}
        >
          <div
            ref={rightUtilitiesRef}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              flexShrink: 0,
              whiteSpace: 'nowrap'
            }}
          >
            {/* API Health Live Badge - Strictly verified status */}
            <div
              className="nav-utility-desktop"
              title={
                !apiChecked
                  ? 'Connecting to FastAPI backend at port 8000...'
                  : apiOnline
                  ? 'FastAPI Backend Online & Operational (Port 8000)'
                  : 'FastAPI Backend Offline — Run start.bat or: cd backend && python -m uvicorn main:app --port 8000'
              }
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '5px 10px',
                borderRadius: '20px',
                background: !apiChecked
                  ? 'rgba(234, 179, 8, 0.1)'
                  : apiOnline
                  ? 'rgba(16, 185, 129, 0.1)'
                  : 'rgba(239, 68, 68, 0.1)',
                border: `1px solid ${
                  !apiChecked
                    ? 'rgba(234, 179, 8, 0.3)'
                    : apiOnline
                    ? 'rgba(16, 185, 129, 0.3)'
                    : 'rgba(239, 68, 68, 0.3)'
                }`,
                fontSize: '0.72rem',
                fontFamily: 'var(--font-mono)',
                fontWeight: 600,
                color: !apiChecked
                  ? 'var(--warning-amber)'
                  : apiOnline
                  ? 'var(--safe-green)'
                  : 'var(--danger-crimson)',
                whiteSpace: 'nowrap'
              }}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: !apiChecked
                    ? '#eab308'
                    : apiOnline
                    ? 'var(--safe-green)'
                    : 'var(--danger-crimson)',
                  boxShadow: `0 0 6px ${
                    !apiChecked
                      ? '#eab308'
                      : apiOnline
                      ? 'var(--safe-green)'
                      : 'var(--danger-crimson)'
                  }`
                }}
              />
              <span>{!apiChecked ? 'CHECKING...' : apiOnline ? 'API ONLINE' : 'API OFFLINE'}</span>
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              className="nav-utility-desktop"
              onClick={toggleTheme}
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '10px',
                padding: '7px',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {/* Settings Icon */}
            <button
              type="button"
              className="nav-utility-desktop"
              onClick={() => navigateTo('settings')}
              title="Settings & System Diagnostics"
              style={{
                background: activeRoute === 'settings' ? 'rgba(0, 240, 255, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                border: `1px solid ${activeRoute === 'settings' ? 'var(--accent-cyan)' : 'var(--border-subtle)'}`,
                borderRadius: '10px',
                padding: '7px',
                color: activeRoute === 'settings' ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Sliders size={16} />
            </button>

            {/* User Account / Sign In Pill */}
            {isAuthenticated && user ? (
              <div
                className="nav-auth-desktop"
                onClick={() => navigateTo('profile')}
                title={`Logged in as ${user.full_name || user.username} (${user.role}) - Click for Profile`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '4px 10px 4px 6px',
                  borderRadius: '24px',
                  background: activeRoute === 'profile' ? 'rgba(0, 240, 255, 0.18)' : 'rgba(255, 255, 255, 0.06)',
                  border: `1px solid ${activeRoute === 'profile' ? 'var(--accent-cyan)' : 'var(--border-subtle)'}`,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, var(--accent-cyan) 0%, var(--accent-purple) 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.74rem',
                    fontWeight: 800,
                    color: '#050811'
                  }}
                >
                  {(user.full_name || user.username).slice(0, 2).toUpperCase()}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#f8fafc' }}>
                    {user.username}
                  </span>
                  <span style={{ fontSize: '0.65rem', color: 'var(--accent-cyan)' }}>
                    Profile
                  </span>
                </div>
              </div>
            ) : (
              <button
                type="button"
                className="nav-auth-desktop"
                onClick={() => navigateTo('login')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, rgba(0,240,255,0.15) 0%, rgba(168,85,247,0.15) 100%)',
                  border: '1px solid var(--accent-cyan)',
                  color: 'var(--accent-cyan)',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <LogIn size={15} />
                <span>Sign In</span>
              </button>
            )}
          </div>

          {/* Three-Line Hamburger Menu (shown whenever any items overflow or on compact viewports) */}
          {showHamburger && (
            <button
              type="button"
              className="nav-mobile-toggle"
              aria-label="Toggle remaining navigation menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => {
                setMobileMenuOpen((prev) => !prev);
                setVerifyOpen(false);
                setAdvancedOpen(false);
              }}
              style={{
                background: mobileMenuOpen
                  ? 'rgba(0, 240, 255, 0.14)'
                  : 'rgba(255, 255, 255, 0.05)',
                border: `1px solid ${
                  mobileMenuOpen || hasActiveOverflow
                    ? 'var(--accent-cyan)'
                    : 'var(--border-subtle)'
                }`,
                borderRadius: '10px',
                padding: '8px',
                color: mobileMenuOpen || hasActiveOverflow ? 'var(--accent-cyan)' : 'var(--text-primary)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s ease'
              }}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          )}
        </div>
      </div>

      {/* Overflow Dropdown / Mobile Menu (ONLY remaining items that did not fit horizontally) */}
      {showHamburger && mobileMenuOpen && (
        <div
          className="mobile-drawer"
          style={{
            position: isCompactViewport ? 'relative' : 'absolute',
            top: isCompactViewport ? 'auto' : '100%',
            right: isCompactViewport ? 'auto' : '20px',
            width: isCompactViewport ? '100%' : '305px',
            background: 'rgba(8, 12, 22, 0.98)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: isCompactViewport ? 'none' : '1px solid rgba(0, 240, 255, 0.28)',
            borderTop: isCompactViewport ? '1px solid rgba(0, 240, 255, 0.2)' : '1px solid rgba(0, 240, 255, 0.28)',
            borderBottom: '1px solid var(--accent-cyan)',
            borderRadius: isCompactViewport ? 0 : '0 0 14px 14px',
            boxShadow: '0 18px 42px rgba(0, 0, 0, 0.78)',
            padding: '14px 18px 18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            maxHeight: 'calc(100vh - 82px)',
            overflowY: 'auto',
            zIndex: 1100
          }}
        >
          {overflowItems.map((item) => {
            if (item.kind === 'verify') {
              const expanded = overflowGroups.verify;
              return (
                <div key={item.key} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <button
                    type="button"
                    onClick={() => toggleOverflowGroup('verify')}
                    style={{
                      ...mobileItemStyle(isVerifyActive),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <span>Verify</span>
                    <ChevronDown
                      size={16}
                      style={{ transform: expanded ? 'rotate(180deg)' : 'none', transition: '0.2s' }}
                    />
                  </button>
                  {expanded && (
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px',
                        paddingLeft: '12px',
                        borderLeft: '1px solid rgba(0, 240, 255, 0.22)',
                        marginLeft: '10px'
                      }}
                    >
                      {VERIFY_SUBITEMS.map((sub) => {
                        const Icon = sub.icon;
                        return (
                          <button
                            type="button"
                            key={sub.route}
                            onClick={() => navigateTo(sub.route)}
                            style={{
                              ...mobileItemStyle(activeRoute === sub.route),
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px',
                              fontSize: '0.9rem',
                              padding: '8px 12px'
                            }}
                          >
                            <Icon size={15} color={sub.iconColor} />
                            <span>{sub.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            if (item.kind === 'advanced') {
              const expanded = overflowGroups.advanced;
              return (
                <div key={item.key} style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '2px' }}>
                  <button
                    type="button"
                    onClick={() => toggleOverflowGroup('advanced')}
                    style={{
                      ...mobileItemStyle(isAdvancedActive),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      color: isAdvancedActive ? '#e9d5ff' : '#d8b4fe',
                      background: isAdvancedActive ? 'rgba(168, 85, 247, 0.16)' : 'rgba(168, 85, 247, 0.06)'
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                      <Sparkles size={15} color="var(--accent-purple)" />
                      <span>Advanced Security</span>
                    </span>
                    <ChevronDown
                      size={16}
                      style={{ transform: expanded ? 'rotate(180deg)' : 'none', transition: '0.2s' }}
                    />
                  </button>
                  {expanded && (
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px',
                        paddingLeft: '12px',
                        borderLeft: '1px solid rgba(168, 85, 247, 0.3)',
                        marginLeft: '10px'
                      }}
                    >
                      {ADVANCED_SUBITEMS.map((sub) => {
                        const Icon = sub.icon;
                        return (
                          <button
                            type="button"
                            key={sub.route}
                            onClick={() => navigateTo(sub.route)}
                            style={{
                              ...mobileItemStyle(activeRoute === sub.route),
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px',
                              fontSize: '0.88rem',
                              padding: '8px 12px'
                            }}
                          >
                            <Icon size={15} color={sub.iconColor} />
                            <span>{sub.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            if (item.key === 'alerts-center') {
              return (
                <button
                  type="button"
                  key={item.key}
                  onClick={() => navigateTo('alerts-center')}
                  style={{
                    ...mobileItemStyle(activeRoute === 'alerts-center'),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    <Bell size={15} color={unreadAlerts > 0 ? 'var(--danger-crimson)' : 'currentColor'} />
                    <span>Alerts</span>
                  </span>
                  {unreadAlerts > 0 && (
                    <span
                      style={{
                        background: 'var(--danger-crimson)',
                        color: '#fff',
                        borderRadius: '10px',
                        padding: '1px 7px',
                        fontSize: '0.7rem',
                        fontWeight: 700
                      }}
                    >
                      {unreadAlerts}
                    </span>
                  )}
                </button>
              );
            }

            if (item.key === 'safe-preview' || item.key === 'email-integration') {
              const Icon = item.key === 'safe-preview' ? Compass : Mail;
              const iconColor =
                activeRoute === item.route
                  ? item.key === 'safe-preview'
                    ? 'var(--accent-cyan)'
                    : 'var(--accent-purple)'
                  : 'var(--text-secondary)';
              return (
                <button
                  type="button"
                  key={item.key}
                  onClick={() => navigateTo(item.route)}
                  style={{
                    ...mobileItemStyle(activeRoute === item.route),
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <Icon size={15} color={iconColor} />
                  <span>{item.label}</span>
                </button>
              );
            }

            return (
              <button
                type="button"
                key={item.key}
                onClick={() => navigateTo(item.route)}
                style={mobileItemStyle(activeRoute === item.route)}
              >
                {item.label}
              </button>
            );
          })}

          {/* Compact mobile utility bar shown only when <= 640px hides right-side utility icons */}
          <div
            className="nav-mobile-utilities-footer"
            style={{
              marginTop: '8px',
              paddingTop: '10px',
              borderTop: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'none',
              flexDirection: 'column',
              gap: '8px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', padding: '0 4px' }}>
              <span
                style={{
                  fontSize: '0.72rem',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 600,
                  color: !apiChecked ? 'var(--warning-amber)' : apiOnline ? 'var(--safe-green)' : 'var(--danger-crimson)'
                }}
              >
                ● {!apiChecked ? 'CHECKING API...' : apiOnline ? 'API ONLINE' : 'API OFFLINE'}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={toggleTheme}
                  style={{
                    background: 'rgba(255, 255, 255, 0.06)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '8px',
                    padding: '6px 10px',
                    color: 'var(--text-secondary)',
                    fontSize: '0.78rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer'
                  }}
                >
                  {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
                  <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('settings')}
                  style={{
                    background: activeRoute === 'settings' ? 'rgba(0, 240, 255, 0.15)' : 'rgba(255, 255, 255, 0.06)',
                    border: `1px solid ${activeRoute === 'settings' ? 'var(--accent-cyan)' : 'var(--border-subtle)'}`,
                    borderRadius: '8px',
                    padding: '6px 10px',
                    color: activeRoute === 'settings' ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                    fontSize: '0.78rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer'
                  }}
                >
                  <Sliders size={14} />
                  <span>Settings</span>
                </button>
              </div>
            </div>

            {isAuthenticated && user ? (
              <button type="button" onClick={() => navigateTo('profile')} style={mobileItemStyle(activeRoute === 'profile')}>
                My Profile (@{user.username})
              </button>
            ) : (
              <button type="button" onClick={() => navigateTo('login')} style={mobileItemStyle(activeRoute === 'login')}>
                Sign In / Register
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

const navItemStyle = (isActive) => ({
  background: 'none',
  border: 'none',
  color: isActive ? 'var(--accent-cyan)' : 'var(--text-secondary)',
  fontFamily: 'var(--font-display)',
  fontSize: '0.85rem',
  fontWeight: 600,
  letterSpacing: '0.02em',
  cursor: 'pointer',
  padding: '6px 2px',
  whiteSpace: 'nowrap',
  position: 'relative',
  transition: 'color 0.2s ease',
  display: 'inline-flex',
  alignItems: 'center'
});

const activeUnderlineStyle = {
  position: 'absolute',
  bottom: 0,
  left: 0,
  right: 0,
  height: '2px',
  background: 'var(--accent-cyan)',
  boxShadow: '0 0 10px var(--accent-cyan)'
};

const dropdownItemStyle = (isActive) => ({
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  padding: '10px 12px',
  borderRadius: '8px',
  color: isActive ? 'var(--accent-cyan)' : 'var(--text-primary)',
  background: isActive ? 'rgba(0, 240, 255, 0.1)' : 'transparent',
  fontSize: '0.88rem',
  fontFamily: 'var(--font-sans)',
  cursor: 'pointer',
  transition: 'all 0.15s ease'
});

const mobileItemStyle = (isActive) => ({
  background: isActive ? 'rgba(0, 240, 255, 0.12)' : 'transparent',
  color: isActive ? 'var(--accent-cyan)' : 'var(--text-primary)',
  border: 'none',
  textAlign: 'left',
  padding: '10px 14px',
  borderRadius: '8px',
  fontFamily: 'var(--font-display)',
  fontSize: '0.95rem',
  fontWeight: 600,
  cursor: 'pointer'
});
