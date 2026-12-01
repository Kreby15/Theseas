import React, { useEffect, useState } from 'react';
import { View, Text, Modal, TextInput, Pressable, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { colors, radius } from '../theme';

type Props = { visible: boolean; onClose: () => void; onCreate: (name: string) => Promise<boolean> };

export default function NewCollectionModal({ visible, onClose, onCreate }: Props) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { if (visible) { setName(''); setError(''); } }, [visible]);

  const create = async () => {
    if (!name.trim()) return setError('Give your collection a name.');
    if (!(await onCreate(name))) return setError('You already have a collection with that name.');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.backdrop} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.card}>
          <Text style={styles.title}>New collection</Text>
          <Text style={styles.sub}>Group projects for a literature review, chapter, or idea.</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Chapter 2 references"
            placeholderTextColor={colors.muted}
            autoFocus
            style={styles.input}
          />
          {!!error && <Text style={styles.error}>{error}</Text>}
          <View style={styles.row}>
            <Pressable style={[styles.btn, styles.cancel]} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable style={[styles.btn, styles.create]} onPress={create}>
              <Text style={styles.createText}>Create</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(30,34,53,0.45)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', backgroundColor: '#fff', borderRadius: 22, padding: 20 },
  title: { fontSize: 18, fontWeight: '800', color: colors.text },
  sub: { fontSize: 12, color: colors.muted, marginTop: 4, marginBottom: 14 },
  input: {
    height: 50, borderRadius: radius.input, borderWidth: 1.5, borderColor: '#EDEFF7',
    backgroundColor: '#F4F5FA', paddingHorizontal: 14, fontSize: 14, color: colors.text,
  },
  error: { color: colors.danger, fontSize: 12, marginTop: 8 },
  row: { flexDirection: 'row', marginTop: 16 },
  btn: { flex: 1, height: 48, borderRadius: radius.input, alignItems: 'center', justifyContent: 'center' },
  cancel: { backgroundColor: '#E8EBFB', marginRight: 10 },
  cancelText: { fontSize: 14, fontWeight: '700', color: colors.primary },
  create: { backgroundColor: colors.primary },
  createText: { fontSize: 14, fontWeight: '700', color: '#fff' },
});