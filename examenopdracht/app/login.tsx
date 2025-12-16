import { LinearGradient } from 'expo-linear-gradient';
import { Link, router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/components/auth/auth-context';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function LoginScreen() {
  const scheme = useColorScheme() ?? 'light';
  const colors = Colors[scheme];
  const { user, loading, signIn } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace('/(tabs)');
    }
  }, [user, loading]);

  const onSubmit = useCallback(async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert('Inloggen', 'Vul gebruikersnaam en wachtwoord in.');
      return;
    }
    setBusy(true);
    try {
      await signIn(username, password);
      router.replace('/(tabs)');
    } catch (e: any) {
      Alert.alert('Inloggen mislukt', e?.message ?? 'Probeer het opnieuw.');
    } finally {
      setBusy(false);
    }
  }, [username, password, signIn]);

  if (loading) return null;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView behavior={Platform.select({ ios: 'padding', android: undefined })} style={styles.content}>
        {/* Header with gradient background */}
        <View style={styles.headerSection}>
          <View style={styles.logoContainer}>
            <Image 
              source={require('@/assets/images/logo.png')} 
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>Welkom terug!</Text>
          <Text style={[styles.subtitle, { color: colors.icon }]}>
            Log in om meldingen te beheren
          </Text>
        </View>

        {/* Login Card */}
        <View style={[styles.card, { backgroundColor: colors.card }, styles.shadow]}>
          <View style={styles.inputContainer}>
            <Text style={[styles.label, { color: colors.text }]}>Gebruikersnaam</Text>
            <TextInput
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="Voer je gebruikersnaam in"
              placeholderTextColor={colors.icon}
              value={username}
              onChangeText={setUsername}
              style={[styles.input, { 
                borderColor: colors.border, 
                color: colors.text,
                backgroundColor: colors.background 
              }]}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={[styles.label, { color: colors.text }]}>Wachtwoord</Text>
            <TextInput
              placeholder="Voer je wachtwoord in"
              placeholderTextColor={colors.icon}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              style={[styles.input, { 
                borderColor: colors.border, 
                color: colors.text,
                backgroundColor: colors.background 
              }]}
            />
          </View>

          <Pressable 
            onPress={onSubmit} 
            disabled={busy} 
            style={({ pressed }) => [
              styles.btn,
              { opacity: pressed ? 0.9 : 1 }
            ]}
          >
            <LinearGradient
              colors={busy ? ['#9ca3af', '#9ca3af'] : [colors.gradient1, colors.gradient2]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.btnGradient}
            >
              <Text style={styles.btnText}>{busy ? 'Bezig...' : 'Inloggen'}</Text>
            </LinearGradient>
          </Pressable>

          <View style={styles.registerRow}>
            <Text style={{ color: colors.icon }}>Nog geen account?</Text>
            <Link href="/register" asChild>
              <Pressable>
                <Text style={{ color: colors.tint, fontWeight: '600' }}>Registreer nu</Text>
              </Pressable>
            </Link>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 40,
    marginTop: -80,
  },
  logoContainer: {
    width: 120,
    height: 120,
    marginBottom: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 300,
    height: 300,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  iconEmoji: {
    fontSize: 48,
    fontWeight: '700',
    color: '#ffffff',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
  },
  card: {
    borderRadius: 24,
    padding: 24,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
  },
  btn: {
    marginTop: 8,
    borderRadius: 12,
    overflow: 'hidden',
  },
  btnGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  btnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 17,
  },
  registerRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 20,
    justifyContent: 'center',
  },
  shadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
});
