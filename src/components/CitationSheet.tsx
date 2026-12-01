import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Modal, Pressable, Share, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Project } from '../types';
import { apaParts, apaPlain, bibtex } from '../lib/citation';
import { colors } from '../theme';

type Props = { visible: boolean; project: Project; onClose: () => void };

export default function CitationSheet({ visible, project, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const parts = apaParts(project);

  useEffect(() => { if (!visible) setToast(''); }, [visible]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(''), 2200);
  };

  const copy = async () => {
    try {
      await Clipboard.setStringAsync(apaPlain(project));
      showToast('Citation copied to clipboard');
    } catch {
      showToast('Could not copy the citation');
    }
  };

  const share = () => Share.share({ message: apaPlain(project) }).catch(() => {});
  const exportBib = () => Share.share({ message: bibtex(project), title: 'BibTeX citation' }).catch(() => {});

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.handle} />
          <View style={styles.titleRow}>
            <Text style={styles.title}>APA Citation</Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={22} color={colors.text} />
            </Pressable>
          </View>
          <Text style={styles.sub}>Ready to reference in your next paper.</Text>

          <View style={styles.card}>
            <Text style={styles.edition}>APA 7TH EDITION</Text>
            <Text style={styles.citation}>
              {parts.before}
              <Text style={styles.italic}>{parts.title}</Text>
              {parts.after}
            </Text>
            <Text style={styles.confirm}>Always confirm citation details with your institution.</Text>
          </View>

          <View style={styles.buttons}>
            <Pressable style={[styles.btn, styles.primary]} onPress={copy}>
              <Text style={styles.primaryText}>Copy</Text>
            </Pressable>
            <Pressable style={[styles.btn, styles.tonal]} onPress={share}>
              <Text style={styles.tonalText}>Share</Text>
            </Pressable>
            <Pressable style={[styles.btn, styles.tonal]} onPress={exportBib}>
              <Text style={styles.tonalText}>Export</Text>
            </Pressable>
          </View>

          {!!toast && (
            <View style={styles.toast}>
              <Ionicons name="checkmark" size={14} color="#fff" />
              <Text style={styles.toastText}>{toast}</Text>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(30,34,53,0.45)' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 24, paddingTop: 10 },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: '#D5D9EE', marginBottom: 14 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '800', color: colors.text },
  sub: { fontSize: 12, color: colors.muted, marginTop: 4, marginBottom: 16 },
  card: { backgroundColor: '#F1F2FB', borderRadius: 16, padding: 16 },
  edition: { fontSize: 9, fontWeight: '800', letterSpacing: 1, color: colors.primary },
  citation: { fontSize: 13, color: colors.text, lineHeight: 21, marginTop: 10 },
  italic: { fontStyle: 'italic' },
  confirm: { fontSize: 10, color: colors.muted, marginTop: 24 },
  buttons: { flexDirection: 'row', marginTop: 16 },
  btn: { height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  primary: { flex: 1.1, backgroundColor: colors.primary },
  primaryText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  tonal: { flex: 1, backgroundColor: '#E8EBFB' },
  tonalText: { color: colors.primary, fontSize: 14, fontWeight: '700' },
  toast: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#1E2235',
    borderRadius: 14, height: 46, marginTop: 14,
  },
  toastText: { color: '#fff', fontSize: 12, fontWeight: '600', marginLeft: 8 },
});