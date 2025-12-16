import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getStoredUser, storeUser, type User } from '@/lib/auth';

export type AuthContextValue = {
  user: User | null;
  initializing: boolean;
  login: (input: { emailOrName: string }) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    (async () => {
      const u = await getStoredUser();
      setUser(u);
      setInitializing(false);
    })();
  }, []);

  const login = useCallback(async ({ emailOrName }: { emailOrName: string }) => {
    const val = emailOrName.trim();
    if (!val) throw new Error('Leeg veld');
    const isEmail = val.includes('@');
    const u: User = isEmail
      ? { id: val.toLowerCase(), email: val.toLowerCase(), name: val.split('@')[0] }
      : { id: `local:${val.toLowerCase()}`, name: val };
    setUser(u);
    await storeUser(u);
  }, []);

  const logout = useCallback(async () => {
    setUser(null);
    await storeUser(null);
  }, []);

  const value = useMemo(() => ({ user, initializing, login, logout }), [user, initializing, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
