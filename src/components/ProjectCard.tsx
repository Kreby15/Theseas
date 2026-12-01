import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Project } from '../types';
import { colors, radius } from '../theme';
import { categoryIcon, defaultCategoryIcon } from '../theme/categories';
import { useBookmarks } from '../context/BookmarksContext';
import { useAccess } from '../context/AccessContext';

type Props = { project: Project; highlight?: string; onPress: () => void; onLongPress?: () => void };

function Highlighted({ text, term, numberOfLines }: { text: string; term: string; numberOfLines?: number }) {
  const t = term.trim();
  if (!t) return <Text style={styles.title} numberOfLines={numberOfLines}>{text}</Text>;
  const safe = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${safe})`, 'ig'));
  return (
    <Text style={styles.title} numberOfLines={numberOfLines}>
      {parts.map((p, i) =>
        p.toLowerCase() === t.toLowerCase()
          ? <Text key={i} style={styles.hl}>{p}</Text>
          : p
      )}
    </Text>
  );
}

function AccessIcon({ status }: { status: Project['accessStatus'] }) {
  if (status === 'approved') return <Ionicons name="lock-open-outline" size={16} color={colors.success} />;
  if (status === 'pending') return <Ionicons name="time-outline" size={16} color={colors.pending} />;
  return <Ionicons name="lock-closed-outline" size={16} color={colors.locked} />;
}

export default function ProjectCard({ project, highlight = '', onPress, onLongPress }: Props) {
  const { isSaved, toggle } = useBookmarks();
  const { statusFor } = useAccess();
  const saved = isSaved(project.id);

  return (
    <Pressable onPress={onPress} onLongPress={onLongPress} style={styles.card}>
      <View style={styles.thumb}>
        <Ionicons
          name={categoryIcon?.[project?.category] ?? defaultCategoryIcon ?? 'document-text-outline'}
          size={34}
          color={colors.primary}
        />
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <View style={{ flex: 1 }}>
            <Highlighted text={project.title} term={highlight} numberOfLines={2} />
          </View>
          <Pressable onPress={() => toggle(project.id)} hitSlop={10} style={{ marginLeft: 8 }}>
            <Ionicons
              name={saved ? 'bookmark' : 'bookmark-outline'}
              size={20}
              color={saved ? colors.accent : colors.muted}
            />
          </Pressable>
        </View>

        <Text style={styles.authors} numberOfLines={1}>{project.authors.join(', ')}</Text>

        <View style={styles.yearRow}>
          <Text style={styles.year}>{project.year}</Text>
          <AccessIcon status={statusFor(project)} />
        </View>

        <View style={styles.pill}>
          <Text style={styles.pillText}>{project.program}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row', backgroundColor: '#fff', borderRadius: radius.card, padding: 12, marginBottom: 12,
    shadowColor: '#1E2235', shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  thumb: {
    width: 84, minHeight: 104, borderRadius: 14, backgroundColor: '#E8EBFB',
    alignItems: 'center', justifyContent: 'center',
  },
  body: { flex: 1, marginLeft: 12 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start' },
  title: { fontSize: 14, fontWeight: '700', color: colors.text, lineHeight: 19 },
  hl: { color: colors.primary },
  authors: { fontSize: 11, color: colors.muted, marginTop: 4 },
  yearRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  year: { fontSize: 11, fontWeight: '600', color: colors.muted },
  pill: {
    alignSelf: 'flex-start', backgroundColor: '#E8EBFB', paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 999, marginTop: 8,
  },
  pillText: { fontSize: 11, fontWeight: '700', color: colors.primary },
});