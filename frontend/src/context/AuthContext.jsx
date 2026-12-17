import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  getAuthToken,
  setAuthToken,
  clearAuthToken,
  loginUser,
  signupUser,
  getCurrentUser,
  updateUserProfile,
  logoutUser
} from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setTokenState] = useState(getAuthToken());
  const [loading, setLoading] = useState(true);

  // Initialize and verify existing session on page load
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = getAuthToken();
      if (storedToken) {
        try {
          const profile = await getCurrentUser();
          setUser(profile);
          setTokenState(storedToken);
        } catch (err) {
          console.warn('Session expired or invalid, clearing authentication state');
          clearAuthToken();
          setUser(null);
          setTokenState('');
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (usernameOrEmail, password) => {
    const res = await loginUser(usernameOrEmail, password);
    setTokenState(res.access_token);
    setUser(res.user);
    return res.user;
  };

  const signup = async (username, email, password, fullName = '') => {
    const res = await signupUser(username, email, password, fullName);
    setTokenState(res.access_token);
    setUser(res.user);
    return res.user;
  };

  const logout = async () => {
    await logoutUser();
    setUser(null);
    setTokenState('');
  };

  const refreshProfile = async () => {
    try {
      const profile = await getCurrentUser();
      setUser(profile);
      return profile;
    } catch (err) {
      console.error('Failed to refresh profile:', err);
      return null;
    }
  };

  const updateProfile = async (data) => {
    const updated = await updateUserProfile(data);
    setUser(updated);
    return updated;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        loading,
        login,
        signup,
        logout,
        refreshProfile,
        updateProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
