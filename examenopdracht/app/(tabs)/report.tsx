import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/components/auth/auth-context';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { MeldingCategory, MeldingType, persistImageToDocuments, saveMelding } from '@/lib/meldingen';

const TYPES: MeldingType[] = ['Onderhoud', 'Schade', 'Overig'];
const CATEGORIES: MeldingCategory[] = ['bomen', 'plantsoenen', 'straatgroen', 'bermen'];

export default function ReportScreen() {
  const scheme = useColorScheme() ?? 'light';
  const tint = Colors[scheme].tint;
  const { user } = useAuth();

  const [type, setType] = useState<MeldingType>('Onderhoud');
  const [category, setCategory] = useState<MeldingCategory>('bomen');
  const [description, setDescription] = useState('');
  const [photoUri, setPhotoUri] = useState<string | undefined>();
  const [loc, setLoc] = useState<{ latitude: number; longitude: number; accuracy?: number } | undefined>();
  const [address, setAddress] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const coords = { latitude: pos.coords.latitude, longitude: pos.coords.longitude, accuracy: pos.coords.accuracy ?? undefined };
      setLoc(coords);
      try {
        const addr = await Location.reverseGeocodeAsync({ latitude: coords.latitude, longitude: coords.longitude });
        if (addr && addr[0]) setAddress(formatAddress(addr[0]));
      } catch {}
    })();
  }, []);

  const onRefreshLocation = useCallback(async () => {
    try {
      const has = await Location.getForegroundPermissionsAsync();
      if (has.status !== 'granted') {
        const r = await Location.requestForegroundPermissionsAsync();
        if (r.status !== 'granted') return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const coords = { latitude: pos.coords.latitude, longitude: pos.coords.longitude, accuracy: pos.coords.accuracy ?? undefined };
      setLoc(coords);
      try {
        const addr = await Location.reverseGeocodeAsync({ latitude: coords.latitude, longitude: coords.longitude });
        if (addr && addr[0]) setAddress(formatAddress(addr[0]));
      } catch {}
    } catch (e) {
      Alert.alert('Locatie', 'Kon locatie niet ophalen.');
    }
  }, []);

  const onTakePhoto = useCallback(async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        // Try library fallback if no camera permission
        const lib = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 0.7,
        });
        if (!lib.canceled) {
          const asset = lib.assets[0];
          const persisted = await persistImageToDocuments(asset.uri);
          setPhotoUri(persisted);
        } else {
          Alert.alert('Camera', 'Camera-toegang geweigerd. Kies een foto uit je galerij.');
        }
        return;        
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 0.7,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      const persisted = await persistImageToDocuments(asset.uri);
      setPhotoUri(persisted);
    } catch (e) {
      try {
        const lib = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 0.7,
        });
        if (!lib.canceled) {
          const asset = lib.assets[0];
          const persisted = await persistImageToDocuments(asset.uri);
          setPhotoUri(persisted);
          return;
        }
      } catch {}
      Alert.alert('Foto', 'Kon foto niet maken. Probeer een foto uit je galerij te kiezen.');
    }
  }, []);

  const canSubmit = useMemo(() => {
    return !!type && !!category && description.trim().length > 0;
  }, [type, category, description]);

  const onSubmit = useCallback(async () => {
    if (!canSubmit) return;
    setBusy(true);
    try {
      if (!user) throw new Error('Niet ingelogd');
      await saveMelding(user.id, { type, category, description: description.trim(), photoUri, location: loc });
      Alert.alert('Melding opgeslagen', 'De melding is lokaal opgeslagen (offline beschikbaar).');
      // reset form
      setType('Onderhoud');
      setCategory('bomen');
      setDescription('');
      setPhotoUri(undefined);
    } catch (e) {
      Alert.alert('Opslaan mislukt', 'Probeer het later opnieuw.');
    } finally {
      setBusy(false);
    }
  }, [canSubmit, type, category, description, photoUri, loc, user]);

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top','right','left']}>
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={[styles.h1, { color: Colors[scheme].text }]}>Nieuwe melding</Text>

      <Text style={[styles.label, { color: Colors[scheme].text }]}>Type</Text>
      <View style={styles.rowWrap}>
        {TYPES.map((t) => (
          <Chip key={t} selected={type === t} onPress={() => setType(t)} tint={tint}>
            {t}
          </Chip>
        ))}
      </View>

      <Text style={[styles.label, { color: Colors[scheme].text }]}>Categorie</Text>
      <View style={styles.rowWrap}>
        {CATEGORIES.map((c) => (
          <Chip key={c} selected={category === c} onPress={() => setCategory(c)} tint={tint}>
            {capitalize(c)}
          </Chip>
        ))}
      </View>

      <Text style={[styles.label, { color: Colors[scheme].text }]}>Omschrijving</Text>
      <TextInput
        placeholder="Beschrijf het probleem..."
        placeholderTextColor={Colors[scheme].icon}
        value={description}
        onChangeText={setDescription}
        multiline
        style={[styles.input, { borderColor: Colors[scheme].icon, color: Colors[scheme].text }]}
      />

      <Text style={[styles.label, { color: Colors[scheme].text }]}>Foto</Text>
      <View style={styles.rowWrap}>
        <Chip onPress={onTakePhoto} tint={tint}>Maak foto</Chip>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.thumb} />
        ) : null}
      </View>

      <Text style={[styles.label, { color: Colors[scheme].text }]}>Locatie</Text>
      <View style={styles.rowWrap}>
        <Chip onPress={onRefreshLocation} tint={tint}>Ververs locatie</Chip>
        <Text style={{ color: Colors[scheme].icon }}>
          {address ?? (loc ? `${loc.latitude.toFixed(5)}, ${loc.longitude.toFixed(5)}` : 'Geen locatie')}
        </Text>
      </View>

      <Pressable
        onPress={onSubmit}
        disabled={!canSubmit || busy}
        style={({ pressed }) => [
          styles.submit,
          {
            backgroundColor: !canSubmit || busy ? '#aaa' : tint,
            opacity: pressed ? 0.9 : 1,
          },
        ]}
      >
        <Text style={styles.submitText}>{busy ? 'Opslaan...' : 'Melding opslaan'}</Text>
      </Pressable>

      <View style={{ height: 32 }} />
    </ScrollView>
    </SafeAreaView>
  );
}

function Chip({ children, selected, onPress, tint }: { children: React.ReactNode; selected?: boolean; onPress?: () => void; tint: string }) {
  const selectedTextColor = (tint || '').toLowerCase() === '#fff' || (tint || '').toLowerCase() === 'white' ? '#000' : '#fff';
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? tint : 'transparent',
          borderColor: tint,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <Text style={{ color: selected ? selectedTextColor : tint, fontWeight: '600' }}>{children}</Text>
    </Pressable>
  );
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function formatAddress(a: Location.LocationGeocodedAddress) {
  const parts = [a.streetNumber, a.street, a.postalCode, a.city, a.region, a.country].filter(Boolean);
  return parts.join(', ');
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
  },
  h1: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  rowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
  },
  input: {
    minHeight: 100,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    textAlignVertical: 'top',
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  submit: {
    marginTop: 16,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  submitText: {
    color: '#000000ff',
    fontWeight: '700',
    fontSize: 16,
  },
});
