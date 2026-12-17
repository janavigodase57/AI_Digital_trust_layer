import React, { useState } from 'react';
import { 
  UserPlus, 
  Lock, 
  User, 
  Mail, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  AlertCircle, 
  Check, 
  ShieldCheck 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Signup({ onNavigate, onShowToast }) {
  const { signup } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Password strength checks
  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumberOrSymbol = /[0-9!@#$%^&*(),.?":{}|<>]/.test(password);
  const score = [hasMinLength, hasUppercase, hasLowercase, hasNumberOrSymbol].filter(Boolean).length;

  const strengthLabel = score <= 1 ? 'Weak' : score <= 3 ? 'Moderate' : 'Strong';
  const strengthColor = score <= 1 ? 'var(--danger-crimson)' : score <= 3 ? 'var(--warning-amber)' : 'var(--safe-green)';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please retype identical passwords.');
      return;
    }

    if (score < 4) {
      setError('Password does not fulfill all security complexity requirements.');
      return;
    }

    setLoading(true);

    try {
      const newUser = await signup(username.trim(), email.trim(), password, fullName.trim());
      onShowToast({
        type: 'success',
        title: 'Account Registered',
        message: `Welcome to the Trust Layer, ${newUser.full_name || newUser.username}!`,
        duration: 4000
      });
      onNavigate('dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed. Please try a different username or email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '60px 20px', display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: '480px' }}>
        
        {/* Brand Icon & Heading */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, rgba(168,85,247,0.2) 0%, rgba(0,240,255,0.2) 100%)',
              border: '1px solid var(--accent-purple)',
              boxShadow: '0 0 20px rgba(168, 85, 247, 0.3)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '16px'
            }}
          >
            <UserPlus size={28} color="var(--accent-purple)" />
          </div>

          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
            Create <span style={{ color: 'var(--accent-purple)' }}>Analyst Profile</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: '6px' }}>
            Set up your credentials with cryptographically salted bcrypt protection
          </p>
        </div>

        {/* Signup Card */}
        <div
          className="card-cyber-glow"
          style={{
            background: 'rgba(12, 17, 31, 0.85)',
            backdropFilter: 'blur(20px)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '18px',
            padding: '32px'
          }}
        >
          {error && (
            <div
              style={{
                padding: '12px 14px',
                borderRadius: '10px',
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: 'var(--danger-crimson)',
                fontSize: '0.84rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '20px'
              }}
            >
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            {/* Username & Full Name Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Username *
                </label>
                <div style={{ position: 'relative' }}>
                  <User size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="text"
                    className="input-cyber"
                    placeholder="analyst_jane"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    style={{ width: '100%', paddingLeft: '36px', boxSizing: 'border-box' }}
                    required
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                  Full Name
                </label>
                <input
                  type="text"
                  className="input-cyber"
                  placeholder="Jane Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  style={{ width: '100%', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            {/* Email Address */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Email Address *
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="email"
                  className="input-cyber"
                  placeholder="jane.doe@organization.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ width: '100%', paddingLeft: '36px', boxSizing: 'border-box' }}
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Master Password *
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="input-cyber"
                  placeholder="At least 8 characters..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ width: '100%', paddingLeft: '36px', paddingRight: '36px', boxSizing: 'border-box' }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    padding: '4px'
                  }}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>

              {/* Password Strength Indicator */}
              {password && (
                <div style={{ marginTop: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.74rem', marginBottom: '4px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Strength:</span>
                    <span style={{ color: strengthColor, fontWeight: 700 }}>{strengthLabel}</span>
                  </div>
                  
                  {/* Progress Bar */}
                  <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.08)', borderRadius: '2px', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${(score / 4) * 100}%`,
                        height: '100%',
                        background: strengthColor,
                        transition: 'width 0.3s ease, background 0.3s ease'
                      }}
                    />
                  </div>

                  {/* Requirements Checklist */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', marginTop: '8px', fontSize: '0.72rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: hasMinLength ? 'var(--safe-green)' : 'var(--text-muted)' }}>
                      <Check size={12} color={hasMinLength ? 'var(--safe-green)' : 'gray'} /> 8+ Characters
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: hasUppercase ? 'var(--safe-green)' : 'var(--text-muted)' }}>
                      <Check size={12} color={hasUppercase ? 'var(--safe-green)' : 'gray'} /> Uppercase (A-Z)
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: hasLowercase ? 'var(--safe-green)' : 'var(--text-muted)' }}>
                      <Check size={12} color={hasLowercase ? 'var(--safe-green)' : 'gray'} /> Lowercase (a-z)
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: hasNumberOrSymbol ? 'var(--safe-green)' : 'var(--text-muted)' }}>
                      <Check size={12} color={hasNumberOrSymbol ? 'var(--safe-green)' : 'gray'} /> Number / Symbol
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Confirm Password *
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="input-cyber"
                  placeholder="Repeat your password..."
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  style={{ width: '100%', paddingLeft: '36px', boxSizing: 'border-box' }}
                  required
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{
                width: '100%',
                padding: '12px',
                marginTop: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                fontSize: '0.95rem',
                background: 'linear-gradient(135deg, var(--accent-purple) 0%, #7c3aed 100%)'
              }}
            >
              {loading ? (
                <span>Registering Account...</span>
              ) : (
                <>
                  <span>Create Protected Account</span>
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          {/* Navigation to Login */}
          <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Already have an active account?{' '}
            <button
              onClick={() => onNavigate('login')}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--accent-purple)',
                fontWeight: 600,
                cursor: 'pointer',
                textDecoration: 'underline'
              }}
            >
              Sign In
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
