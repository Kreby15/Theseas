import React, { useEffect, useMemo, useState } from 'react';
import {
  View, Text, TextInput, ScrollView, Pressable, Image, StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import Button from '../../components/Button';
import Chip from '../../components/Chip';
import ProjectCard from '../../components/ProjectCard';
import FilterSheet, { DEFAULT_FILTERS, Filters } from '../../components/FilterSheet';
import { useProjects } from '../../context/ProjectsContext';
import { ALL_PROGRAMS, SUGGESTED_KEYWORDS, YEAR_MAX, YEAR_MIN } from '../../data/projects';
import { Project } from '../../types';
import { colors, spacing, radius } from '../../theme';

// Delete these three to start with an empty "Recent searches" list
const SEED_RECENT = ['Research repository', 'Campus energy', 'Student services'];
const SORT_LABEL = { relevance: 'Most relevant', newest: 'Newest first', views: 'Most viewed' } as const;

export default function SearchScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { projects } = useProjects();
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState<string[]>(SEED_RECENT);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [sheet, setSheet] = useState(false);

  useEffect(() => {
    if (route.params?.openFilter) {
      setSheet(true);
      navigation.setParams({ openFilter: false });
    }
  }, [route.params?.openFilter]);

  const q = query.trim().toLowerCase();
  const filtersActive =
    filters.category !== 'All' ||
    filters.yearLow > YEAR_MIN ||
    filters.yearHigh < YEAR_MAX ||
    filters.program !== ALL_PROGRAMS;
  const showResults = q.length > 0 || filtersActive;

  const results = useMemo(() => {
    const score = (p: Project) => {
      if (!q) return 0;
      let s = 0;
      if (p.title.toLowerCase().includes(q)) s += 3;
      if (p.keywords.some((k) => k.toLowerCase().includes(q))) s += 2;
      if (p.authors.join(' ').toLowerCase().includes(q)) s += 1;
      if (p.program.toLowerCase().includes(q)) s += 1;
      return s;
    };
    const list = projects.filter(
      (p) =>
        (!q || score(p) > 0) &&
        (filters.category === 'All' || p.category === filters.category) &&
        p.year >= filters.yearLow &&
        p.year <= filters.yearHigh &&
        (filters.program === ALL_PROGRAMS || p.program === filters.program)
    );
    return list.sort((a, b) => {
      if (filters.sort === 'newest') return b.year - a.year;
      if (filters.sort === 'views') return b.views - a.views;
      return score(b) - score(a) || b.views - a.views;
    });
  }, [q, filters, projects]);

  const addRecent = (term: string) => {
    const t = term.trim();
    if (!t) return;
    setRecent((r) => [t, ...r.filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, 5));
  };

  const clearAll = () => { setQuery(''); setFilters(DEFAULT_FILTERS); };
  const openProject = (_id: string) => {}; // Project Details comes next

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xl }}>
        <Text style={styles.heading}>Search</Text>

        <View style={styles.searchRow}>
          <View style={styles.field}>
            <Ionicons name="search-outline" size={18} color={colors.muted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={() => addRecent(query)}
              placeholder="Search projects, authors, keywords"
              placeholderTextColor={colors.muted}
              returnKeyType="search"
              autoCapitalize="none"
              style={styles.input}
            />
            {query.length > 0 && (
              <Pressable onPress={() => setQuery('')} hitSlop={10}>
                <Ionicons name="close-circle" size={18} color={colors.muted} />
              </Pressable>
            )}
          </View>
          <Pressable style={styles.filterBtn} onPress={() => setSheet(true)}>
            <Ionicons name="options-outline" size={20} color="#fff" />
            {filtersActive && <View style={styles.dot} />}
          </Pressable>
        </View>

        {!showResults && (
          <>
            {recent.length > 0 && (
              <>
                <View style={styles.sectionRow}>
                  <Text style={styles.sectionTitle}>Recent searches</Text>
                  <Pressable onPress={() => setRecent([])} hitSlop={8}>
                    <Text style={styles.link}>Clear all</Text>
                  </Pressable>
                </View>
                {recent.map((r) => (
                  <Pressable key={r} style={styles.recentRow} onPress={() => setQuery(r)}>
                    <Ionicons name="time-outline" size={18} color={colors.muted} />
                    <Text style={styles.recentText}>{r}</Text>
                    <Ionicons name="arrow-forward" size={16} color={colors.muted} />
                  </Pressable>
                ))}
              </>
            )}

            <Text style={[styles.sectionTitle, { marginTop: spacing.lg, marginBottom: spacing.sm }]}>
              Suggested keywords
            </Text>
            <View style={styles.wrapRow}>
              {SUGGESTED_KEYWORDS.map((k) => (
                <Chip key={k} label={k} onPress={() => { setQuery(k); addRecent(k); }} />
              ))}
            </View>

            <View style={styles.tip}>
              <Text style={styles.tipTitle}>Ideas start with a question.</Text>
              <Text style={styles.tipBody}>Try a topic, an author, or a keyword.</Text>
            </View>
          </>
        )}

        {showResults && results.length > 0 && (
          <>
            <Text style={styles.count}>
              {results.length} {results.length === 1 ? 'result' : 'results'}
              {q ? ` for "${query.trim()}"` : ''}
            </Text>
            <Text style={styles.sub}>{SORT_LABEL[filters.sort]}</Text>
            <View style={{ marginTop: spacing.md }}>
              {results.map((p) => (
                <ProjectCard key={p.id} project={p} highlight={query} onPress={() => openProject(p.id)} />
              ))}
            </View>
          </>
        )}

        {showResults && results.length === 0 && (
          <>
            <Text style={styles.count}>0 results{q ? ` for "${query.trim()}"` : ''}</Text>
            <View style={styles.empty}>
              <Image
                source={require('../../../assets/onboarding/welcome.png')}
                style={styles.emptyImg}
                resizeMode="contain"
              />
              <Text style={styles.emptyTitle}>No projects found</Text>
              <Text style={styles.emptyBody}>
                Try a broader keyword or adjust your filters.{'\n'}There's more knowledge to discover.
              </Text>
              <View style={{ width: '100%', marginTop: 20 }}>
                <Button title="Clear search and filters" onPress={clearAll} />
              </View>
              <View style={[styles.wrapRow, { justifyContent: 'center', marginTop: spacing.md }]}>
                {['Campus systems', 'Sustainability'].map((k) => (
                  <Chip key={k} label={k} onPress={() => { setFilters(DEFAULT_FILTERS); setQuery(k); }} />
                ))}
              </View>
            </View>
          </>
        )}
      </ScrollView>

      <FilterSheet visible={sheet} filters={filters} onApply={setFilters} onClose={() => setSheet(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  heading: { fontSize: 28, fontWeight: '800', color: colors.text },
  searchRow: { flexDirection: 'row', marginTop: spacing.md },
  field: {
    flex: 1, height: 48, borderRadius: radius.card, backgroundColor: '#fff', borderWidth: 1,
    borderColor: '#E3E6F0', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14,
  },
  input: { flex: 1, marginLeft: 8, fontSize: 14, color: colors.text },
  filterBtn: {
    width: 48, height: 48, borderRadius: radius.card, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center', marginLeft: 10,
  },
  dot: {
    position: 'absolute', top: 8, right: 8, width: 9, height: 9, borderRadius: 5,
    backgroundColor: colors.accent, borderWidth: 1.5, borderColor: colors.primary,
  },
  sectionRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginTop: spacing.lg, marginBottom: spacing.sm,
  },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: colors.text },
  link: { fontSize: 12, fontWeight: '700', color: colors.primary },
  recentRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14,
    paddingHorizontal: 14, height: 48, marginBottom: 8,
  },
  recentText: { flex: 1, marginLeft: 10, fontSize: 13, color: colors.text },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap' },
  tip: { backgroundColor: '#E8EBFB', borderRadius: radius.card, padding: 16, marginTop: spacing.lg },
  tipTitle: { fontSize: 13, fontWeight: '700', color: colors.primary },
  tipBody: { fontSize: 12, color: colors.muted, marginTop: 4 },
  count: { fontSize: 14, fontWeight: '700', color: colors.text, marginTop: spacing.lg },
  sub: { fontSize: 11, color: colors.muted, marginTop: 2 },
  empty: { alignItems: 'center', marginTop: spacing.lg },
  emptyImg: { width: 180, height: 180 },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: colors.text, marginTop: spacing.sm },
  emptyBody: { fontSize: 13, color: colors.muted, textAlign: 'center', lineHeight: 19, marginTop: 8 },
});