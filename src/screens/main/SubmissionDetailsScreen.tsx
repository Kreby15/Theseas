import React from 'react';
import { View, Text, ScrollView, Pressable, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import ScreenHeader from '../../components/ScreenHeader';
import Button from '../../components/Button';
import { useUploads } from '../../context/UploadsContext';
import { formatDate } from '../../context/AccessContext';
import { SubmissionStatus } from '../../types';
import { colors, radius } from '../../theme';

const STATUS: Record<
  SubmissionStatus,
  { label: string; bg: string; fg: string; icon: keyof typeof Ionicons.glyphMap; message: string }
> = {
  pending: {
    label: 'Pending Review', bg: '#FFF6E5', fg: '#B7791F', icon: 'time-outline',
    message: 'Your submission is waiting for administrator review.',
  },
  approved: {
    label: 'Approved', bg: '#E8F7EE', fg: '#1F8A4C', icon: 'checkmark-circle-outline',
    message: 'Your research has been published to the repository.',
  },
  revision: {
    label: 'Needs Revision', bg: '#FFF6E5', fg: '#B7791F', icon: 'create-outline',
    message: 'The administrator asked for changes before publishing.',
  },
  rejected: {
    label: 'Rejected', bg: '#FDECEC', fg: '#D14343', icon: 'close-circle-outline',
    message: 'This submission was not accepted.',
  },
};

const mb = (b: number) => (b > 0 ? `${(b / 1048576).toFixed(1)} MB` : '—');

export default function SubmissionDetailsScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { uploads, cancelUpload } = useUploads();
  const u = uploads.find((x) => x.id === route.params?.id);

  if (!u) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <ScreenHeader title="Submission details" onBack={() => navigation.goBack()} />
        <Text style={{ textAlign: 'center', marginTop: 40, color: colors.muted }}>Submission not found.</Text>
      </SafeAreaView>
    );
  }

  const s = STATUS[u.status];
  const viewDoc = () => navigation.navigate('DocumentReader', { submissionId: u.id });

  const confirmCancel = () =>
    Alert.alert(
      'Cancel this submission?',
      'It will be withdrawn from review and removed from your uploads. You can submit again anytime.',
      [
        { text: 'Keep submission', style: 'cancel' },
        {
          text: 'Cancel submission',
          style: 'destructive',
          onPress: () => { cancelUpload(u.id); navigation.goBack(); },
        },
      ]
    );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScreenHeader title="Submission details" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <View style={[styles.banner, { backgroundColor: s.bg }]}>
          <Ionicons name={s.icon} size={20} color={s.fg} style={{ marginTop: 1 }} />
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={[styles.bannerTitle, { color: s.fg }]}>{s.label}</Text>
            <Text style={styles.bannerText}>{s.message}</Text>
          </View>
        </View>

        {!!u.feedback && (
          <View style={styles.feedback}>
            <Text style={styles.feedbackLabel}>ADMIN FEEDBACK</Text>
            <Text style={styles.feedbackText}>{u.feedback}</Text>
          </View>
        )}

        <Text style={styles.title}>{u.title}</Text>
        <Text style={styles.authors}>{u.authors.join(' · ')}</Text>

        <View style={styles.infoCard}>
          <Row label="Submission ID" value={u.id} />
          <Row label="Submitted" value={formatDate(u.submittedAt)} />
          {!!u.reviewedAt && <Row label="Reviewed" value={formatDate(u.reviewedAt)} />}
          <Row label="Adviser" value={u.adviser} />
          <Row label="Program" value={`${u.year} · ${u.program}`} last />
        </View>

        <View style={styles.keywords}>
          {u.keywords.map((k) => (
            <View key={k} style={styles.keyword}>
              <Text style={styles.keywordText}>{k}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.heading}>Abstract</Text>
        <Text style={styles.abstract}>{u.abstract}</Text>

        <Text style={[styles.heading, { marginTop: 18 }]}>Document</Text>
        <Pressable style={styles.fileRow} onPress={viewDoc}>
          <View style={styles.pdfTag}><Text style={styles.pdfTagText}>PDF</Text></View>
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.fileName} numberOfLines={1}>{u.fileName}</Text>
            <Text style={styles.fileSub}>{mb(u.fileSize)}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        </Pressable>
      </ScrollView>

      <View style={styles.footer}>
        {u.status === 'revision' && (
          <View style={{ marginBottom: 10 }}>
            <Button title="Edit & Resubmit" onPress={() => navigation.navigate('Upload', { resubmit: u })} />
          </View>
        )}
        {u.status === 'revision' ? (
          <Pressable style={styles.tonal} onPress={viewDoc}>
            <Text style={styles.tonalText}>View document</Text>
          </Pressable>
        ) : (
          <Button title="View document" onPress={viewDoc} />
        )}
        {u.status === 'pending' && (
          <Pressable style={styles.cancelBtn} onPress={confirmCancel}>
            <Text style={styles.cancelText}>Cancel submission</Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

function Row({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View style={[styles.row, !last && styles.rowLine]}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue} numberOfLines={2}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  banner: { flexDirection: 'row', borderRadius: 14, padding: 14 },
  bannerTitle: { fontSize: 13, fontWeight: '800' },
  bannerText: { fontSize: 12, color: colors.muted, lineHeight: 18, marginTop: 3 },
  feedback: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginTop: 12 },
  feedbackLabel: { fontSize: 9, fontWeight: '800', letterSpacing: 1, color: colors.muted },
  feedbackText: { fontSize: 12, color: '#4A5068', lineHeight: 18, marginTop: 6 },
  title: { fontSize: 22, fontWeight: '800', color: colors.text, lineHeight: 28, marginTop: 18 },
  authors: { fontSize: 13, fontWeight: '600', color: colors.muted, marginTop: 6 },
  infoCard: { backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 14, marginTop: 16 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  rowLine: { borderBottomWidth: 1, borderBottomColor: '#F0F1F7' },
  rowLabel: { width: 100, fontSize: 12, color: colors.muted },
  rowValue: { flex: 1, fontSize: 12, fontWeight: '600', color: colors.text },
  keywords: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 14 },
  keyword: { backgroundColor: '#E8EBFB', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, marginRight: 8, marginBottom: 8 },
  keywordText: { fontSize: 11, fontWeight: '600', color: colors.primary },
  heading: { fontSize: 17, fontWeight: '800', color: colors.text, marginTop: 8 },
  abstract: { fontSize: 13, color: '#4A5068', lineHeight: 21, marginTop: 8 },
  fileRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, padding: 14, marginTop: 10 },
  pdfTag: { backgroundColor: '#E8EBFB', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 3 },
  pdfTagText: { fontSize: 10, fontWeight: '800', color: colors.primary },
  fileName: { fontSize: 13, fontWeight: '700', color: colors.text },
  fileSub: { fontSize: 11, color: colors.muted, marginTop: 2 },
  footer: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 8, borderTopWidth: 1, borderTopColor: '#EDEFF7', backgroundColor: '#fff' },
  tonal: { height: 56, borderRadius: radius.input, backgroundColor: '#E8EBFB', alignItems: 'center', justifyContent: 'center' },
  tonalText: { fontSize: 16, fontWeight: '600', color: colors.primary },
  cancelBtn: { height: 48, alignItems: 'center', justifyContent: 'center', marginTop: 6 },
  cancelText: { fontSize: 14, fontWeight: '700', color: colors.danger },
});