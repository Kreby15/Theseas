import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AccessStatus } from '../types';
import { colors } from '../theme';

const CONFIG: Record<AccessStatus, {
  bg: string; border: string; fg: string; icon: keyof typeof Ionicons.glyphMap; title: string; body: string;
}> = {
  locked: {
    bg: '#EAECFB', border: '#D9DDF7', fg: colors.primary, icon: 'lock-closed-outline',
    title: 'Restricted document',
    body: 'Full document is restricted. Request access from the administrator.',
  },
  pending: {
    bg: '#FFF6E5', border: '#F8E3B5', fg: '#B7791F', icon: 'time-outline',
    title: 'Request pending',
    body: "Your request is being reviewed by the administrator. You'll be notified when there is an update.",
  },
  approved: {
    bg: '#E8F7EE', border: '#C9EBD6', fg: '#1F8A4C', icon: 'checkmark-circle-outline',
    title: 'You have full access',
    body: 'Access approved. You can now read the full document for academic use.',
  },
  declined: {
    bg: '#FDECEC', border: '#F8CFCF', fg: '#D14343', icon: 'close-circle-outline',
    title: 'Request declined',
    body: '',
  },
};

type Props = { status: AccessStatus; reason?: string };

export default function StatusBanner({ status, reason }: Props) {
  const c = CONFIG[status];
  const body = status === 'declined' ? `Reason: ${reason ?? ''}` : c.body;
  return (
    <View style={[styles.box, { backgroundColor: c.bg, borderColor: c.border }]}>
      <Ionicons name={c.icon} size={20} color={c.fg} style={{ marginTop: 1 }} />
      <View style={{ flex: 1, marginLeft: 10 }}>
        <Text style={[styles.title, { color: c.fg }]}>{c.title}</Text>
        <Text style={styles.body}>{body}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', borderWidth: 1, borderRadius: 14, padding: 14 },
  title: { fontSize: 13, fontWeight: '800' },
  body: { fontSize: 12, color: colors.muted, lineHeight: 18, marginTop: 3 },
});