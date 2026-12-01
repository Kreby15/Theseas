import React from 'react';
import { View, Text, Modal, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Button from './Button';
import { useBookmarks } from '../context/BookmarksContext';
import { useProjects } from '../context/ProjectsContext';
import { colors } from '../theme';

type Props = { visible: boolean; projectId: string | null; onClose: () => void };

export default function CollectionPickerSheet({ visible, projectId, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { projects } = useProjects();
  const { collections, toggleInCollection } = useBookmarks();
  const project = projects.find((p) => p.id === projectId);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.handle} />
          <Text style={styles.title}>Add to collection</Text>
          <Text style={styles.sub} numberOfLines={2}>{project?.title}</Text>

          {collections.map((c) => {
            const inIt = !!projectId && c.projectIds.includes(projectId);
            return (
              <Pressable
                key={c.id}
                style={styles.row}
                onPress={() => projectId && toggleInCollection(c.id, projectId)}
              >
                <Ionicons name="folder-outline" size={20} color={colors.primary} />
                <Text style={styles.rowText}>{c.name}</Text>
                <Ionicons
                  name={inIt ? 'checkbox' : 'square-outline'}
                  size={22}
                  color={inIt ? colors.primary : colors.muted}
                />
              </Pressable>
            );
          })}

          <View style={{ marginTop: 16 }}>
            <Button title="Done" onPress={onClose} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(30,34,53,0.45)' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 24, paddingTop: 10 },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: '#D5D9EE', marginBottom: 14 },
  title: { fontSize: 20, fontWeight: '800', color: colors.text },
  sub: { fontSize: 12, color: colors.muted, marginTop: 4, marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', height: 54, borderBottomWidth: 1, borderBottomColor: '#F0F1F7' },
  rowText: { flex: 1, marginLeft: 12, fontSize: 14, fontWeight: '600', color: colors.text },
});