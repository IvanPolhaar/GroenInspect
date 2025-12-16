import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';

export type MeldingType = 'Onderhoud' | 'Schade' | 'Overig';
export type MeldingCategory = 'bomen' | 'plantsoenen' | 'straatgroen' | 'bermen';

export type Melding = {
  id: string;
  type: MeldingType;
  category: MeldingCategory;
  description: string;
  photoUri?: string;
  location?: { latitude: number; longitude: number; accuracy?: number };
  createdAt: string; // ISO
  userId?: string;
};

const STORAGE_KEY = 'meldingen';

export async function listMeldingen(): Promise<Melding[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as Melding[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveMelding(data: Omit<Melding, 'id' | 'createdAt'>): Promise<Melding> {
  const melding: Melding = {
    ...data,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
  };
  const list = await listMeldingen();
  list.unshift(melding);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  return melding;
}

export async function clearMeldingen(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
}

export async function getMeldingById(id: string): Promise<Melding | undefined> {
  const list = await listMeldingen();
  return list.find((m) => m.id === id);
}

export async function deleteMelding(id: string): Promise<void> {
  const list = await listMeldingen();
  const filtered = list.filter((m) => m.id !== id);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
}

export async function persistImageToDocuments(sourceUri: string): Promise<string> {
  const baseDir = (FileSystem as any).documentDirectory || (FileSystem as any).cacheDirectory || '';
  if (!baseDir) {
    return sourceUri;
  }
  try {
    const dir = baseDir + 'meldingen';
    const dirInfo = await FileSystem.getInfoAsync(dir);
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
    }
    const ext = sourceUri.split('.').pop() || 'jpg';
    const dest = `${dir}/${Date.now()}-${Math.random().toString(36).slice(2, 6)}.${ext}`;
    await FileSystem.copyAsync({ from: sourceUri, to: dest });
    return dest;
  } catch {
    return sourceUri;
  }
}
