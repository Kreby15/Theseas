import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable, Alert, RefreshControl, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Segmented from './Segmented';
import SelectCheck from './SelectCheck';
import SelectionBar from './SelectionBar';
import { useSelection } from '../lib/useSelection';
import { useAccess, formatDate, DEFAULT_DECLINE_REASON } from '../context/AccessContext';
import { useProjects } from '../context/ProjectsContext';
import { AccessRequest } from '../types';
import { colors, radius } from '../theme';

type Tab = 'pending' | 'approved' | 'declined';

const BADGE: Record<Tab, { bg: string; fg: string; label: string }> = {
  pending: { bg: '#FFF1D6', fg: '#B7791F', label: 'Pending' },
  approved: { bg: '#E3F5EA', fg: '#1F8A4C', label: 'Approved' },
  declined: { bg: '#FDE3E3', fg: '#D14343', label: 'Declined' },
};

const NOTE: Record<Tab, string> = {
  pending: "You'll be notified when your requests are reviewed.",
  approved: 'Approved documents are for authorized viewing only.',
  declined: 'You can submit a new request from the project page.',
};

export default function RequestsPanel() {
  const navigation = useNavigation<any>();
  const { projects } = useProjects();
  const { requests, cancelRequest, cancelRequests, refresh, loading } = useAccess();
  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));
  const [tab, setTab] = useState<Tab>('pending');
  const sel = useSelection();

  const counts = useMemo(
    () => ({
      pending: requests.filter((r) => r.status === 'pending').length,
      approved: requests.filter((r) => r.status === 'approved').length,
      declined: requests.filter((r) => r.status === 'declined').length,
    }),
    [requests]
  );

  const list = useMemo(
    () =>
      requests
        .filter((r) => r.status === tab)
        .sort((a, b) => (b.decidedAt ?? b.submittedAt).localeCompare(a.decidedAt ?? a.submittedAt)),
    [requests, tab]
  );

  const changeTab = (t: Tab) => { sel.exit(); setTab(t); };

  const confirmCancel = (r: AccessRequest, title: string) =>
    Alert.alert(
      'Cancel this request?',
      `Your request for "${title}" will be withdrawn. You can submit a new one anytime.`,
      [
        { text: 'Keep request', style: 'cancel' },
        { text: 'Cancel request', style: 'destructive', onPress: () => cancelRequest(r.id) },
      ]
    );

  const cancelSelected = () => {
    const n = sel.selected.length;
    Alert.alert(
      `Cancel ${n} ${n === 1 ? 'request' : 'requests'}?`,
      'They will be withdrawn. You can submit new requests anytime.',
      [
        { text: 'Keep', style: 'cancel' },
        {
          text: 'Cancel requests',
          style: 'destructive',
          onPress: () => { cancelRequests(sel.selected); sel.exit(); },
        },
      ]
    );
  };

  const dateLine = (r: AccessRequest) =>
    tab === 'pending'
      ? `Submitted ${formatDate(r.submittedAt)}`
      : `${BADGE[tab].label} ${formatDate(r.decidedAt ?? r.submittedAt)}`;

  const badge = BADGE[tab];
  const pendingIds = list.map((r) => r.id);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingTop: 22, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
      >
        <Segmented
          compact
          value={tab}
          onChange={changeTab}
          tabs={[
            { key: 'pending', label: `Pending ${counts.pending}` },
            { key: 'approved', label: `Approved ${counts.approved}` },
            { key: 'declined', label: `Declined ${counts.declined}` },
          ]}
        />

        <View style={styles.titleRow}>
          <Text style={styles.sectionTitle}>{badge.label} requests</Text>
          {tab === 'pending' && list.length > 0 && !sel.selecting && (
            <Pressable onPress={sel.start} hitSlop={8}>
              <Text style={styles.link}>Select</Text>
            </Pressable>
          )}
        </View>

        {list.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="document-text-outline" size={40} color={colors.muted} />
            <Text style={styles.emptyText}>No {tab} requests.</Text>
          </View>
        )}

        {list.map((r) => {
          const project = projects.find((p) => p.id === r.projectId);
          if (!project) return null;
          const on = sel.isOn(r.id);
          return (
            <Pressable
              key={r.id}
              style={[styles.card, sel.selecting && on && styles.cardOn]}
              onPress={() =>
                sel.selecting ? sel.toggle(r.id) : navigation.navigate('ProjectDetails', { id: project.id })
              }
            >
              {sel.selecting && (
                <View style={styles.check}><SelectCheck on={on} /></View>
              )}
              <Text style={[styles.title, sel.selecting && { paddingRight: 30 }]} numberOfLines={2}>
                {project.title}
              </Text>
              <View style={styles.metaRow}>
                <View style={[styles.badge, { backgroundColor: badge.bg }]}>
                  <Text style={[styles.badgeText, { color: badge.fg }]}>{badge.label}</Text>
                </View>
                <Text style={styles.reqId}>{r.ref ?? r.id}</Text>
              </View>
              <Text style={styles.date}>{dateLine(r)}</Text>
              <View style={styles.divider} />

              {tab === 'pending' && (
                <View style={styles.footerRow}>
                  <Text style={styles.footerText}>{r.purpose}</Text>
                  {!sel.selecting && (
                    <Pressable onPress={() => confirmCancel(r, project.title)} hitSlop={10}>
                      <Text style={styles.link}>Cancel request</Text>
                    </Pressable>
                  )}
                </View>
              )}
              {tab === 'approved' && (
                <Pressable
                  style={styles.footerRow}
                  onPress={() => navigation.navigate('DocumentReader', { id: project.id })}
                >
                  <Text style={styles.link}>View document</Text>
                  <Ionicons name="chevron-forward" size={16} color={colors.primary} />
                </Pressable>
              )}
              {tab === 'declined' && <Text style={styles.footerText}>{r.reason ?? DEFAULT_DECLINE_REASON}</Text>}
            </Pressable>
          );
        })}

        <Text style={styles.note}>{NOTE[tab]}</Text>
      </ScrollView>

      {sel.selecting && (
        <SelectionBar
          count={sel.selected.length}
          total={pendingIds.length}
          actionLabel="Cancel requests"
          onSelectAll={() => sel.setAll(pendingIds)}
          onClear={() => sel.setAll([])}
          onDone={sel.exit}
          onAction={cancelSelected}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 22, marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
  card: {
    backgroundColor: '#fff', borderRadius: radius.card, padding: 16, marginBottom: 12, borderWidth: 2, borderColor: 'transparent',
    shadowColor: '#1E2235', shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 2,
  },
  cardOn: { borderColor: colors.primary },
  check: { position: 'absolute', top: 14, right: 14, zIndex: 1 },
  title: { fontSize: 14, fontWeight: '700', color: colors.text, lineHeight: 20 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  badge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  reqId: { fontSize: 10, color: colors.muted },
  date: { fontSize: 11, color: colors.muted, marginTop: 10 },
  divider: { height: 1, backgroundColor: '#F0F1F7', marginVertical: 12 },
  footerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  footerText: { fontSize: 11, color: colors.muted },
  link: { fontSize: 12, fontWeight: '700', color: colors.primary },
  note: { textAlign: 'center', fontSize: 11, color: colors.muted, marginTop: 12 },
  empty: { alignItems: 'center', paddingVertical: 36 },
  emptyText: { color: colors.muted, marginTop: 8 },
});