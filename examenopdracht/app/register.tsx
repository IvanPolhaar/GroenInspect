import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/components/auth/auth-context';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function RegisterScreen() {
  const scheme = useColorScheme() ?? 'light';
  const tint = Colors[scheme].tint;
  const { user, loading, register } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace('/(tabs)');
    }
  }, [user, loading]);

  const onSubmit = useCallback(async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert('Registreren', 'Vul gebruikersnaam en wachtwoord in.');
      return;
    }
    if (password !== confirm) {
      Alert.alert('Registreren', 'Wachtwoorden komen niet overeen.');
      return;
    }
    setBusy(true);
    try {
      await register(username, password);
      router.replace('/(tabs)');
    } catch (e: any) {
      Alert.alert('Registreren mislukt', e?.message ?? 'Probeer het opnieuw.');
    } finally {
      setBusy(false);
    }
  }, [username, password, confirm, register]);

  if (loading) return null;

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView behavior={Platform.select({ ios: 'padding', android: undefined })} style={styles.container}>
        <View style={styles.card}>
          <Text style={[styles.title, { color: Colors[scheme].text }]}>Registreren</Text>
          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="Gebruikersnaam"
            placeholderTextColor={Colors[scheme].icon}
            value={username}
            onChangeText={setUsername}
            style={[styles.input, { borderColor: Colors[scheme].icon, color: Colors[scheme].text }]}
          />
          <TextInput
            placeholder="Wachtwoord"
            placeholderTextColor={Colors[scheme].icon}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            style={[styles.input, { borderColor: Colors[scheme].icon, color: Colors[scheme].text }]}
          />
          <TextInput
            placeholder="Herhaal wachtwoord"
            placeholderTextColor={Colors[scheme].icon}
            value={confirm}
            onChangeText={setConfirm}
            secureTextEntry
            style={[styles.input, { borderColor: Colors[scheme].icon, color: Colors[scheme].text }]}
          />
          <Pressable onPress={onSubmit} disabled={busy} style={({ pressed }) => [styles.btn, { backgroundColor: busy ? '#aaa' : tint, opacity: pressed ? 0.9 : 1 }]}>
            <Text style={styles.btnText}>{busy ? 'Bezig...' : 'Registreer'}</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  card: { width: '100%', maxWidth: 420, gap: 12 },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 4 },
  input: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10 },
  btn: { marginTop: 8, paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#000', fontWeight: '700', fontSize: 16 },
});
