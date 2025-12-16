import { useAuth } from '@/components/auth/auth-context';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';
import Entypo from '@expo/vector-icons/Entypo';

export default function HomeScreen() {
  const { user, signOut } = useAuth();
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header with gradient */}
        <LinearGradient
          colors={[colors.gradient1, colors.gradient2]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.greeting}>Welkom terug</Text>
              <Text style={styles.userName}>{user?.name || 'Gebruiker'}</Text>
            </View>
            <Pressable 
              onPress={signOut} 
              style={({ pressed }) => [
                styles.logoutBtn, 
                { opacity: pressed ? 0.8 : 1 }
              ]}
            >
              <Text style={styles.logoutText}>Uitloggen</Text>
            </Pressable>
          </View>
        </LinearGradient>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Snelle acties</Text>
          
          <View style={styles.quickActionsGrid}>
            <Link href="/(tabs)/report" asChild style={{ flex: 1 }}>
              <Pressable style={({ pressed }) => [
                styles.quickActionButton,
                { opacity: pressed ? 0.9 : 1 }
              ]}>
                <View style={[styles.quickActionSecondary, { backgroundColor: colors.tint, borderColor: colors.tint }]}>
                  <Text style={[styles.quickActionSecondaryText, { color: '#ffffff' }]}>Nieuwe melding</Text>
                </View>
              </Pressable>
            </Link>

            <Link href="/(tabs)/meldingen" asChild style={{ flex: 1 }}>
              <Pressable style={({ pressed }) => [
                styles.quickActionButton,
                { opacity: pressed ? 0.9 : 1 }
              ]}>
                <View style={[styles.quickActionSecondary, { backgroundColor: colors.tint, borderColor: colors.tint }]}>
                  <Text style={[styles.quickActionSecondaryText, { color: '#ffffff' }]}>Mijn meldingen</Text>
                </View>
              </Pressable>
            </Link>
          </View>
        </View>

        {/* Info Cards */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Informatie</Text>
          
          <View style={[styles.infoCard, { backgroundColor: colors.card }, styles.shadow]}>
            <View style={[styles.infoIcon, { backgroundColor: colors.success + '20' }]}>
              <Text style={[styles.infoIconText, { color: colors.success }]}><Image  style={styles.icon} source={require('@/assets/images/Hmmm.png')} ></Image></Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.infoTitle, { color: colors.text }]}>Groenmelding App</Text>
              <Text style={[styles.infoText, { color: colors.icon }]}>
                Meld problemen met bomen, plantsoenen, straatgroen en bermen in jouw omgeving.
              </Text>
            </View>
          </View>

          <View style={[styles.infoCard, { backgroundColor: colors.card }, styles.shadow]}>
            <View style={[styles.infoIcon, { backgroundColor: colors.tint + '20' }]}>
              <Text style={[styles.infoIconText, { color: colors.tint }]}><Entypo name="location" size={24} color={colors.tint} /></Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.infoTitle, { color: colors.text }]}>Locatiegebaseerd</Text>
              <Text style={[styles.infoText, { color: colors.icon }]}>
                Je locatie wordt automatisch toegevoegd aan elke melding voor nauwkeurige rapportage.
              </Text>
            </View>
          </View>

          <View style={[styles.infoCard, { backgroundColor: colors.card }, styles.shadow]}>
            <View style={[styles.infoIcon, { backgroundColor: colors.warning + '20' }]}>
              <Text style={[styles.infoIconText, { color: colors.warning }]}><Feather name="wifi-off" size={24} color={colors.warning} /></Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.infoTitle, { color: colors.text }]}>Offline beschikbaar</Text>
              <Text style={[styles.infoText, { color: colors.icon }]}>
                Meldingen worden lokaal opgeslagen en zijn altijd beschikbaar, ook zonder internet.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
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
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 16,
    color: '#ffffff',
    opacity: 0.9,
    marginBottom: 4,
  },
  userName: {
    fontSize: 28,
    fontWeight: '700',
    color: '#ffffff',
  },
  logoutBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  logoutText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 14,
  },
  section: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  quickActionButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  quickActionGradient: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
  },
  quickActionSecondary: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1.5,
  },
  quickActionSecondaryText: {
    fontSize: 15,
    fontWeight: '600',
  },
  quickActionCard: {
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    gap: 12,
  },
  quickActionIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionIconText: {
    fontSize: 32,
    fontWeight: '300',
    color: '#ffffff',
  },
  quickActionTitle: {
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  iconText: {
    fontSize: 32,
    fontWeight: '300',
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 4,
  },
  actionSubtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  infoCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    gap: 16,
  },
  infoIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  infoIconText: {
    fontSize: 24,
    fontWeight: '300',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 20,
  },
  shadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },

  icon: {
    width: 32,
    height: 32,
  }
});
