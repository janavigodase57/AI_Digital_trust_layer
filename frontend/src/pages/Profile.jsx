import React, { useState, useEffect } from 'react';
import { 
  User, 
  ShieldCheck, 
  Key, 
  Mail, 
  Calendar, 
  Activity, 
  ShieldAlert, 
  LogOut, 
  Save, 
  Lock, 
  AlertCircle,
  CheckCircle2,
  LockKeyhole
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Profile({ onNavigate, onShowToast }) {
  const { user, isAuthenticated, logout, updateProfile, refreshProfile } = useAuth();
  
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [passwordMsg, setPasswordMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || '');
      setEmail(user.email || '');
    }
  }, [user]);

  if (!isAuthenticated || !user) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <div className="card-cyber-glow" style={{ maxWidth: '500px', margin: '0 auto', padding: '40px' }}>
          <LockKeyhole size={48} color="var(--accent-cyan)" style={{ marginBottom: '16px' }} />
          <h2 style={{ fontFamily: 'var(--font-display)', color: '#f8fafc' }}>Authentication Required</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '24px' }}>
            Please sign in to access your security profile, custom threat notifications, and private verification log.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <button onClick={() => onNavigate('login')} className="btn btn-primary">Sign In</button>
            <button onClick={() => onNavigate('signup')} className="btn btn-secondary">Create Account</button>
          </div>
        </div>
      </div>
    );
  }

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg('');

    try {
      await updateProfile({
        full_name: fullName.trim(),
        email: email.trim()
      });
      setProfileMsg('Profile information updated successfully.');
      onShowToast({
        type: 'success',
        title: 'Profile Saved',
        message: 'Your analyst details have been updated.',
        duration: 3000
      });
    } catch (err) {
      setProfileMsg(err.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMsg({ type: '', text: '' });

    if (newPassword !== confirmNewPassword) {
      setPasswordMsg({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    if (newPassword.length < 8) {
      setPasswordMsg({ type: 'error', text: 'New password must be at least 8 characters long.' });
      return;
    }

    setChangingPassword(true);

    try {
      await updateProfile({
        current_password: currentPassword,
        new_password: newPassword
      });
      setPasswordMsg({ type: 'success', text: 'Password successfully updated!' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      onShowToast({
        type: 'success',
        title: 'Password Changed',
        message: 'Your account password has been updated securely.',
        duration: 3500
      });
    } catch (err) {
      setPasswordMsg({ type: 'error', text: err.message || 'Failed to change password. Verify your current password.' });
    } finally {
      setChangingPassword(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    onShowToast({
      type: 'info',
      title: 'Session Ended',
      message: 'You have been safely signed out.',
      duration: 3000
    });
    onNavigate('home');
  };

  return (
    <div className="container" style={{ padding: '40px 20px', maxWidth: '960px' }}>
      
      {/* Page Title & User Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '20px',
          marginBottom: '32px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, rgba(0,240,255,0.2) 0%, rgba(168,85,247,0.3) 100%)',
              border: '2px solid var(--accent-cyan)',
              boxShadow: '0 0 25px rgba(0, 240, 255, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem',
              fontWeight: 800,
              color: 'var(--accent-cyan)',
              fontFamily: 'var(--font-display)'
            }}
          >
            {(user.full_name || user.username).slice(0, 2).toUpperCase()}
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.7rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                {user.full_name || user.username}
              </h1>
              <span
                style={{
                  padding: '3px 10px',
                  borderRadius: '20px',
                  background: 'rgba(0, 240, 255, 0.12)',
                  border: '1px solid var(--accent-cyan)',
                  color: 'var(--accent-cyan)',
                  fontSize: '0.72rem',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 600
                }}
              >
                {user.role}
              </span>
            </div>

            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '4px', display: 'flex', gap: '14px' }}>
              <span>@{user.username}</span>
              <span>•</span>
              <span>{user.email || 'No email registered'}</span>
            </div>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="btn btn-secondary"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            borderColor: 'rgba(239, 68, 68, 0.3)',
            color: 'var(--danger-crimson)'
          }}
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Security Stats Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '18px',
          marginBottom: '32px'
        }}
      >
        <div className="card-cyber-glow" style={{ padding: '20px', background: 'rgba(12, 17, 31, 0.8)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Private Scans</span>
            <Activity size={18} color="var(--accent-cyan)" />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#f8fafc', fontFamily: 'var(--font-display)', marginTop: '8px' }}>
            {user.scan_count || 0}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Analyses tied to your user ID
          </div>
        </div>

        <div className="card-cyber-glow" style={{ padding: '20px', background: 'rgba(12, 17, 31, 0.8)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Threats Flagged</span>
            <ShieldAlert size={18} color="var(--danger-crimson)" />
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--danger-crimson)', fontFamily: 'var(--font-display)', marginTop: '8px' }}>
            {user.high_risk_count || 0}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            High-risk indicators discovered
          </div>
        </div>

        <div className="card-cyber-glow" style={{ padding: '20px', background: 'rgba(12, 17, 31, 0.8)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Security Layer</span>
            <ShieldCheck size={18} color="var(--safe-green)" />
          </div>
          <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--safe-green)', fontFamily: 'var(--font-mono)', marginTop: '12px' }}>
            JWT + Bcrypt (x12)
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
            Per-user SQL isolation active
          </div>
        </div>
      </div>

      {/* Two Column Layout: Profile Details & Password Change */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '24px' }}>
        
        {/* Profile Info Form */}
        <div className="card-cyber-glow" style={{ padding: '26px', background: 'rgba(12, 17, 31, 0.85)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <User size={20} color="var(--accent-cyan)" />
            <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.15rem', color: '#f8fafc' }}>
              Analyst Information
            </h3>
          </div>

          {profileMsg && (
            <div
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                background: 'rgba(0, 240, 255, 0.08)',
                border: '1px solid rgba(0, 240, 255, 0.25)',
                color: 'var(--accent-cyan)',
                fontSize: '0.82rem',
                marginBottom: '16px'
              }}
            >
              {profileMsg}
            </div>
          )}

          <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Username
              </label>
              <input
                type="text"
                className="input-cyber"
                value={user.username}
                disabled
                style={{ width: '100%', opacity: 0.6, cursor: 'not-allowed', boxSizing: 'border-box' }}
              />
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Unique identifier cannot be modified.</span>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Full Name
              </label>
              <input
                type="text"
                className="input-cyber"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your Full Name"
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Email Address
              </label>
              <input
                type="email"
                className="input-cyber"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@organization.com"
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="btn btn-primary"
              style={{
                alignSelf: 'flex-start',
                marginTop: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <Save size={16} />
              <span>{savingProfile ? 'Saving...' : 'Save Profile Changes'}</span>
            </button>
          </form>
        </div>

        {/* Change Password Form */}
        <div className="card-cyber-glow" style={{ padding: '26px', background: 'rgba(12, 17, 31, 0.85)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <Key size={20} color="var(--accent-purple)" />
            <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.15rem', color: '#f8fafc' }}>
              Security Credentials
            </h3>
          </div>

          {passwordMsg.text && (
            <div
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                background: passwordMsg.type === 'error' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                border: `1px solid ${passwordMsg.type === 'error' ? 'rgba(239, 68, 68, 0.3)' : 'rgba(16, 185, 129, 0.3)'}`,
                color: passwordMsg.type === 'error' ? 'var(--danger-crimson)' : 'var(--safe-green)',
                fontSize: '0.82rem',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              {passwordMsg.type === 'error' ? <AlertCircle size={15} /> : <CheckCircle2 size={15} />}
              <span>{passwordMsg.text}</span>
            </div>
          )}

          <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Current Password
              </label>
              <input
                type="password"
                className="input-cyber"
                placeholder="••••••••••••"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                style={{ width: '100%', boxSizing: 'border-box' }}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                New Password (8+ chars)
              </label>
              <input
                type="password"
                className="input-cyber"
                placeholder="At least 8 chars with mixed case & symbols..."
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                style={{ width: '100%', boxSizing: 'border-box' }}
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Confirm New Password
              </label>
              <input
                type="password"
                className="input-cyber"
                placeholder="Repeat new password..."
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                style={{ width: '100%', boxSizing: 'border-box' }}
                required
              />
            </div>

            <button
              type="submit"
              disabled={changingPassword}
              className="btn btn-secondary"
              style={{
                alignSelf: 'flex-start',
                marginTop: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <Lock size={16} />
              <span>{changingPassword ? 'Updating...' : 'Update Password'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
