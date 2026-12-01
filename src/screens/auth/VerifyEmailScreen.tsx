import React, { ComponentRef, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import AuthHeader from '../../components/AuthHeader';
import Button from '../../components/Button';
import { colors, spacing } from '../../theme';
import { supabase } from '../../lib/supabase';

export default function VerifyEmailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const email: string = route.params?.email ?? '';

  const [code, setCode] = useState('');
  const [seconds, setSeconds] = useState(30);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
const inputRef = useRef<ComponentRef<typeof TextInput>>(null);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const verify = async () => {
  setError('');
  setLoading(true);

  // Check if there is already an active session (e.g., when Confirm email is OFF)
  const { data: sessionData } = await supabase.auth.getSession();
  if (sessionData.session) {
    setLoading(false);
    // AuthContext will automatically render MainTabs -> HomeScreen
    return;
  }

  if (code.length < 6) {
    setLoading(false);
    return setError('Enter the 6-digit code.');
  }

  const { error: err } = await supabase.auth.verifyOtp({
    email,
    token: code,
    type: 'signup',
  });

  setLoading(false);
  if (err) setError(err.message);
};

  const resend = async () => {
    if (seconds > 0) return;
    const { error: err } = await supabase.auth.resend({ type: 'signup', email });
    if (err) return setError(err.message);
    setError('');
    setSeconds(30);
  };

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');

  return (
    <SafeAreaView style={styles.container}>
      <View style={{ padding: spacing.lg, flex: 1 }}>
        <AuthHeader onBack={() => navigation.goBack()} />

        <View style={styles.center}>
          <View style={styles.tile}>
            <Ionicons name="mail-outline" size={34} color={colors.primary} />
            <View style={styles.dot} />
          </View>
          <Text style={styles.title}>Check your inbox.</Text>
          <Text style={styles.sub}>Enter the 6-digit verification code sent to</Text>
          <Text style={styles.email}>{email}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Verification code</Text>
          <Pressable style={styles.boxes} onPress={() => inputRef.current?.focus()}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <View key={i} style={[styles.box, i === code.length && styles.boxActive]}>
                <Text style={styles.boxText}>{code[i] ?? '–'}</Text>
              </View>
            ))}
            <TextInput
              ref={inputRef}
              value={code}
              onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 6))}
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              maxLength={6}
              autoFocus
              style={styles.hidden}
            />
          </Pressable>
          <Text style={styles.resend}>
            {seconds > 0 ? (
              `Resend code in ${mm}:${ss}`
            ) : (
              <Text style={styles.link} onPress={resend}>Resend code</Text>
            )}
          </Text>
          {!!error && <Text style={styles.error}>{error}</Text>}
        </View>

        <View style={{ height: spacing.lg }} />
        <Button title="Verify Email" onPress={verify} loading={loading} />

        <Pressable onPress={() => navigation.goBack()} style={{ marginTop: spacing.lg }}>
          <Text style={styles.change}>
            Wrong email address? <Text style={styles.link}>Change email</Text>
          </Text>
        </Pressable>

        <View style={{ flex: 1 }} />
        <Text style={styles.spam}>Can't find it? Check your spam or junk folder.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { alignItems: 'center', marginTop: spacing.xl, marginBottom: spacing.lg },
  tile: {
    width: 76, height: 76, borderRadius: 22, backgroundColor: '#E8EBFB',
    alignItems: 'center', justifyContent: 'center',
  },
  dot: {
    position: 'absolute', top: -2, right: -2, width: 10, height: 10, borderRadius: 5,
    backgroundColor: colors.accent,
  },
  title: { fontSize: 26, fontWeight: '800', color: colors.text, marginTop: spacing.lg },
  sub: { fontSize: 12, color: colors.muted, marginTop: 8 },
  email: { fontSize: 13, fontWeight: '700', color: colors.primary, marginTop: 2 },
  card: {
    backgroundColor: '#fff', borderRadius: 20, padding: spacing.md,
    shadowColor: '#1E2235', shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  label: { fontSize: 13, fontWeight: '700', color: colors.text, marginBottom: spacing.md },
  boxes: { flexDirection: 'row', justifyContent: 'space-between' },
  box: {
    width: 44, height: 52, borderRadius: 12, backgroundColor: '#F4F5FA',
    borderWidth: 1.5, borderColor: '#EDEFF7', alignItems: 'center', justifyContent: 'center',
  },
  boxActive: { borderColor: colors.primary, backgroundColor: '#fff' },
  boxText: { fontSize: 20, fontWeight: '700', color: colors.text },
  hidden: { position: 'absolute', width: 1, height: 1, opacity: 0 },
  resend: { textAlign: 'center', fontSize: 12, color: colors.muted, marginTop: spacing.md },
  link: { color: colors.primary, fontWeight: '600' },
  error: { color: colors.danger, fontSize: 13, marginTop: spacing.md, textAlign: 'center' },
  change: { textAlign: 'center', fontSize: 12, color: colors.muted },
  spam: { textAlign: 'center', fontSize: 11, color: colors.muted, marginBottom: spacing.md },
});