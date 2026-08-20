import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authApi from '../api/auth';
import { getAccessToken, isTokenExpired } from '../api/tokens';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = getAccessToken();
    if (!token || isTokenExpired(token, 0)) {
      const refresh = localStorage.getItem('claint_refresh_token');
      if (!refresh) {
        setUser(null);
        setLoading(false);
        return null;
      }
    }

    try {
      const nextUser = await authApi.getUser();
      setUser(nextUser);
      return nextUser;
    } catch {
      authApi.signOut();
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = useCallback(async (credentials) => {
    await authApi.signIn(credentials);
    return loadUser();
  }, [loadUser]);

  const register = useCallback(async (payload) => {
    await authApi.signUp(payload);
    await authApi.signIn({ email: payload.email, password: payload.password });
    return loadUser();
  }, [loadUser]);

  const logout = useCallback(() => {
    authApi.signOut();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      reloadUser: loadUser,
    }),
    [user, loading, login, register, logout, loadUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
