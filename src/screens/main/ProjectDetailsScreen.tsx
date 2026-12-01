import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable, Image, Alert, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import ScreenHeader from '../../components/ScreenHeader';
import StatusBanner from '../../components/StatusBanner';
import RequestAccessSheet from '../../components/RequestAccessSheet';
import Button from '../../components/Button';
import { useAccess, DEFAULT_DECLINE_REASON } from '../../context/AccessContext';
import { useBookmarks } from '../../context/BookmarksContext';
import { useProjects } from '../../context/ProjectsContext';
import { colors, radius } from '../../theme';
import CitationSheet from '../../components/CitationSheet';

console.log(typeof ScreenHeader, typeof StatusBanner, typeof RequestAccessSheet, typeof Button);

export default function ProjectDetailsScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const insets = useSafeAreaInsets();
  const { statusFor, requestFor, submitRequest } = useAccess();
  const { isSaved, toggle } = useBookmarks();
  const { projects, logView } = useProjects();
  const [sheet, setSheet] = useState(false);
  const [citeOpen, setCiteOpen] = useState(false);

  useEffect(() => {
    if (route.params?.id) logView(route.params.id);
  }, [route.params?.id]);

  const project = projects.find((p) => p.id === route.params?.id);

  if (!project) {
    return (
      <SafeAreaView style={styles.container}>
        <ScreenHeader title="Project details" onBack={() => navigation.goBack()} />
        <Text style={{ textAlign: 'center', marginTop: 40, color: colors.muted }}>Project not found.</Text>
      </SafeAreaView>
    );
  }

  const status = statusFor(project);
  const reason = requestFor(project.id)?.reason ?? DEFAULT_DECLINE_REASON;
  const saved = isSaved(project.id);

  const primary = {
    locked: { title: 'Request Full Access', disabled: false, onPress: () => setSheet(true) },
    pending: { title: 'Request Pending', disabled: true, onPress: () => {} },
    approved: {
      title: 'Read Full Document',
      disabled: false,
      onPress: () => navigation.navigate('DocumentReader', { id: project.id }),
    },
    declined: { title: 'Request Again', disabled: false, onPress: () => setSheet(true) },
  }[status];

  const onSubmit = async (purpose: string, message: string) => {
    try {
      const request = await submitRequest(project.id, purpose, message);
      setSheet(false);
      navigation.navigate('RequestSubmitted', { request, projectId: project.id });
    } catch (e: any) {
      setSheet(false);
      Alert.alert(
        'Could not send request',
        e?.code === '23505'
          ? 'You already have a pending request for this project.'
          : 'Check your connection and try again.'
      );
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader
        title="Project details"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 130 }} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Image
            source={require('../../../assets/onboarding/welcome.png')}
            style={styles.heroImg}
            resizeMode="contain"
          />
        </View>

        <View style={styles.pill}>
          <Text style={styles.pillText}>{project.program}</Text>
        </View>

        <Text style={styles.title}>{project.title}</Text>

        <Text style={styles.authorsLabel}>AUTHORS</Text>
        <Text style={styles.authors}>{project.authors.join(' • ')}</Text>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Adviser</Text>
            <Text style={styles.infoValue}>{project.adviser}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Year</Text>
            <Text style={styles.infoValue}>{project.year} · {project.program}</Text>
          </View>
        </View>

        <View style={styles.keywords}>
          {project.keywords.map((k) => (
            <View key={k} style={styles.keyword}>
              <Text style={styles.keywordText}>{k}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.abstractHeading}>Abstract</Text>
        <Text style={styles.abstract}>{project.abstract}</Text>

        <View style={{ marginTop: 20 }}>
          <StatusBanner status={status} reason={reason} />
        </View>
      </ScrollView>

      <View style={[styles.bar, { paddingBottom: insets.bottom + 12 }]}>
        <View style={{ flex: 1 }}>
          <Button title={primary.title} onPress={primary.onPress} disabled={primary.disabled} />
        </View>
        <Pressable style={styles.iconBtn} onPress={() => toggle(project.id)}>
          <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={20}
            color={saved ? colors.accent : colors.text} />
          <Text style={styles.iconLabel}>Bookmark</Text>
        </Pressable>
        <Pressable style={styles.iconBtn} onPress={() => setCiteOpen(true)}>
          <MaterialCommunityIcons name="format-quote-close" size={22} color={colors.text} />
          <Text style={styles.iconLabel}>Cite</Text>
        </Pressable>
      </View>

      <RequestAccessSheet
        visible={sheet}
        project={project}
        onClose={() => setSheet(false)}
        onSubmit={onSubmit}
      />
      <CitationSheet visible={citeOpen} project={project} onClose={() => setCiteOpen(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  hero: {
    height: 150, borderRadius: 20, backgroundColor: '#E8EBFB',
    alignItems: 'center', justifyContent: 'center',
  },
  heroImg: { width: 140, height: 120 },
  pill: {
    alignSelf: 'flex-start', backgroundColor: '#E8EBFB', paddingHorizontal: 12, paddingVertical: 5,
    borderRadius: 999, marginTop: 16,
  },
  pillText: { fontSize: 11, fontWeight: '700', color: colors.primary },
  title: { fontSize: 22, fontWeight: '800', color: colors.text, lineHeight: 28, marginTop: 12 },
  authorsLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 1, color: colors.muted, marginTop: 16 },
  authors: { fontSize: 13, fontWeight: '600', color: colors.text, marginTop: 4 },
  infoCard: { backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 14, marginTop: 16 },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  infoLabel: { width: 70, fontSize: 12, color: colors.muted },
  infoValue: { flex: 1, fontSize: 12, fontWeight: '600', color: colors.text },
  divider: { height: 1, backgroundColor: '#F0F1F7' },
  keywords: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 14 },
  keyword: {
    backgroundColor: '#E8EBFB', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999,
    marginRight: 8, marginBottom: 8,
  },
  keywordText: { fontSize: 11, fontWeight: '600', color: colors.primary },
  abstractHeading: { fontSize: 17, fontWeight: '800', color: colors.text, marginTop: 14 },
  abstract: { fontSize: 13, color: '#4A5068', lineHeight: 21, marginTop: 8 },
  bar: {
    position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#EDEFF7',
  },
  iconBtn: {
    width: 56, height: 56, borderRadius: radius.input, backgroundColor: '#F4F5FA',
    alignItems: 'center', justifyContent: 'center', marginLeft: 10,
  },
  iconLabel: { fontSize: 9, color: colors.muted, marginTop: 2, fontWeight: '600' },
});