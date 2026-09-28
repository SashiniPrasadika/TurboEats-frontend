import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from 'api/services/auth';
import { AUTH_EXPIRED_EVENT, AUTH_TOKEN_KEY } from 'utils/constants';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(() => !!localStorage.getItem(AUTH_TOKEN_KEY));

  // Restore the session on first load
  useEffect(() => {
    if (!localStorage.getItem(AUTH_TOKEN_KEY)) return;
    authService
      .me()
      .then(setUser)
      .catch(() => localStorage.removeItem(AUTH_TOKEN_KEY))
      .finally(() => setBooting(false));
  }, []);

  // A 401 anywhere in the app signs the user out
  useEffect(() => {
    const onExpired = () => {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      setUser(null);
    };
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, []);

  const start = useCallback(({ token, user: u }) => {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    setUser(u);
    return u;
  }, []);

  const login = useCallback(async (email, password) => start(await authService.login(email, password)), [start]);
  const register = useCallback(async (payload) => start(await authService.register(payload)), [start]);

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    setUser(null);
  }, []);

  const refresh = useCallback(async () => {
    const u = await authService.me();
    setUser(u);
    return u;
  }, []);

  const updateUser = useCallback((patch) => setUser((u) => (u ? { ...u, ...patch } : u)), []);

  const value = useMemo(
    () => ({ user, booting, isAuthenticated: !!user, login, register, logout, refresh, updateUser }),
    [user, booting, login, register, logout, refresh, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
};
