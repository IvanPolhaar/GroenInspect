import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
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
  const colors = Colors[scheme];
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
    Alert.alert(
      'Foto toevoegen',
      'Kies hoe je een foto wilt toevoegen',
      [
        {
          text: 'Camera',
          onPress: async () => {
            try {
              const { status } = await ImagePicker.requestCameraPermissionsAsync();
              if (status !== 'granted') {
                Alert.alert('Camera', 'Camera-toegang geweigerd.');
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
              Alert.alert('Foto', 'Kon foto niet maken.');
            }
          },
        },
        {
          text: 'Galerij',
          onPress: async () => {
            try {
              const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: false,
                quality: 0.7,
              });
              if (result.canceled) return;
              const asset = result.assets[0];
              const persisted = await persistImageToDocuments(asset.uri);
              setPhotoUri(persisted);
            } catch (e) {
              Alert.alert('Foto', 'Kon foto niet kiezen.');
            }
          },
        },
        { text: 'Annuleer', style: 'cancel' },
      ]
    );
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
      Alert.alert('Melding opgeslagen');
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
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top','right','left']}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <LinearGradient
          colors={[colors.gradient1, colors.gradient2]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <View>
            <Text style={styles.headerTitle}>Nieuwe melding</Text>
            <Text style={styles.headerSubtitle}>Meld een probleem in de openbare ruimte</Text>
          </View>
        </LinearGradient>

        <View style={styles.formContainer}>
          {/* Type Selection */}
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.text }]}>Type melding</Text>
            <View style={styles.chipContainer}>
              {TYPES.map((t) => (
                <Chip 
                  key={t} 
                  selected={type === t} 
                  onPress={() => setType(t)} 
                  colors={colors}
                >
                  {t}
                </Chip>
              ))}
            </View>
          </View>

          {/* Category Selection */}
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.text }]}>Categorie</Text>
            <View style={styles.chipContainer}>
              {CATEGORIES.map((c) => (
                <Chip 
                  key={c} 
                  selected={category === c} 
                  onPress={() => setCategory(c)} 
                  colors={colors}
                >
                  {capitalize(c)}
                </Chip>
              ))}
            </View>
          </View>

          {/* Description */}
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.text }]}>Omschrijving</Text>
            <TextInput
              placeholder="Beschrijf het probleem in detail..."
              placeholderTextColor={colors.icon}
              value={description}
              onChangeText={setDescription}
              multiline
              style={[
                styles.textArea, 
                { 
                  borderColor: colors.border, 
                  color: colors.text,
                  backgroundColor: colors.card 
                }
              ]}
            />
          </View>

          {/* Photo */}
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.text }]}>Foto (optioneel)</Text>
            <View style={styles.photoContainer}>
              {photoUri ? (
                <View style={styles.photoPreview}>
                  <Image source={{ uri: photoUri }} style={styles.photoImage} />
                  <Pressable 
                    onPress={() => setPhotoUri(undefined)}
                    style={styles.removePhotoBtn}
                  >
                    <Text style={styles.removePhotoText}>✕</Text>
                  </Pressable>
                </View>
              ) : (
                <Pressable 
                  onPress={onTakePhoto}
                  style={[styles.photoButton, { borderColor: colors.border }]}
                >
                  <Text style={[styles.photoButtonIcon, { color: colors.icon }]}>+</Text>
                  <Text style={[styles.photoButtonText, { color: colors.text }]}>Foto toevoegen</Text>
                  <Text style={[styles.photoButtonSubtext, { color: colors.icon }]}>
                    Camera of galerij
                  </Text>
                </Pressable>
              )}
            </View>
          </View>

          {/* Location */}
          <View style={styles.section}>
            <View style={styles.locationHeader}>
              <Text style={[styles.sectionLabel, { color: colors.text }]}>Locatie</Text>
              <Pressable 
                onPress={onRefreshLocation}
                style={[styles.refreshLocationBtn, { borderColor: colors.border }]}
              >
                <Text style={{ color: colors.tint, fontSize: 14 }}>↻ Ververs</Text>
              </Pressable>
            </View>
            <View style={[styles.locationCard, { backgroundColor: colors.card }, styles.shadow]}>
              <Text style={[styles.locationIcon, { color: colors.tint }]}>⌖</Text>
              <Text style={[styles.locationText, { color: colors.text }]}>
                {address ?? (loc ? `${loc.latitude.toFixed(5)}, ${loc.longitude.toFixed(5)}` : 'Geen locatie beschikbaar')}
              </Text>
            </View>
          </View>

          {/* Submit Button */}
          <Pressable
            onPress={onSubmit}
            disabled={!canSubmit || busy}
            style={({ pressed }) => [
              styles.submitButton,
              { opacity: pressed ? 0.9 : 1 }
            ]}
          >
            <LinearGradient
              colors={!canSubmit || busy ? ['#9ca3af', '#9ca3af'] : [colors.gradient1, colors.gradient2]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.submitGradient}
            >
              <Text style={styles.submitText}>{busy ? 'Opslaan...' : 'Melding opslaan'}</Text>
            </LinearGradient>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}


function Chip({ 
  children, 
  selected, 
  onPress, 
  colors 
}: { 
  children: React.ReactNode; 
  selected?: boolean; 
  onPress?: () => void; 
  colors: typeof Colors.light 
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? colors.tint : colors.card,
          borderColor: selected ? colors.tint : colors.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <Text style={{ 
        color: selected ? '#ffffff' : colors.text, 
        fontWeight: selected ? '600' : '500',
        fontSize: 15 
      }}>
        {children}
      </Text>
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
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 32,
    marginBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 6,
  },
  headerSubtitle: {
    fontSize: 15,
    color: '#ffffff',
    opacity: 0.9,
  },
  formContainer: {
    paddingHorizontal: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  textArea: {
    minHeight: 120,
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 16,
    textAlignVertical: 'top',
    fontSize: 15,
    lineHeight: 22,
  },
  photoContainer: {
    alignItems: 'center',
  },
  photoButton: {
    width: '100%',
    height: 180,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoButtonIcon: {
    fontSize: 48,
    fontWeight: '300',
    marginBottom: 8,
  },
  photoButtonText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  photoButtonSubtext: {
    fontSize: 14,
  },
  photoPreview: {
    width: '100%',
    height: 240,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  removePhotoBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removePhotoText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
  locationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  refreshLocationBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1.5,
  },
  locationCard: {
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  locationIcon: {
    fontSize: 28,
    marginBottom: 8,
    fontWeight: '300',
  },
  locationText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  submitButton: {
    marginTop: 8,
    borderRadius: 12,
    overflow: 'hidden',
  },
  submitGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 17,
  },
  shadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
});
