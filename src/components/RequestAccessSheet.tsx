import React, { useEffect, useState } from 'react';
import {
  View, Text, Modal, Pressable, ScrollView, TextInput, StyleSheet,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Button from './Button';
import { Project } from '../types';
import { colors, radius } from '../theme';

const PURPOSES = ['Literature review', 'Research reference', 'Faculty review', 'Other'];

type Props = {
  visible: boolean;
  project: Project;
  onClose: () => void;
  onSubmit: (purpose: string, message: string) => void;
};

export default function RequestAccessSheet({ visible, project, onClose, onSubmit }: Props) {
  const insets = useSafeAreaInsets();
  const [purpose, setPurpose] = useState(PURPOSES[0]);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) { setPurpose(PURPOSES[0]); setOpen(false); setMessage(''); setAgree(false); setError(''); }
  }, [visible]);

  const submit = () => {
    if (message.trim().length < 10) return setError('Please briefly explain why you need access (at least 10 characters).');
    if (!agree) return setError('Please agree to the access terms.');
    onSubmit(purpose, message.trim());
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.backdrop}>
          <Pressable style={{ flex: 1 }} onPress={onClose} />
          <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
            <View style={styles.handle} />
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <View style={styles.titleRow}>
                <View>
                  <Text style={styles.title}>Request Full Access</Text>
                  <Text style={styles.sub}>Send a request to the administrator.</Text>
                </View>
                <Pressable onPress={onClose} hitSlop={10}>
                  <Ionicons name="close" size={22} color={colors.text} />
                </Pressable>
              </View>

              <View style={styles.miniCard}>
                <Text style={styles.miniTitle} numberOfLines={2}>{project.title}</Text>
                <Text style={styles.miniMeta} numberOfLines={1}>
                  {project.authors.join(', ')} · {project.year}
                </Text>
              </View>

              <Text style={styles.label}>Purpose of access</Text>
              <Pressable style={[styles.dropdown, open && { borderColor: colors.primary }]} onPress={() => setOpen(!open)}>
                <Text style={styles.dropdownText}>{purpose}</Text>
                <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={colors.muted} />
              </Pressable>
              {open && (
                <View style={styles.list}>
                  {PURPOSES.map((p) => (
                    <Pressable key={p} style={styles.option} onPress={() => { setPurpose(p); setOpen(false); }}>
                      <Text style={[styles.optionText, p === purpose && styles.optionOn]}>{p}</Text>
                      {p === purpose && <Ionicons name="checkmark" size={18} color={colors.primary} />}
                    </Pressable>
                  ))}
                </View>
              )}

              <Text style={[styles.label, { marginTop: 16 }]}>Message</Text>
              <TextInput
                value={message}
                onChangeText={setMessage}
                multiline
                placeholder="I would like to review this study for our related literature and research proposal."
                placeholderTextColor={colors.muted}
                style={styles.textarea}
                textAlignVertical="top"
              />

              <Pressable style={styles.agree} onPress={() => setAgree(!agree)}>
                <Ionicons name={agree ? 'checkbox' : 'square-outline'} size={20}
                  color={agree ? colors.primary : colors.muted} />
                <Text style={styles.agreeText}>
                  I agree not to copy or share this document. Access is for academic reference only.
                </Text>
              </Pressable>

              {!!error && <Text style={styles.error}>{error}</Text>}

              <View style={{ marginTop: 16 }}>
                <Button title="Submit Request" onPress={submit} />
              </View>
              <Text style={styles.footer}>Your request will be reviewed by an administrator.</Text>
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(30,34,53,0.45)' },
  sheet: {
    backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingHorizontal: 24, paddingTop: 10, maxHeight: '90%',
  },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: '#D5D9EE', marginBottom: 14 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  title: { fontSize: 20, fontWeight: '800', color: colors.text },
  sub: { fontSize: 12, color: colors.muted, marginTop: 3 },
  miniCard: { backgroundColor: '#F4F5FA', borderRadius: 14, padding: 14, marginBottom: 16 },
  miniTitle: { fontSize: 13, fontWeight: '700', color: colors.text, lineHeight: 18 },
  miniMeta: { fontSize: 11, color: colors.muted, marginTop: 4 },
  label: { fontSize: 13, fontWeight: '700', color: colors.text, marginBottom: 8 },
  dropdown: {
    height: 48, borderRadius: radius.input, borderWidth: 1.5, borderColor: '#EDEFF7', backgroundColor: '#F4F5FA',
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14,
  },
  dropdownText: { fontSize: 14, color: colors.text },
  list: { marginTop: 6, borderRadius: radius.input, borderWidth: 1, borderColor: '#EDEFF7', backgroundColor: '#fff' },
  option: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F0F1F7',
  },
  optionText: { fontSize: 14, color: colors.text },
  optionOn: { color: colors.primary, fontWeight: '700' },
  textarea: {
    minHeight: 92, borderRadius: radius.input, borderWidth: 1.5, borderColor: '#EDEFF7',
    backgroundColor: '#F4F5FA', padding: 14, fontSize: 13, color: colors.text, lineHeight: 19,
  },
  agree: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 16 },
  agreeText: { flex: 1, marginLeft: 8, fontSize: 12, color: colors.text, lineHeight: 18 },
  error: { color: colors.danger, fontSize: 12, marginTop: 10 },
  footer: { textAlign: 'center', fontSize: 11, color: colors.muted, marginTop: 12 },
});