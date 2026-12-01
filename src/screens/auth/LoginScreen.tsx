import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { colors, spacing, font, radius } from '../../theme';
import { supabase } from '../../lib/supabase';

export default function LoginScreen() {
  const navigation = useNavigation<any>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!email.includes('@') || password.length < 6) {
      setError('Enter a valid email and a password of at least 6 characters.');
      return;
    }
    setError('');
    setLoading(true);
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    if (err) setError(err.message);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.topRow}>
          <Pressable style={styles.back} onPress={() => navigation.goBack()} hitSlop={8}>
            <Ionicons name="chevron-back" size={20} color={colors.text} />
          </Pressable>
          <View style={styles.mark}>
            <MaterialCommunityIcons name="book-open-page-variant-outline" size={16} color="#fff" />
          </View>
        </View>

        <Text style={styles.tag}>WELCOME BACK</Text>
        <Text style={styles.title}>Continue your discovery.</Text>
        <Text style={styles.subtitle}>Log in with your STI account.</Text>

        <View style={styles.card}>
          <Input
            label="STI email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="you@sti.edu"
          />
          <Input
            label="Password"
            value={password}
            onChangeText={setPassword}
            secure
            placeholder="Enter your password"
            error={error}
          />

          <View style={styles.row}>
            <Pressable style={styles.remember} onPress={() => setRemember(!remember)}>
              <Ionicons
                name={remember ? 'checkbox' : 'square-outline'}
                size={20}
                color={remember ? colors.primary : colors.muted}
              />
              <Text style={styles.rememberText}>Remember me</Text>
            </Pressable>
            <Pressable onPress={() => {}}>
              <Text style={styles.link}>Forgot password?</Text>
            </Pressable>
          </View>

          <Button title="Log In" onPress={onSubmit} loading={loading} />
        </View>

        <View style={styles.signup}>
          <Text style={styles.signupText}>New to Theseas? </Text>
          <Pressable onPress={() => navigation.navigate('SignUp')}>
            <Text style={styles.link}>Sign up</Text>
          </Pressable>
        </View>

        <View style={styles.secure}>
          <Ionicons name="lock-closed-outline" size={14} color={colors.primary} />
          <Text style={styles.secureText}>Your research community, securely connected.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  back: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: colors.card,
    borderWidth: 1, borderColor: '#E3E6F0', alignItems: 'center', justifyContent: 'center',
  },
  mark: {
    width: 28, height: 28, borderRadius: 8, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  tag: { fontSize: 11, fontWeight: '700', letterSpacing: 1, color: colors.primary, marginTop: spacing.xl },
  title: { fontSize: font.h1, fontWeight: '800', color: colors.text, marginTop: spacing.sm },
  subtitle: { color: colors.muted, marginTop: spacing.xs, marginBottom: spacing.lg },
  card: {
    backgroundColor: colors.card, borderRadius: radius.card, padding: spacing.md,
    shadowColor: '#1E2235', shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  remember: { flexDirection: 'row', alignItems: 'center' },
  rememberText: { marginLeft: 6, fontSize: 13, color: colors.text },
  link: { color: colors.primary, fontWeight: '600', fontSize: 13 },
  signup: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.lg },
  signupText: { color: colors.muted, fontSize: 13 },
  secure: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: spacing.xl },
  secureText: { color: colors.muted, fontSize: 11, marginLeft: 6 },
});