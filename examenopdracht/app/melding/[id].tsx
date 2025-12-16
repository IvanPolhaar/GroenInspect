import * as MailComposer from 'expo-mail-composer';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/components/auth/auth-context';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Melding, deleteMelding, getMeldingById } from '@/lib/meldingen';

export default function MeldingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scheme = useColorScheme() ?? 'light';
  const tint = Colors[scheme].tint;
  const { user } = useAuth();
  const [melding, setMelding] = useState<Melding | undefined>();

  const load = useCallback(async () => {
    if (!id || !user) return;
    const m = await getMeldingById(user.id, String(id));
    setMelding(m);
  }, [id, user]);

  useEffect(() => { load(); }, [load]);

  const onEmail = useCallback(async () => {
    if (!melding) return;
    const available = await MailComposer.isAvailableAsync();
    if (!available) {
      Alert.alert('E-mail', 'E-mailfunctie is niet beschikbaar op dit apparaat.');
      return;
    }
    const subject = `[Melding] ${melding.type} - ${capitalize(melding.category)}`;
    const body = buildEmailBody(melding);
    try {
      const res = await MailComposer.composeAsync({
        subject,
        body,
        recipients: [],
        attachments: melding.photoUri ? [melding.photoUri] : undefined,
        isHtml: false,
      });
      Alert.alert('E-mail', res.status === 'sent' ? 'Verzenden gestart (check Uitbox/Verzonden)' : 'Geannuleerd');
    } catch (e) {
      Alert.alert('E-mail', 'Kon e-mail niet opstellen.');
    }
  }, [melding]);

  const onDelete = useCallback(() => {
    if (!melding) return;
    Alert.alert('Verwijderen', 'Weet je zeker dat je deze melding wilt verwijderen?', [
      { text: 'Annuleer', style: 'cancel' },
      { text: 'Verwijder', style: 'destructive', onPress: async () => { if (!user) return; await deleteMelding(user.id, melding.id); router.back(); } },
    ]);
  }, [melding, user]);

  // Removed chooser flow; using Expo Mail Composer.

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top','left','right']}>
      <Stack.Screen options={{ title: 'Details melding', headerBackTitle: 'Terug' }} />
      {!melding ? (
        <View style={styles.center}><Text style={{ color: Colors[scheme].icon }}>Melding niet gevonden.</Text></View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
          <Text style={[styles.h1, { color: Colors[scheme].text }]}>{melding.type} • {capitalize(melding.category)}</Text>
          {melding.photoUri ? (
            <Image source={{ uri: melding.photoUri }} style={styles.photo} resizeMode="cover" />
          ) : null}
          <View style={{ gap: 6 }}>
            <Text style={[styles.label, { color: Colors[scheme].text }]}>Type</Text>
            <Text style={{ color: Colors[scheme].icon }}>{melding.type}</Text>
          </View>
          <View style={{ gap: 6 }}>
            <Text style={[styles.label, { color: Colors[scheme].text }]}>Categorie</Text>
            <Text style={{ color: Colors[scheme].icon }}>{capitalize(melding.category)}</Text>
          </View>
          <View style={{ gap: 6 }}>
            <Text style={[styles.label, { color: Colors[scheme].text }]}>Omschrijving</Text>
            <Text style={{ color: Colors[scheme].icon }}>{melding.description}</Text>
          </View>
          <View style={{ gap: 6 }}>
            <Text style={[styles.label, { color: Colors[scheme].text }]}>Aangemaakt</Text>
            <Text style={{ color: Colors[scheme].icon }}>{formatDate(melding.createdAt)}</Text>
          </View>
          {melding.location ? (
            <View style={{ gap: 6 }}>
              <Text style={[styles.label, { color: Colors[scheme].text }]}>Locatie</Text>
              <Text style={{ color: Colors[scheme].icon }}>{melding.address || `${melding.location.latitude.toFixed(4)}, ${melding.location.longitude.toFixed(4)}`}</Text>
              <Pressable onPress={() => openMaps(melding.location!.latitude, melding.location!.longitude)}>
                <Text style={{ color: tint, fontWeight: '600' }}>Open in Maps</Text>
              </Pressable>
            </View>
          ) : null}

          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
            <Pressable onPress={onEmail} style={({ pressed }) => [styles.btn, { borderColor: tint, opacity: pressed ? 0.85 : 1 }]}>
              <Text style={{ color: tint, fontWeight: '700' }}>E-mail</Text>
            </Pressable>
            <Pressable onPress={onDelete} style={({ pressed }) => [styles.btn, { borderColor: '#d9534f', opacity: pressed ? 0.85 : 1 }]}>
              <Text style={{ color: '#d9534f', fontWeight: '700' }}>Verwijder</Text>
            </Pressable>
          </View>

          <View style={{ height: 32 }} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function buildEmailBody(m: Melding): string {
  const lines: string[] = [];
  lines.push(`Type: ${m.type}`);
  lines.push(`Categorie: ${capitalize(m.category)}`);
  lines.push(`Aangemaakt: ${formatDate(m.createdAt)}`);
  if (m.location) {
    const { latitude, longitude } = m.location;
    const maps = `https://maps.google.com/?q=${latitude},${longitude}`;
    lines.push(`Locatie: ${latitude}, ${longitude}`);
    lines.push(`Kaart: ${maps}`);
  }
  lines.push('');
  lines.push('Omschrijving:');
  lines.push(m.description);
  return lines.join('\n');
}

function formatDate(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleString();
  } catch {
    return iso;
  }
}

function capitalize(s: string) { return s.charAt(0).toUpperCase() + s.slice(1); }

function openMaps(lat: number, lng: number) {
  const url = `https://maps.google.com/?q=${lat},${lng}`;
  Linking.openURL(url);
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  h1: { fontSize: 20, fontWeight: '700' },
  label: { fontSize: 14, fontWeight: '600' },
  photo: { width: '100%', height: 220, borderRadius: 12, backgroundColor: '#ddd' },
  btn: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 16, borderWidth: 1 },
});
