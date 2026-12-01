import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, Alert, StyleSheet, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Button from './Button';
import ProjectCard from './ProjectCard';
import NewCollectionModal from './NewCollectionModal';
import CollectionPickerSheet from './CollectionPickerSheet';
import SelectCheck from './SelectCheck';
import SelectionBar from './SelectionBar';
import { useSelection } from '../lib/useSelection';
import { useBookmarks } from '../context/BookmarksContext';
import { useProjects } from '../context/ProjectsContext';
import { categoryIcon, defaultCategoryIcon } from '../theme/categories';
import { colors } from '../theme';

export default function BookmarksPanel() {
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();
  const { projects } = useProjects();
  const { ids, collections, toggle, createCollection, removeBookmarks } = useBookmarks();
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [pickerFor, setPickerFor] = useState<string | null>(null);
  const sel = useSelection();

  const saved = projects.filter((p) => ids.includes(p.id));
  const active = collections.find((c) => c.id === activeId) ?? null;
  const shown = active ? saved.filter((p) => active.projectIds.includes(p.id)) : saved;
  const visibleIds = shown.map((p) => p.id);
  const half = (width - 40 - 12) / 2;

  const onCard = (id: string) => (sel.selecting ? sel.toggle(id) : navigation.navigate('ProjectDetails', { id }));
  const onLong = (id: string) => { if (!sel.selecting) setPickerFor(id); };

  const removeSelected = () => {
    const n = sel.selected.length;
    Alert.alert(
      `Remove ${n} ${n === 1 ? 'project' : 'projects'}?`,
      'They will be removed from your library and from any collections.',
      [
        { text: 'Keep', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => { removeBookmarks(sel.selected); sel.exit(); },
        },
      ]
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 22, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Collections</Text>
          <Pressable onPress={() => setNewOpen(true)} hitSlop={8} disabled={sel.selecting}>
            <Text style={[styles.link, sel.selecting && { opacity: 0.4 }]}>+ New</Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginHorizontal: -20 }}
          contentContainerStyle={{ paddingHorizontal: 20 }}
        >
          {collections.map((c) => {
            const n = c.projectIds.filter((id) => ids.includes(id)).length;
            const on = c.id === activeId;
            return (
              <Pressable
                key={c.id}
                disabled={sel.selecting}
                onPress={() => setActiveId(on ? null : c.id)}
                style={[styles.coll, { width: half }, on && styles.collOn, sel.selecting && { opacity: 0.5 }]}
              >
                <Ionicons name="folder-outline" size={20} color={colors.primary} />
                <Text style={styles.collName} numberOfLines={1}>{c.name}</Text>
                <Text style={styles.collCount}>{n} {n === 1 ? 'project' : 'projects'}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={[styles.sectionRow, { marginTop: 24 }]}>
          <Text style={styles.sectionTitle}>
            {active ? active.name : saved.length ? 'Saved projects' : 'All bookmarks'}
          </Text>
          <View style={styles.rightGroup}>
            {saved.length > 0 && !sel.selecting && (
              <Pressable onPress={sel.start} hitSlop={8} style={{ marginRight: 12 }}>
                <Text style={styles.link}>Select</Text>
              </Pressable>
            )}
            <View style={styles.toggle}>
              {(['grid', 'list'] as const).map((v) => (
                <Pressable key={v} style={[styles.toggleBtn, view === v && styles.toggleOn]} onPress={() => setView(v)}>
                  <Ionicons
                    name={v === 'grid' ? 'grid-outline' : 'list-outline'}
                    size={16}
                    color={view === v ? colors.primary : colors.muted}
                  />
                </Pressable>
              ))}
            </View>
          </View>
        </View>

        {saved.length === 0 ? (
          <View style={styles.empty}>
            <View style={styles.emptyTile}>
              <Ionicons name="bookmark-outline" size={30} color={colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>Your library starts here</Text>
            <Text style={styles.emptyBody}>
              Bookmark projects to keep useful research close and organize your next big idea.
            </Text>
            <View style={{ width: '100%', marginTop: 20 }}>
              <Button title="Discover projects" onPress={() => navigation.navigate('Search')} />
            </View>
          </View>
        ) : (
          <>
            {!sel.selecting && <Text style={styles.hint}>Long-press a project to add it to a collection.</Text>}
            {shown.length === 0 && <Text style={styles.emptyCollection}>No projects in this collection yet.</Text>}

            {view === 'grid' ? (
              <View style={styles.grid}>
                {shown.map((p) => {
                  const on = sel.isOn(p.id);
                  return (
                    <Pressable
                      key={p.id}
                      style={[styles.gcard, { width: half }, on && styles.gcardOn]}
                      onPress={() => onCard(p.id)}
                      onLongPress={() => onLong(p.id)}
                    >
                      <View style={styles.thumb}>
                        <Ionicons name={categoryIcon[p.category] ?? defaultCategoryIcon} size={32} color={colors.primary} />
                        {sel.selecting ? (
                          <View style={styles.thumbMark}><SelectCheck on={on} /></View>
                        ) : (
                          <Pressable style={styles.thumbMark} onPress={() => toggle(p.id)} hitSlop={8}>
                            <Ionicons name="bookmark" size={18} color={colors.accent} />
                          </Pressable>
                        )}
                      </View>
                      <Text style={styles.gtitle} numberOfLines={4}>{p.title}</Text>
                      <Text style={styles.gauthors} numberOfLines={1}>{p.authors.join(', ')}</Text>
                      <Text style={styles.gyear}>{p.year}</Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : (
              <View>
                {shown.map((p) =>
                  sel.selecting ? (
                    <Pressable key={p.id} onPress={() => sel.toggle(p.id)} style={styles.selRow}>
                      <SelectCheck on={sel.isOn(p.id)} />
                      <View style={{ flex: 1, marginLeft: 10 }} pointerEvents="none">
                        <ProjectCard project={p} onPress={() => {}} />
                      </View>
                    </Pressable>
                  ) : (
                    <ProjectCard
                      key={p.id}
                      project={p}
                      onPress={() => onCard(p.id)}
                      onLongPress={() => onLong(p.id)}
                    />
                  )
                )}
              </View>
            )}

            <Text style={styles.footer}>
              {saved.length} saved {saved.length === 1 ? 'project' : 'projects'} across {collections.length}{' '}
              {collections.length === 1 ? 'collection' : 'collections'}
            </Text>
          </>
        )}
      </ScrollView>

      {sel.selecting && (
        <SelectionBar
          count={sel.selected.length}
          total={visibleIds.length}
          actionLabel="Remove"
          onSelectAll={() => sel.setAll(visibleIds)}
          onClear={() => sel.setAll([])}
          onDone={sel.exit}
          onAction={removeSelected}
        />
      )}

      <NewCollectionModal visible={newOpen} onClose={() => setNewOpen(false)} onCreate={createCollection} />
      <CollectionPickerSheet visible={!!pickerFor} projectId={pickerFor} onClose={() => setPickerFor(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
  rightGroup: { flexDirection: 'row', alignItems: 'center' },
  link: { fontSize: 12, fontWeight: '700', color: colors.primary },
  coll: { backgroundColor: '#E8EBFB', borderRadius: 18, padding: 14, marginRight: 12, borderWidth: 2, borderColor: 'transparent' },
  collOn: { borderColor: colors.primary, backgroundColor: '#fff' },
  collName: { fontSize: 13, fontWeight: '700', color: colors.text, marginTop: 18 },
  collCount: { fontSize: 10, color: colors.muted, marginTop: 4 },
  toggle: { flexDirection: 'row', backgroundColor: '#EAECF8', borderRadius: 10, padding: 3 },
  toggleBtn: { width: 34, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  toggleOn: { backgroundColor: '#fff' },
  hint: { fontSize: 11, color: colors.muted, marginBottom: 12, marginTop: -4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  gcard: {
    backgroundColor: '#fff', borderRadius: 18, padding: 10, marginBottom: 12, borderWidth: 2, borderColor: 'transparent',
    shadowColor: '#1E2235', shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 2,
  },
  gcardOn: { borderColor: colors.primary },
  thumb: { height: 100, borderRadius: 14, backgroundColor: '#E8EBFB', alignItems: 'center', justifyContent: 'center' },
  thumbMark: { position: 'absolute', top: 8, right: 8 },
  gtitle: { fontSize: 12.5, fontWeight: '700', color: colors.text, lineHeight: 17, marginTop: 10 },
  gauthors: { fontSize: 10, color: colors.muted, marginTop: 6 },
  gyear: { fontSize: 11, fontWeight: '600', color: colors.muted, marginTop: 8 },
  selRow: { flexDirection: 'row', alignItems: 'center' },
  footer: { textAlign: 'center', fontSize: 11, color: colors.muted, marginTop: 8 },
  empty: { alignItems: 'center', marginTop: 24 },
  emptyTile: { width: 76, height: 76, borderRadius: 22, backgroundColor: '#E8EBFB', alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: colors.text, marginTop: 18 },
  emptyBody: { fontSize: 13, color: colors.muted, textAlign: 'center', lineHeight: 19, marginTop: 8, paddingHorizontal: 12 },
  emptyCollection: { fontSize: 12, color: colors.muted, textAlign: 'center', marginVertical: 24 },
});