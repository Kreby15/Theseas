import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Logo from '../../components/Logo';
import Button from '../../components/Button';
import { colors, spacing } from '../../theme';

export default function WelcomeScreen() {
  const navigation = useNavigation<any>();
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}><Logo /></View>

      <View style={styles.hero}>
        <Image
          source={require('../../../assets/onboarding/welcome.png')}
          style={styles.illustration}
          resizeMode="contain"
        />
        <View style={styles.pill}>
          <Text style={styles.pillText}>MADE FOR THE STI COMMUNITY</Text>
        </View>
        <Text style={styles.title}>Your next big idea{'\n'}starts here.</Text>
        <Text style={styles.body}>
          Discover research. Build on knowledge.{'\n'}Create something that matters.
        </Text>
      </View>

      <View style={styles.actions}>
        <Button title="Log In" onPress={() => navigation.navigate('Login')} />
        <View style={{ height: 12 }} />
        <Button title="Create Account" variant="secondary" onPress={() => navigation.navigate('SignUp')} />
        <Text style={styles.footer}>STI College Ortigas-Cainta</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  illustration: { width: 200, height: 200, marginBottom: 24 },
  pill: { backgroundColor: '#E8EBFB', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999, marginBottom: 16 },
  pillText: { fontSize: 9, fontWeight: '700', letterSpacing: 0.8, color: colors.primary },
  title: { fontSize: 28, fontWeight: '800', color: colors.text, textAlign: 'center', lineHeight: 34 },
  body: { fontSize: 14, color: colors.muted, textAlign: 'center', lineHeight: 21, marginTop: 12 },
  actions: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  footer: { textAlign: 'center', color: colors.muted, fontSize: 11, marginTop: spacing.md },
});