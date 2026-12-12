import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { setSessionExpiredHandler } from '../api/client.js';
import { getMe, logout as apiLogout } from '../api/endpoints/auth.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);

  const refreshSession = useCallback(async () => {
    try {
      const me = await getMe();
      setUser(me);
      setSessionExpired(false);
      return me;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      setUser(null);
      setSessionExpired(true);
    });
    refreshSession();
    return () => setSessionExpiredHandler(null);
  }, [refreshSession]);

  const signInSuccess = useCallback((sessionUser) => {
    setUser(sessionUser);
    setSessionExpired(false);
    setLoading(false);
  }, []);

  const signOut = useCallback(async () => {
    try {
      await apiLogout();
    } catch {
      // Clear client state even if cookie was already expired
    }
    setUser(null);
    setSessionExpired(false);
  }, []);

  const value = {
    user,
    loading,
    sessionExpired,
    clearSessionExpired: () => setSessionExpired(false),
    refreshSession,
    signInSuccess,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
