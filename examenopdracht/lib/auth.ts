import AsyncStorage from '@react-native-async-storage/async-storage';

export type User = {
  id: string; // e.g. generated or email
  name?: string;
  email?: string;
};

const AUTH_KEY = 'auth_session_v1';

export async function getStoredUser(): Promise<User | null> {
  try {
    const raw = await AsyncStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as User;
    if (parsed && typeof parsed.id === 'string' && parsed.id.length > 0) return parsed;
    return null;
  } catch {
    return null;
  }
}

export async function storeUser(user: User | null): Promise<void> {
  try {
    if (!user) {
      await AsyncStorage.removeItem(AUTH_KEY);
      return;
    }
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(user));
  } catch {}
}

export function createUserFromInput(input: { emailOrName: string }): User {
  const val = input.emailOrName.trim();
  // simple: if contains @ treat as email, else name
  if (val.includes('@')) {
    return { id: val.toLowerCase(), email: val.toLowerCase(), name: val.split('@')[0] };
  }
  return { id: `local:${val.toLowerCase()}`, name: val };
}
