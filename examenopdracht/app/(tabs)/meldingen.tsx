import * as MailComposer from 'expo-mail-composer';
import { Link, useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Alert, FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/components/auth/auth-context';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Melding, deleteMelding, listMeldingen } from '@/lib/meldingen';

export default function MeldingenScreen() {
  const scheme = useColorScheme() ?? 'light';
  const tint = Colors[scheme].tint;
  const { user } = useAuth();
  const [items, setItems] = useState<Melding[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      if (!user) { setItems([]); return; }
      const data = await listMeldingen(user.id);
      setItems(data);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const onDelete = useCallback((id: string) => {
    Alert.alert('Verwijderen', 'Weet je zeker dat je deze melding wilt verwijderen?', [
      { text: 'Annuleer', style: 'cancel' },
      {
        text: 'Verwijder', style: 'destructive',
        onPress: async () => {
          if (!user) return;
          await deleteMelding(user.id, id);
          await load();
        }
      }
    ]);
  }, [load, user]);

  const onEmail = useCallback(async (melding: Melding) => {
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
  }, []);

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top','left','right']}>
      <View style={styles.header}> 
        <Text style={[styles.h1, { color: Colors[scheme].text }]}>Opgeslagen meldingen</Text>
        <Pressable onPress={load} style={({ pressed }) => [styles.reload, { opacity: pressed ? 0.8 : 1, borderColor: tint }]}>
          <Text style={{ color: tint, fontWeight: '600' }}>{loading ? 'Verversen...' : 'Verversen'}</Text>
        </Pressable>
      </View>
      <FlatList
        data={items}
        keyExtractor={(it) => it.id}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        ListEmptyComponent={() => (
          <View style={styles.empty}><Text style={{ color: Colors[scheme].icon }}>Geen meldingen opgeslagen.</Text></View>
        )}
        contentContainerStyle={{ padding: 12 }}
        renderItem={({ item }) => (
          <View style={[styles.card, { borderColor: Colors[scheme].icon }]}> 
            <View style={styles.row}>
              {item.photoUri ? <Image source={{ uri: item.photoUri }} style={styles.thumb} /> : <View style={[styles.thumb, styles.thumbPlaceholder]} />}
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={[styles.title, { color: Colors[scheme].text }]}>{item.type} • {capitalize(item.category)}</Text>
                <Text numberOfLines={2} style={{ color: Colors[scheme].icon }}>{item.description}</Text>
                <Text style={{ color: Colors[scheme].icon, fontSize: 12 }}>{formatDate(item.createdAt)}{item.location ? ` • ${item.location.latitude.toFixed(5)}, ${item.location.longitude.toFixed(5)}` : ''}</Text>
              </View>
            </View>
            <View style={styles.actions}>
              <Link href={{ pathname: '/melding/[id]', params: { id: item.id } }} asChild>
                <Pressable style={({ pressed }) => [styles.actionBtn, { borderColor: tint, opacity: pressed ? 0.85 : 1 }]}>
                  <Text style={{ color: tint, fontWeight: '600' }}>Details</Text>
                </Pressable>
              </Link>
              <Pressable onPress={() => onEmail(item)} style={({ pressed }) => [styles.actionBtn, { borderColor: tint, opacity: pressed ? 0.85 : 1 }]}>
                <Text style={{ color: tint, fontWeight: '600' }}>E-mail</Text>
              </Pressable>
              <Pressable onPress={() => onDelete(item.id)} style={({ pressed }) => [styles.actionBtn, { borderColor: '#d9534f', opacity: pressed ? 0.85 : 1 }]}>
                <Text style={{ color: '#d9534f', fontWeight: '600' }}>Verwijder</Text>
              </Pressable>
            </View>
          </View>
        )}
      />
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

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  h1: {
    fontSize: 20,
    fontWeight: '700',
  },
  reload: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
  },
  sep: { height: 12 },
  empty: { padding: 24, alignItems: 'center' },
  card: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    backgroundColor: 'transparent',
    gap: 8,
  },
  row: { flexDirection: 'row', gap: 12 },
  thumb: { width: 64, height: 64, borderRadius: 8, backgroundColor: '#ddd' },
  thumbPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 16, fontWeight: '700' },
  actions: { flexDirection: 'row', gap: 8 },
  actionBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, borderWidth: 1 },
});
