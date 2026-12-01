import React, { useState } from 'react';
import { View, Text, ScrollView, FlatList, Pressable, RefreshControl, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Chip from '../../components/Chip';
import ProjectCard from '../../components/ProjectCard';
import { useAuth } from '../../context/AuthContext';
import { useProjects } from '../../context/ProjectsContext';
import { CATEGORIES } from '../../data/projects';
import { colors, spacing, radius } from '../../theme';
import { useNotifications } from '../../context/NotificationsContext';

function SectionHeader({ title }: { title: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Pressable hitSlop={8}><Text style={styles.seeAll}>See all</Text></Pressable>
    </View>
  );
}

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const { user } = useAuth();
  const { projects, loading, refresh } = useProjects();
  const [category, setCategory] = useState('All');

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const firstName = user?.name?.split(' ')[0] || 'there';
  const initial = (user?.name?.[0] || 'T').toUpperCase();

  const list = category === 'All' ? projects : projects.filter((p) => p.category === category);
  const recent = [...list].sort((a, b) => b.year - a.year).slice(0, 2);
  const popular = [...list].sort((a, b) => b.views - a.views).slice(0, 2);
  const recommended = list.slice(0, 3);

  const { unread } = useNotifications();

  const openProject = (id: string) => navigation.navigate('ProjectDetails', { id });

  const renderList = (data: typeof projects) =>
    data.map((p) => <ProjectCard key={p.id} project={p} onPress={() => openProject(p.id)} />);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
      >
        <View style={styles.header}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{initial}</Text></View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.hello}>{greeting}, {firstName}</Text>
            <Text style={styles.headline}>Find your next big idea.</Text>
          </View>
          <Pressable style={styles.bell} hitSlop={8} onPress={() => navigation.navigate('Notifications')}>
            <Ionicons name="notifications-outline" size={22} color={colors.text} />
            {unread > 0 && <View style={styles.bellDot} />}
          </Pressable>
        </View>

        <View style={styles.searchRow}>
          <Pressable style={styles.search} onPress={() => navigation.navigate('Search')}>
            <Ionicons name="search-outline" size={18} color={colors.muted} />
            <Text style={styles.searchText}>Search projects, authors, keywords</Text>
          </Pressable>
          <Pressable style={styles.filterBtn} onPress={() => navigation.navigate('Search', { openFilter: true })}>
            <Ionicons name="options-outline" size={20} color="#fff" />
          </Pressable>
        </View>

        <FlatList
          data={CATEGORIES}
          keyExtractor={(c) => c}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md }}
          renderItem={({ item }) => (
            <Chip label={item} selected={item === category} onPress={() => setCategory(item)} />
          )}
        />

        {list.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="search-outline" size={40} color={colors.muted} />
            <Text style={styles.emptyText}>No projects in this category yet.</Text>
          </View>
        ) : (
          <>
            <SectionHeader title="Recently Added" />
            <View style={styles.cards}>{renderList(recent)}</View>
            <SectionHeader title="Popular This Month" />
            <View style={styles.cards}>{renderList(popular)}</View>
            <SectionHeader title="Recommended" />
            <View style={styles.cards}>{renderList(recommended)}</View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  avatar: {
    width: 46, height: 46, borderRadius: 23, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  hello: { fontSize: 11, color: colors.muted },
  headline: { fontSize: 17, fontWeight: '800', color: colors.text, marginTop: 2 },
  bell: {
    width: 40, height: 40, borderRadius: 12, backgroundColor: '#fff',
    alignItems: 'center', justifyContent: 'center',
  },
  bellDot: {
    position: 'absolute', top: 8, right: 9, width: 8, height: 8, borderRadius: 4,
    backgroundColor: colors.accent, borderWidth: 1.5, borderColor: '#fff',
  },
  searchRow: { flexDirection: 'row', paddingHorizontal: spacing.lg, marginTop: spacing.lg },
  search: {
    flex: 1, height: 48, borderRadius: radius.card, backgroundColor: '#fff', borderWidth: 1,
    borderColor: '#E3E6F0', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14,
  },
  searchText: { marginLeft: 8, color: colors.muted, fontSize: 13 },
  filterBtn: {
    width: 48, height: 48, borderRadius: radius.card, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center', marginLeft: 10,
  },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.lg, marginTop: spacing.md, marginBottom: spacing.sm,
  },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: colors.text },
  seeAll: { fontSize: 12, fontWeight: '700', color: colors.primary },
  cards: { paddingHorizontal: spacing.lg },
  empty: { alignItems: 'center', marginTop: spacing.xl },
  emptyText: { color: colors.muted, marginTop: spacing.sm },
});