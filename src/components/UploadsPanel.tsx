import React, { useCallback } from 'react';
import { View, Text, ScrollView, Pressable, Alert, RefreshControl, StyleSheet } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import SelectCheck from './SelectCheck';
import SelectionBar from './SelectionBar';
import { useSelection } from '../lib/useSelection';
import { useUploads } from '../context/UploadsContext';
import { formatDate } from '../context/AccessContext';
import { Submission, SubmissionStatus } from '../types';
import { colors, radius } from '../theme';

const BADGE: Record<SubmissionStatus, { bg: string; fg: string; label: string }> = {
  pending: { bg: '#FFF1D6', fg: '#B7791F', label: 'Pending Review' },
  approved: { bg: '#E3F5EA', fg: '#1F8A4C', label: 'Approved' },
  revision: { bg: '#FFF1D6', fg: '#B7791F', label: 'Needs Revision' },
  rejected: { bg: '#FDE3E3', fg: '#D14343', label: 'Rejected' },
};

const dateLine = (u: Submission) => {
  const d =
    u.status === 'pending'
      ? `Submitted ${formatDate(u.submittedAt)}`
      : u.status === 'approved'
      ? `Approved ${formatDate(u.reviewedAt ?? u.submittedAt)}`
      : `Reviewed ${formatDate(u.reviewedAt ?? u.submittedAt)}`;
  return `${d} · ${u.ref ?? u.id}`;
};

export default function UploadsPanel() {
  const navigation = useNavigation<any>();
  const { uploads, cancelUpload, cancelUploads, refresh, loading } = useUploads();
  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));
  const sel = useSelection();

  const pendingIds = uploads.filter((u) => u.status === 'pending').map((u) => u.id);

  const confirmCancel = (u: Submission) =>
    Alert.alert(
      'Cancel this submission?',
      'It will be withdrawn from review and removed from your uploads. You can submit again anytime.',
      [
        { text: 'Keep submission', style: 'cancel' },
        { text: 'Cancel submission', style: 'destructive', onPress: () => cancelUpload(u.id) },
      ]
    );

  const cancelSelected = () => {
    const n = sel.selected.length;
    Alert.alert(
      `Cancel ${n} ${n === 1 ? 'submission' : 'submissions'}?`,
      'They will be withdrawn from review and removed from your uploads.',
      [
        { text: 'Keep', style: 'cancel' },
        {
          text: 'Cancel submissions',
          style: 'destructive',
          onPress: () => { cancelUploads(sel.selected); sel.exit(); },
        },
      ]
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingTop: 22, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
      >
        <View style={styles.headRow}>
          <Text style={styles.heading}>My Uploads</Text>
          <View style={styles.rightGroup}>
            {pendingIds.length > 0 && !sel.selecting && (
              <Pressable onPress={sel.start} hitSlop={8} style={{ marginRight: 14 }}>
                <Text style={styles.link}>Select</Text>
              </Pressable>
            )}
            {!sel.selecting && (
              <Pressable onPress={() => navigation.navigate('Upload')} hitSlop={8}>
                <Text style={styles.link}>+ Upload</Text>
              </Pressable>
            )}
          </View>
        </View>

        {sel.selecting && (
          <Text style={styles.selectHint}>Only pending submissions can be cancelled.</Text>
        )}

        {uploads.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="cloud-upload-outline" size={40} color={colors.muted} />
            <Text style={styles.emptyText}>You haven't uploaded anything yet.</Text>
          </View>
        )}

        {uploads.map((u) => {
          const b = BADGE[u.status];
          const canSelect = u.status === 'pending';
          const on = sel.isOn(u.id);
          return (
            <Pressable
              key={u.id}
              style={[
                styles.card,
                sel.selecting && on && styles.cardOn,
                sel.selecting && !canSelect && { opacity: 0.45 },
              ]}
              onPress={() => {
                if (sel.selecting) {
                  if (canSelect) sel.toggle(u.id);
                } else {
                  navigation.navigate('SubmissionDetails', { id: u.id });
                }
              }}
            >
              {sel.selecting && canSelect && (
                <View style={styles.check}><SelectCheck on={on} /></View>
              )}
              <View style={[styles.badge, { backgroundColor: b.bg }]}>
                <Text style={[styles.badgeText, { color: b.fg }]}>{b.label}</Text>
              </View>
              <Text style={[styles.title, sel.selecting && canSelect && { paddingRight: 30 }]} numberOfLines={2}>
                {u.title}
              </Text>
              <Text style={styles.date}>{dateLine(u)}</Text>

              {u.status === 'pending' && (
                <>
                  <Text style={styles.note}>Your submission is waiting for administrator review.</Text>
                  {!sel.selecting && (
                    <Pressable onPress={() => confirmCancel(u)} hitSlop={10} style={styles.cancelWrap}>
                      <Text style={styles.cancelLink}>Cancel submission</Text>
                    </Pressable>
                  )}
                </>
              )}
              {(u.status === 'approved' || u.status === 'rejected') && !!u.feedback && (
                <Text style={styles.note}>{u.feedback}</Text>
              )}
              {u.status === 'revision' && (
                <>
                  {!!u.feedback && (
                    <View style={styles.feedbackBox}>
                      <Text style={styles.feedbackText}>{u.feedback}</Text>
                    </View>
                  )}
                  {!sel.selecting && (
                    <Pressable style={styles.resubmit} onPress={() => navigation.navigate('Upload', { resubmit: u })}>
                      <Text style={styles.resubmitText}>Edit & Resubmit</Text>
                    </Pressable>
                  )}
                </>
              )}
            </Pressable>
          );
        })}
      </ScrollView>

      {sel.selecting && (
        <SelectionBar
          count={sel.selected.length}
          total={pendingIds.length}
          actionLabel="Cancel submissions"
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
  headRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  rightGroup: { flexDirection: 'row', alignItems: 'center' },
  heading: { fontSize: 16, fontWeight: '800', color: colors.text },
  link: { fontSize: 12, fontWeight: '700', color: colors.primary },
  selectHint: { fontSize: 11, color: colors.muted, marginBottom: 12, marginTop: -4 },
  card: {
    backgroundColor: '#fff', borderRadius: radius.card, padding: 16, marginBottom: 12, borderWidth: 2, borderColor: 'transparent',
    shadowColor: '#1E2235', shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 2,
  },
  cardOn: { borderColor: colors.primary },
  check: { position: 'absolute', top: 14, right: 14, zIndex: 1 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  title: { fontSize: 14, fontWeight: '700', color: colors.text, lineHeight: 20, marginTop: 10 },
  date: { fontSize: 10, color: colors.muted, marginTop: 8 },
  note: { fontSize: 10, color: colors.muted, marginTop: 8, lineHeight: 16 },
  cancelWrap: { alignSelf: 'flex-start', marginTop: 10 },
  cancelLink: { fontSize: 12, fontWeight: '700', color: colors.danger },
  feedbackBox: { backgroundColor: '#F4F5FA', borderRadius: 10, padding: 10, marginTop: 10 },
  feedbackText: { fontSize: 11, color: '#4A5068', lineHeight: 17 },
  resubmit: {
    height: 42, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center',
    justifyContent: 'center', marginTop: 12,
  },
  resubmitText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  empty: { alignItems: 'center', paddingVertical: 36 },
  emptyText: { color: colors.muted, marginTop: 8 },
});