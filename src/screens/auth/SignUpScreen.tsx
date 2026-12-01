import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { supabase } from '../../lib/supabase';
import { colors, spacing, font, radius } from '../../theme';

type Role = 'student' | 'faculty';
// Placeholder lists: replace with your school's real programs and departments
const PROGRAMS = ['BSIT', 'BSCS', 'BSBA', 'BSCpE', 'BSHM', 'BSTM'];
const YEARS = ['1st', '2nd', '3rd', '4th'];
const DEPARTMENTS = ['IT', 'Business', 'Engineering', 'Hospitality', 'General Education'];

function strength(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s; // 0 to 4
}

function Options({ label, options, value, onChange }: {
  label: string; options: string[]; value: string; onChange: (v: string) => void;
}) {
  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.chips}>
        {options.map((o) => (
          <Pressable
            key={o}
            onPress={() => onChange(o)}
            style={[styles.chip, value === o && styles.chipOn]}
          >
            <Text style={[styles.chipText, value === o && { color: '#fff' }]}>{o}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export default function SignUpScreen() {
  const navigation = useNavigation<any>();
  const [step, setStep] = useState(1);
  const [role, setRole] = useState<Role>('student');
  const [fullName, setFullName] = useState('');
  const [schoolId, setSchoolId] = useState('');
  const [email, setEmail] = useState('');
  const [program, setProgram] = useState('');
  const [yearLevel, setYearLevel] = useState('');
  const [department, setDepartment] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const score = strength(password);
  const strengthLabel = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'][score];
  const strengthColor = [colors.danger, colors.danger, colors.pending, colors.success, colors.success][score];

  const back = () => (step > 1 ? setStep(step - 1) : navigation.goBack());

  const next = () => {
    setError('');
    if (step === 1) {
      if (!fullName.trim() || !schoolId.trim()) return setError('Please fill in your name and ID.');
    }
    if (step === 2) {
      if (!email.includes('@')) return setError('Enter a valid STI email.');
      if (role === 'student' && (!program || !yearLevel)) return setError('Choose your program and year level.');
      if (role === 'faculty' && !department) return setError('Choose your department.');
    }
    setStep(step + 1);
  };

  const submit = async () => {
    setError('');
    if (password.length < 8) return setError('Password must be at least 8 characters.');
    if (password !== confirm) return setError('Passwords do not match.');
    if (!agree) return setError('Please accept the Terms and Data Privacy Policy.');

    setLoading(true);
    const { data, error: err } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        
        data: {
          full_name: fullName.trim(),
          role,
          school_id: schoolId.trim(),
          program: role === 'student' ? program : null,
          year_level: role === 'student' ? yearLevel : null,
          department: role === 'faculty' ? department : null,
        },
      },
    });
    setLoading(false);

    if (err) return setError(err.message);
    if (!data.session) {
      navigation.navigate('VerifyEmail', { email: email.trim() });
    }
    // If a session exists, AuthContext logs the user in automatically
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.topRow}>
          <Pressable style={styles.back} onPress={back} hitSlop={8}>
            <Ionicons name="chevron-back" size={20} color={colors.text} />
          </Pressable>
          <Text style={styles.stepText}>Step {step} of 3</Text>
        </View>

        <View style={styles.progress}>
          {[1, 2, 3].map((n) => (
            <View key={n} style={[styles.seg, n <= step && styles.segOn]} />
          ))}
        </View>

        <Text style={styles.tag}>CREATE ACCOUNT</Text>
        <Text style={styles.title}>
          {step === 1 ? "Let's get to know you." : step === 2 ? 'Your school details.' : 'Secure your account.'}
        </Text>

        <View style={styles.card}>
          {step === 1 && (
            <>
              <Options label="I am a" options={['student', 'faculty']} value={role}
                onChange={(v) => setRole(v as Role)} />
              <Input label="Full name" value={fullName} onChangeText={setFullName} placeholder="Juan Dela Cruz" />
              <Input label={role === 'student' ? 'Student ID' : 'Employee ID'} value={schoolId}
                onChangeText={setSchoolId} autoCapitalize="none" placeholder="e.g. 2024-00000" />
            </>
          )}

          {step === 2 && (
            <>
              <Input label="STI email" value={email} onChangeText={setEmail}
                autoCapitalize="none" keyboardType="email-address" placeholder="you@sti.edu" />
              {role === 'student' ? (
                <>
                  <Options label="Program" options={PROGRAMS} value={program} onChange={setProgram} />
                  <Options label="Year level" options={YEARS} value={yearLevel} onChange={setYearLevel} />
                </>
              ) : (
                <Options label="Department" options={DEPARTMENTS} value={department} onChange={setDepartment} />
              )}
            </>
          )}

          {step === 3 && (
            <>
              <Input label="Password" value={password} onChangeText={setPassword}
                secure placeholder="At least 8 characters" />
              {password.length > 0 && (
                <View style={{ marginTop: -8, marginBottom: spacing.md }}>
                  <View style={styles.meter}>
                    {[1, 2, 3, 4].map((n) => (
                      <View key={n} style={[styles.meterSeg, n <= score && { backgroundColor: strengthColor }]} />
                    ))}
                  </View>
                  <Text style={{ fontSize: 12, color: strengthColor, marginTop: 4 }}>{strengthLabel}</Text>
                </View>
              )}
              <Input label="Confirm password" value={confirm} onChangeText={setConfirm}
                secure placeholder="Re-enter your password" />
              <Pressable style={styles.agree} onPress={() => setAgree(!agree)}>
                <Ionicons name={agree ? 'checkbox' : 'square-outline'} size={20}
                  color={agree ? colors.primary : colors.muted} />
                <Text style={styles.agreeText}>
                  I agree to the <Text style={styles.link}>Terms</Text> and{' '}
                  <Text style={styles.link}>Data Privacy Policy</Text>.
                </Text>
              </Pressable>
            </>
          )}

          {!!error && <Text style={styles.error}>{error}</Text>}

          <View style={{ height: spacing.sm }} />
          {step < 3
            ? <Button title="Continue" onPress={next} />
            : <Button title="Create Account" onPress={submit} loading={loading} />}
        </View>

        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <Pressable onPress={() => navigation.navigate('Login')}>
            <Text style={styles.link}>Log in</Text>
          </Pressable>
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
  stepText: { color: colors.muted, fontSize: 13 },
  progress: { flexDirection: 'row', marginTop: spacing.md },
  seg: { flex: 1, height: 4, borderRadius: 2, backgroundColor: '#D5D9EE', marginHorizontal: 2 },
  segOn: { backgroundColor: colors.primary },
  tag: { fontSize: 11, fontWeight: '700', letterSpacing: 1, color: colors.primary, marginTop: spacing.lg },
  title: { fontSize: font.h1, fontWeight: '800', color: colors.text, marginTop: spacing.sm, marginBottom: spacing.lg },
  card: {
    backgroundColor: colors.card, borderRadius: radius.card, padding: spacing.md,
    shadowColor: '#1E2235', shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap' },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1.5,
    borderColor: '#E3E6F0', backgroundColor: colors.card, marginRight: 8, marginBottom: 8,
  },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, color: colors.text, fontWeight: '600', textTransform: 'capitalize' },
  meter: { flexDirection: 'row' },
  meterSeg: { flex: 1, height: 4, borderRadius: 2, backgroundColor: '#E3E6F0', marginRight: 4 },
  agree: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: spacing.md },
  agreeText: { flex: 1, marginLeft: 8, fontSize: 13, color: colors.text, lineHeight: 19 },
  link: { color: colors.primary, fontWeight: '600', fontSize: 13 },
  error: { color: colors.danger, fontSize: 13, marginBottom: spacing.sm },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.lg },
  footerText: { color: colors.muted, fontSize: 13 },
});