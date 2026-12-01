import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { colors, radius } from '../../theme';

export default function ProfileScreen() {
  const navigation = useNavigation<any>();
  const { user, logout } = useAuth();
  const initial = (user?.name?.[0] || 'T').toUpperCase();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={{ padding: 20 }}>
        <Text style={styles.heading}>Profile</Text>

        <View style={styles.userCard}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{initial}</Text></View>
          <View style={{ marginLeft: 14, flex: 1 }}>
            <Text style={styles.name}>{user?.name || 'Theseas user'}</Text>
            <Text style={styles.meta}>
              {user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : ''}
              {user?.schoolId ? ` · ID ${user.schoolId}` : ''}
            </Text>
          </View>
        </View>

        <View style={styles.menu}>
          <Pressable style={styles.row} onPress={logout}>
            <Ionicons name="log-out-outline" size={20} color={colors.danger} />
            <Text style={[styles.rowText, { color: colors.danger }]}>Log out</Text>
          </Pressable>
        </View>

        
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  heading: { fontSize: 28, fontWeight: '800', color: colors.text },
  userCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: radius.card,
    padding: 16, marginTop: 16,
  },
  avatar: {
    width: 52, height: 52, borderRadius: 26, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 20, fontWeight: '700' },
  name: { fontSize: 16, fontWeight: '800', color: colors.text },
  meta: { fontSize: 12, color: colors.muted, marginTop: 3 },
  menu: { backgroundColor: '#fff', borderRadius: radius.card, marginTop: 16, paddingHorizontal: 16 },
  row: { flexDirection: 'row', alignItems: 'center', height: 54 },
  rowText: { flex: 1, marginLeft: 12, fontSize: 14, fontWeight: '600', color: colors.text },
  divider: { height: 1, backgroundColor: '#F0F1F7' },
}); 