import React from 'react';
import { View, Text, ScrollView, Pressable, RefreshControl, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import ScreenHeader from '../../components/ScreenHeader';
import { AppNotification, useNotifications } from '../../context/NotificationsContext';
import { formatDate } from '../../context/AccessContext';
import { colors, radius } from '../../theme';

const ago = (iso: string) => {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return 'Just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return formatDate(iso);
};

const visual = (title: string): { icon: keyof typeof Ionicons.glyphMap; fg: string; bg: string } => {
  const t = title.toLowerCase();
  if (t.includes('approved')) return { icon: 'checkmark-circle', fg: '#1F8A4C', bg: '#E3F5EA' };
  if (t.includes('revision')) return { icon: 'create', fg: '#B7791F', bg: '#FFF1D6' };
  if (t.includes('rejected') || t.includes('declined')) return { icon: 'close-circle', fg: '#D14343', bg: '#FDE3E3' };
  return { icon: 'notifications', fg: colors.primary, bg: '#E8EBFB' };
};

export default function NotificationsScreen() {
  const navigation = useNavigation<any>();
  const { notifications, unread, loading, refresh, markRead, markAllRead } = useNotifications();

  const today = new Date().toDateString();
  const todayList = notifications.filter((n) => new Date(n.createdAt).toDateString() === today);
  const earlier = notifications.filter((n) => new Date(n.createdAt).toDateString() !== today);

  const open = (n: AppNotification) => {
    markRead(n.id);
    if (!n.projectId) return;
    if (n.kind === 'upload') navigation.navigate('SubmissionDetails', { id: n.projectId });
    if (n.kind === 'access') navigation.navigate('ProjectDetails', { id: n.projectId });
  };

  const renderGroup = (title: string, list: AppNotification[]) =>
    list.length > 0 && (
      <View>
        <Text style={styles.group}>{title}</Text>
        {list.map((n) => {
          const v = visual(n.title);
          return (
            <Pressable key={n.id} style={styles.card} onPress={() => open(n)}>
              <View style={[styles.tile, { backgroundColor: v.bg }]}>
                <Ionicons name={v.icon} size={20} color={v.fg} />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.title}>{n.title}</Text>
                <Text style={styles.body} numberOfLines={2}>{n.body}</Text>
                <Text style={styles.time}>{ago(n.createdAt)}</Text>
              </View>
              {!n.read && <View style={styles.dot} />}
            </Pressable>
          );
        })}
      </View>
    );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Notifications" onBack={() => navigation.goBack()} />
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
      >
        {unread > 0 && (
          <Pressable onPress={markAllRead} hitSlop={8} style={{ alignSelf: 'flex-end', marginBottom: 4 }}>
            <Text style={styles.link}>Mark all as read</Text>
          </Pressable>
        )}

        {renderGroup('Today', todayList)}
        {renderGroup('Earlier', earlier)}

        {notifications.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="notifications-outline" size={42} color={colors.muted} />
            <Text style={styles.emptyTitle}>You're all caught up</Text>
            <Text style={styles.emptyText}>Updates on your uploads and access requests show up here.</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  link: { fontSize: 12, fontWeight: '700', color: colors.primary },
  group: { fontSize: 14, fontWeight: '800', color: colors.text, marginTop: 14, marginBottom: 10 },
  card: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: radius.card, padding: 14, marginBottom: 10,
    shadowColor: '#1E2235', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 1,
  },
  tile: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 14, fontWeight: '800', color: colors.text },
  body: { fontSize: 12, color: colors.muted, marginTop: 3, lineHeight: 17 },
  time: { fontSize: 10, color: colors.muted, marginTop: 6 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent, marginLeft: 8 },
  empty: { alignItems: 'center', marginTop: 70 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: colors.text, marginTop: 14 },
  emptyText: { fontSize: 13, color: colors.muted, textAlign: 'center', marginTop: 6, paddingHorizontal: 24 },
});