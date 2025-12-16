import { LinearGradient } from 'expo-linear-gradient';
import * as MailComposer from 'expo-mail-composer';
import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Alert, FlatList, Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/components/auth/auth-context';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Melding, deleteMelding, listMeldingen } from '@/lib/meldingen';

export default function MeldingenScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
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
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top','left','right']}>
      {/* Header */}
      <LinearGradient
        colors={[colors.gradient1, colors.gradient2]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>Mijn meldingen</Text>
            <Text style={styles.headerSubtitle}>Bekijk al je opgeslagen meldingen</Text>
          </View>
          <Pressable 
            onPress={load} 
            style={({ pressed }) => [
              styles.refreshBtn, 
              { opacity: pressed ? 0.8 : 1 }
            ]}
          >
            <Text style={styles.refreshText}>{loading ? '⟳' : '↻'}</Text>
          </Pressable>
        </View>
      </LinearGradient>

      <FlatList
        data={items}
        keyExtractor={(it) => it.id}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <View style={[styles.emptyIcon, { borderColor: colors.border }]}>
              <Text style={[styles.emptyIconText, { color: colors.icon }]}>∅</Text>
            </View>
            <Text style={[styles.emptyText, { color: colors.text }]}>Geen meldingen</Text>
            <Text style={[styles.emptySubtext, { color: colors.icon }]}>
              Je hebt nog geen meldingen opgeslagen
            </Text>
          </View>
        )}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: colors.card }, styles.shadow]}> 
            <View style={styles.cardContent}>
              {item.photoUri ? (
                <Image source={{ uri: item.photoUri }} style={styles.thumbnail} />
              ) : (
                <View style={[styles.thumbnail, styles.thumbnailPlaceholder, { backgroundColor: colors.border }]}>
                  <Text style={{ fontSize: 20, color: colors.icon, fontWeight: '600' }}>G</Text>
                </View>
              )}
              
              <View style={styles.cardDetails}>
                <View style={styles.cardHeader}>
                  <View style={[styles.typeBadge, { backgroundColor: colors.tint + '20' }]}>
                    <Text style={[styles.typeText, { color: colors.tint }]}>{item.type}</Text>
                  </View>
                  <Text style={[styles.dateText, { color: colors.icon }]}>
                    {formatDate(item.createdAt)}
                  </Text>
                </View>

                <Text style={[styles.categoryText, { color: colors.text }]}>
                  {capitalize(item.category)}
                </Text>

                <Text numberOfLines={2} style={[styles.description, { color: colors.icon }]}>
                  {item.description}
                </Text>

                {item.location && (
                  <Pressable onPress={() => openMaps(item.location!.latitude, item.location!.longitude)}>
                    <Text style={[styles.locationText, { color: colors.tint }]} numberOfLines={1}>
                      ⌖ {item.address || `${item.location.latitude.toFixed(4)}, ${item.location.longitude.toFixed(4)}`}
                    </Text>
                  </Pressable>
                )}
              </View>
            </View>

            <View style={styles.actions}>
              <View style={{ flex: 1 }}>
                <Pressable 
                  onPress={() => router.push({ pathname: '/melding/[id]', params: { id: item.id } })}
                  style={({ pressed }) => [
                    styles.actionBtn,
                    { borderColor: colors.border, opacity: pressed ? 0.85 : 1 }
                  ]}
                >
                  <Text style={[styles.actionText, { color: colors.text }]}>Details</Text>
                </Pressable>
              </View>

              <View style={{ flex: 1 }}>
                <Pressable 
                  onPress={() => onDelete(item.id)} 
                  style={({ pressed }) => [
                    styles.actionBtn,
                    { borderColor: colors.error, opacity: pressed ? 0.85 : 1 }
                  ]}
                >
                  <Text style={[styles.actionText, { color: colors.error }]}>Verwijder</Text>
                </Pressable>
              </View>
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

function openMaps(lat: number, lng: number) {
  const url = `https://maps.google.com/?q=${lat},${lng}`;
  Linking.openURL(url);
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 32,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  refreshBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  refreshText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '600',
  },
  listContent: {
    padding: 16,
  },
  separator: {
    height: 16,
  },
  emptyContainer: {
    paddingTop: 60,
    alignItems: 'center',
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyIconText: {
    fontSize: 48,
    fontWeight: '300',
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 15,
  },
  card: {
    borderRadius: 16,
    padding: 16,
  },
  cardContent: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardDetails: {
    flex: 1,
  },
  thumbnail: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  thumbnailPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  typeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  categoryText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
  },
  dateText: {
    fontSize: 12,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 6,
  },
  locationText: {
    fontSize: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    width: '100%',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  actionText: {
    fontWeight: '600',
    fontSize: 14,
  },
  deleteBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  deleteText: {
    fontSize: 20,
    fontWeight: '300',
  },
  shadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
});
