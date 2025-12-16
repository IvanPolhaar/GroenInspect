import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type User = {
  id: string;
  name: string;
};

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  signIn: (username: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
};

const AUTH_KEY = 'auth:user';
const USERS_KEY = 'auth:users';

type StoredUser = { id: string; name: string; password: string };

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(AUTH_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as User;
          if (parsed && parsed.id) setUser(parsed);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const signIn = useCallback(async (username: string, password: string) => {
    const u = username.trim();
    const p = password.trim();
    if (!u || !p) throw new Error('Vul gebruikersnaam en wachtwoord in');
    const raw = await AsyncStorage.getItem(USERS_KEY);
    const users: StoredUser[] = raw ? JSON.parse(raw) : [];
    const normalized = u.toLowerCase().replace(/[^a-z0-9_-]/g, '');
    const existing = users.find((x) => x.id === normalized);
    if (!existing) throw new Error('Account niet gevonden. Registreer eerst.');
    if (existing.password !== p) throw new Error('Onjuist wachtwoord.');
    const session: User = { id: existing.id, name: existing.name };
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(session));
    setUser(session);
  }, []);

  const signOut = useCallback(async () => {
    await AsyncStorage.removeItem(AUTH_KEY);
    setUser(null);
  }, []);

  const register = useCallback(async (username: string, password: string) => {
    const u = username.trim();
    const p = password.trim();
    if (!u || !p) throw new Error('Vul gebruikersnaam en wachtwoord in');
    if (p.length < 4) throw new Error('Wachtwoord moet minimaal 4 tekens bevatten');
    const normalized = u.toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (!normalized) throw new Error('Ongeldige gebruikersnaam');
    const raw = await AsyncStorage.getItem(USERS_KEY);
    const users: StoredUser[] = raw ? JSON.parse(raw) : [];
    if (users.some((x) => x.id === normalized)) throw new Error('Gebruikersnaam is al in gebruik');
    const newStored: StoredUser = { id: normalized, name: u, password: p };
    const next = [newStored, ...users];
    await AsyncStorage.setItem(USERS_KEY, JSON.stringify(next));
    const session: User = { id: normalized, name: u };
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(session));
    setUser(session);
  }, []);

  const value = useMemo(() => ({ user, loading, signIn, signOut, register }), [user, loading, signIn, signOut, register]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
