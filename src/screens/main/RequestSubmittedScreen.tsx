import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import ScreenHeader from '../../components/ScreenHeader';
import Button from '../../components/Button';
import { formatDate } from '../../context/AccessContext';
import { projects } from '../../data/projects';
import { colors, radius } from '../../theme';

export default function RequestSubmittedScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { request, projectId } = route.params;
  const project = projects.find((p) => p.id === projectId);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScreenHeader title="Request submitted" onBack={() => navigation.goBack()} />

      <View style={styles.content}>
        <View style={styles.center}>
          <View style={styles.tile}>
            <Ionicons name="checkmark" size={38} color={colors.primary} />
          </View>
          <Text style={styles.title}>Request Submitted</Text>
          <Text style={styles.sub}>
            Your request has been sent. We'll notify you when the administrator has reviewed it.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.projectTitle} numberOfLines={3}>{project?.title}</Text>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.label}>Request ID</Text>
            <Text style={styles.value}>{request.ref ?? request.id}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Submitted</Text>
            <Text style={styles.value}>{formatDate(request.submittedAt)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Status</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Pending</Text>
            </View>
          </View>
        </View>

        <View style={{ flex: 1 }} />

        {/* My Requests lives in Library later; for now this opens the Saved tab */}
        <Button
          title="View My Requests"
          onPress={() => navigation.navigate('Main', { screen: 'Library', params: { tab: 'requests' } })}
        />
        <Pressable style={styles.secondary} onPress={() => navigation.goBack()}>
          <Text style={styles.secondaryText}>Back to project</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, padding: 20 },
  center: { alignItems: 'center', marginTop: 24, marginBottom: 24 },
  tile: {
    width: 76, height: 76, borderRadius: 22, backgroundColor: '#E8EBFB',
    alignItems: 'center', justifyContent: 'center',
  },
  title: { fontSize: 24, fontWeight: '800', color: colors.text, marginTop: 20 },
  sub: { fontSize: 13, color: colors.muted, textAlign: 'center', lineHeight: 19, marginTop: 8, paddingHorizontal: 12 },
  card: {
    backgroundColor: '#fff', borderRadius: 18, padding: 16,
    shadowColor: '#1E2235', shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  projectTitle: { fontSize: 14, fontWeight: '700', color: colors.text, lineHeight: 20 },
  divider: { height: 1, backgroundColor: '#F0F1F7', marginVertical: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 },
  label: { fontSize: 12, color: colors.muted },
  value: { fontSize: 12, fontWeight: '700', color: colors.text },
  badge: { backgroundColor: '#FFF1D6', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999 },
  badgeText: { fontSize: 11, fontWeight: '700', color: '#B7791F' },
  secondary: {
    height: 56, borderRadius: radius.input, backgroundColor: '#E8EBFB',
    alignItems: 'center', justifyContent: 'center', marginTop: 12,
  },
  secondaryText: { fontSize: 16, fontWeight: '600', color: colors.primary },
}); 