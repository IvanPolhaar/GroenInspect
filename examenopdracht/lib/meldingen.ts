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
  address?: string;
  createdAt: string; // ISO
};

const keyForUser = (userId: string) => `meldingen:${userId}`;

export async function listMeldingen(userId: string): Promise<Melding[]> {
  const raw = await AsyncStorage.getItem(keyForUser(userId));
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as Melding[];
    if (!Array.isArray(parsed)) return [];
    
    // Migrate old meldingen without addresses
    let needsUpdate = false;
    const updated = await Promise.all(parsed.map(async (melding) => {
      if (melding.location && !melding.address) {
        needsUpdate = true;
        const address = await reverseGeocode(melding.location.latitude, melding.location.longitude);
        return { ...melding, address };
      }
      return melding;
    }));
    
    if (needsUpdate) {
      await AsyncStorage.setItem(keyForUser(userId), JSON.stringify(updated));
    }
    
    return updated;
  } catch {
    return [];
  }
}

export async function saveMelding(userId: string, data: Omit<Melding, 'id' | 'createdAt'>): Promise<Melding> {
  // Fetch address if location exists
  let address: string | undefined;
  if (data.location) {
    address = await reverseGeocode(data.location.latitude, data.location.longitude);
  }
  
  const melding: Melding = {
    ...data,
    address,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
  };
  const list = await listMeldingen(userId);
  list.unshift(melding);
  await AsyncStorage.setItem(keyForUser(userId), JSON.stringify(list));
  return melding;
}

export async function clearMeldingen(userId: string): Promise<void> {
  await AsyncStorage.removeItem(keyForUser(userId));
}

export async function getMeldingById(userId: string, id: string): Promise<Melding | undefined> {
  const list = await listMeldingen(userId);
  return list.find((m) => m.id === id);
}

export async function deleteMelding(userId: string, id: string): Promise<void> {
  const list = await listMeldingen(userId);
  const filtered = list.filter((m) => m.id !== id);
  await AsyncStorage.setItem(keyForUser(userId), JSON.stringify(filtered));
}

export async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`,
      { headers: { 'User-Agent': 'MeldApp' } }
    );
    const data = await response.json();
    
    if (data.address) {
      const parts = [];
      if (data.address.road) parts.push(data.address.road);
      if (data.address.house_number) parts.push(data.address.house_number);
      if (data.address.city || data.address.town || data.address.village) {
        parts.push(data.address.city || data.address.town || data.address.village);
      }
      return parts.length > 0 ? parts.join(', ') : `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    }
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  } catch (error) {
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  }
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
