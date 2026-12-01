import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../../theme';

export default function SplashScreen() {
  const navigation = useNavigation<any>();

  useEffect(() => {
    const t = setTimeout(() => navigation.replace('Onboarding'), 2200);
    return () => clearTimeout(t);
  }, [navigation]);

  return (
    <LinearGradient
      colors={['#5A6CF0', '#3B4CCA', '#2A3796']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <StatusBar style="light" />

      {/* faint decorative circles */}
      <View style={styles.circleTop} />
      <View style={styles.circleBottom} />

      <View style={styles.center}>
        <MaterialCommunityIcons name="book-search-outline" size={64} color="#FFFFFF" />
        <Text style={styles.title}>Theseas</Text>
        <Text style={styles.tagline}>Big ideas. Shared knowledge.</Text>
        <View style={styles.bar} />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerSmall}>THESIS & CAPSTONE REPOSITORY</Text>
        <Text style={styles.footerMain}>STI College Ortigas-Cainta</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  center: { alignItems: 'center' },
  title: { fontSize: 40, fontWeight: '800', color: '#FFFFFF', marginTop: 16 },
  tagline: { fontSize: 14, color: 'rgba(255,255,255,0.9)', marginTop: 8 },
  bar: { width: 32, height: 3, borderRadius: 2, backgroundColor: colors.accent, marginTop: 20 },
  footer: { position: 'absolute', bottom: 64, alignItems: 'center' },
  footerSmall: { fontSize: 10, letterSpacing: 1, color: 'rgba(255,255,255,0.85)' },
  footerMain: { fontSize: 14, fontWeight: '600', color: '#FFFFFF', marginTop: 6 },
  circleTop: {
    position: 'absolute', top: -120, right: -160, width: 380, height: 380,
    borderRadius: 190, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
  },
  circleBottom: {
    position: 'absolute', bottom: -80, left: -160, width: 380, height: 380,
    borderRadius: 190, borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)',
  },
});