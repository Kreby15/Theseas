import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, Pressable, Platform, Linking, ActivityIndicator, StyleSheet, useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { WebView } from 'react-native-webview';
import ScreenHeader from '../../components/ScreenHeader';
import Button from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { useAccess } from '../../context/AccessContext';
import { useUploads } from '../../context/UploadsContext';
import { useProjects } from '../../context/ProjectsContext';
import { signedUrl } from '../../lib/storage';
import { Project } from '../../types';
import { colors } from '../../theme';

const TOTAL_PAGES = 48;
const ZOOMS = [50, 75, 100, 125, 150, 200];
const LINE_WIDTHS = ['100%', '96%', '100%', '92%', '98%', '60%', '100%', '94%', '100%', '88%', '97%', '100%', '70%'];

export default function DocumentReaderScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { width } = useWindowDimensions();
  const { user } = useAuth();
  const { statusFor } = useAccess();
  const { uploads } = useUploads();
  const { projects } = useProjects();
  const [page, setPage] = useState(1);
  const [zoomIdx, setZoomIdx] = useState(2);
  const [webFailed, setWebFailed] = useState(false);
  const [remoteUrl, setRemoteUrl] = useState<string | null>(null);
  const [linkFailed, setLinkFailed] = useState(false);

  // A submission opened by its owner is always viewable; a catalog project needs approved access
  const submission = route.params?.submissionId
    ? uploads.find((u) => u.id === route.params.submissionId)
    : undefined;
  const project = submission ?? projects.find((p) => p.id === route.params?.id);
  const filePath = (project as { filePath?: string } | undefined)?.filePath;

  // A temporary secure link to the private PDF
  useEffect(() => {
    if (!filePath) {
      setRemoteUrl(null);
      return;
    }
    let alive = true;
    signedUrl(filePath)
      .then((u) => { if (alive) setRemoteUrl(u); })
      .catch(() => { if (alive) setLinkFailed(true); });
    return () => { alive = false; };
  }, [filePath]);

  if (!project || (!submission && statusFor(project as Project) !== 'approved')) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <ScreenHeader title="Document Reader" onBack={() => navigation.goBack()} />
        <View style={styles.blocked}>
          <Ionicons name="lock-closed-outline" size={44} color={colors.muted} />
          <Text style={styles.blockedTitle}>Access required</Text>
          <Text style={styles.blockedText}>You need approved access to read this document.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const hasFile = !!filePath;
  const preparing = hasFile && !remoteUrl && !linkFailed;
  const inline = hasFile && !!remoteUrl && Platform.OS === 'ios' && !webFailed;
  const external = hasFile && !preparing && !inline;

  const zoom = ZOOMS[zoomIdx] / 100;
  const pageW = (width - 40) * zoom;
  const pageH = pageW * 1.3;
  const z = (n: number) => n * zoom;

  const viewer = user?.name || 'Reader';
  const idText = user?.schoolId ? `ID ${user.schoolId}` : '';
  const mark = `AUTHORIZED VIEW ONLY · ${viewer}${idText ? ` · ${idText}` : ''}`;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScreenHeader title="Document Reader" onBack={() => navigation.goBack()} />

      <View style={styles.top}>
        <Text style={styles.docTitle} numberOfLines={2}>{project.title}</Text>
        <Text style={styles.docMeta}>
          {project.year} · PDF{hasFile ? '' : ` · ${TOTAL_PAGES} pages`}
        </Text>
        <View style={styles.notice}>
          <Text style={styles.noticeText}>Authorized view only, no download or sharing.</Text>
        </View>
      </View>

      {/* Preparing the secure link */}
      {preparing && (
        <View style={styles.external}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.extText}>Preparing a secure link…</Text>
        </View>
      )}

      {/* The real uploaded PDF, shown inside the app (iPhone) */}
      {inline && (
        <View style={styles.viewer}>
          <WebView
            source={{ uri: remoteUrl! }}
            originWhitelist={['*']}
            startInLoadingState
            onError={() => setWebFailed(true)}
            onHttpError={() => setWebFailed(true)}
            style={{ flex: 1, backgroundColor: '#E6E8F3' }}
          />
          <View style={styles.markLayer} pointerEvents="none">
            {['20%', '50%', '80%'].map((top) => (
              <Text key={top} style={[styles.mark, { top: top as any, fontSize: 11 }]} numberOfLines={1}>
                {mark}
              </Text>
            ))}
          </View>
        </View>
      )}

      {/* Android, or the in-app preview could not load */}
      {external && (
        <View style={styles.external}>
          <View style={styles.extTile}>
            <Ionicons name="document-text-outline" size={36} color={colors.primary} />
          </View>
          <Text style={styles.extTitle} numberOfLines={2}>{submission?.fileName ?? project.title}</Text>
          <Text style={styles.extText}>
            {linkFailed
              ? 'A secure link could not be created. Check your connection and try again.'
              : Platform.OS === 'android'
              ? 'In-app preview is not available on Android yet. Open the PDF in your phone’s viewer.'
              : 'The preview could not load. Open the PDF in your phone’s viewer.'}
          </Text>
          {!!remoteUrl && (
            <View style={{ width: '100%', marginTop: 20 }}>
              <Button title="Open PDF" onPress={() => Linking.openURL(remoteUrl)} />
            </View>
          )}
        </View>
      )}

      {/* Sample page for catalog and demo documents (no file yet) */}
      {!hasFile && (
        <>
          <View style={styles.viewer}>
            <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
              >
                <View style={[styles.page, { width: pageW, height: pageH }]}>
                  {page === 1 ? (
                    <View style={{ padding: z(20) }}>
                      <Text style={[styles.school, { fontSize: z(7) }]}>STI COLLEGE ORTIGAS-CAINTA</Text>
                      <View style={{ height: 1, backgroundColor: '#D5D9EE', marginVertical: z(8) }} />
                      <Text style={[styles.pageTitle, { fontSize: z(15), lineHeight: z(20), marginTop: z(14) }]}>
                        {project.title}
                      </Text>
                      <Text style={[styles.authorsLine, { fontSize: z(8), marginTop: z(8) }]}>
                        {project.authors.join(' · ')}
                      </Text>
                      <Text style={[styles.degree, { fontSize: z(7), marginTop: z(6) }]}>
                        Bachelor of Science in {project.program}{'\n'}{project.year}
                      </Text>
                      <Text style={[styles.abstractHead, { fontSize: z(9), marginTop: z(18) }]}>ABSTRACT</Text>
                      <Text style={[styles.abstractBody, { fontSize: z(8), lineHeight: z(12), marginTop: z(6) }]}>
                        {project.abstract}
                      </Text>
                    </View>
                  ) : (
                    <View style={{ padding: z(20) }}>
                      <Text style={[styles.school, { fontSize: z(7) }]}>PAGE {page}</Text>
                      <View style={{ height: 1, backgroundColor: '#D5D9EE', marginVertical: z(8) }} />
                      {LINE_WIDTHS.map((w, i) => (
                        <View
                          key={i}
                          style={{
                            width: w as any, height: z(5), borderRadius: z(3),
                            backgroundColor: '#E6E8F3', marginTop: z(10),
                          }}
                        />
                      ))}
                    </View>
                  )}

                  <View style={styles.markLayer} pointerEvents="none">
                    {[0.2, 0.5, 0.8].map((y) => (
                      <Text key={y} style={[styles.mark, { top: pageH * y, fontSize: z(10) }]} numberOfLines={1}>
                        {mark}
                      </Text>
                    ))}
                  </View>

                  <Text style={[styles.pageNum, { fontSize: z(7), bottom: z(10) }]}>{page}</Text>
                </View>
              </ScrollView>
            </ScrollView>
          </View>

          <View style={styles.controls}>
            <View style={styles.group}>
              <Pressable disabled={page <= 1} onPress={() => setPage(page - 1)} style={[styles.ctrl, page <= 1 && styles.dim]}>
                <Ionicons name="chevron-back" size={18} color={colors.primary} />
              </Pressable>
              <Text style={styles.ctrlText}>{page} / {TOTAL_PAGES}</Text>
              <Pressable
                disabled={page >= TOTAL_PAGES}
                onPress={() => setPage(page + 1)}
                style={[styles.ctrl, page >= TOTAL_PAGES && styles.dim]}
              >
                <Ionicons name="chevron-forward" size={18} color={colors.primary} />
              </Pressable>
            </View>

            <View style={styles.group}>
              <Pressable
                disabled={zoomIdx <= 0}
                onPress={() => setZoomIdx(zoomIdx - 1)}
                style={[styles.ctrl, zoomIdx <= 0 && styles.dim]}
              >
                <Ionicons name="remove" size={18} color={colors.primary} />
              </Pressable>
              <Text style={styles.ctrlText}>{ZOOMS[zoomIdx]}%</Text>
              <Pressable
                disabled={zoomIdx >= ZOOMS.length - 1}
                onPress={() => setZoomIdx(zoomIdx + 1)}
                style={[styles.ctrl, zoomIdx >= ZOOMS.length - 1 && styles.dim]}
              >
                <Ionicons name="add" size={18} color={colors.primary} />
              </Pressable>
            </View>
          </View>
        </>
      )}

      <Text style={styles.viewing}>Viewing as {viewer}{idText ? ` · ${idText}` : ''}</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  top: { paddingHorizontal: 20, paddingTop: 6 },
  docTitle: { fontSize: 14, fontWeight: '800', color: colors.text, lineHeight: 19 },
  docMeta: { fontSize: 11, color: colors.muted, marginTop: 3 },
  notice: { backgroundColor: '#E8EBFB', borderRadius: 14, paddingVertical: 14, marginTop: 12, marginBottom: 12 },
  noticeText: { textAlign: 'center', fontSize: 11, color: colors.primary },
  viewer: { flex: 1, backgroundColor: '#E6E8F3', overflow: 'hidden' },
  page: {
    backgroundColor: '#fff', overflow: 'hidden',
    shadowColor: '#1E2235', shadowOpacity: 0.12, shadowRadius: 8, shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  school: { textAlign: 'center', letterSpacing: 0.6, color: '#5A6078', fontWeight: '600' },
  pageTitle: { textAlign: 'center', fontWeight: '800', color: colors.text },
  authorsLine: { textAlign: 'center', color: '#4A5068' },
  degree: { textAlign: 'center', color: colors.muted },
  abstractHead: { fontWeight: '800', color: colors.text },
  abstractBody: { color: '#4A5068' },
  markLayer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' },
  mark: {
    position: 'absolute', left: '-25%', width: '150%', textAlign: 'center',
    fontWeight: '700', letterSpacing: 1, color: colors.primary, opacity: 0.13,
    transform: [{ rotate: '-30deg' }],
  },
  pageNum: { position: 'absolute', alignSelf: 'center', color: colors.muted },
  controls: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 12,
  },
  group: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14,
    borderWidth: 1, borderColor: '#E3E6F0', paddingHorizontal: 4, height: 48,
  },
  ctrl: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  dim: { opacity: 0.35 },
  ctrlText: { fontSize: 13, fontWeight: '700', color: colors.text, minWidth: 54, textAlign: 'center' },
  viewing: { textAlign: 'center', fontSize: 10, color: colors.muted, marginTop: 10, marginBottom: 4 },
  external: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  extTile: {
    width: 76, height: 76, borderRadius: 22, backgroundColor: '#E8EBFB',
    alignItems: 'center', justifyContent: 'center',
  },
  extTitle: { fontSize: 15, fontWeight: '800', color: colors.text, marginTop: 16, textAlign: 'center' },
  extText: { fontSize: 12, color: colors.muted, textAlign: 'center', lineHeight: 18, marginTop: 8 },
  blocked: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  blockedTitle: { fontSize: 18, fontWeight: '800', color: colors.text, marginTop: 14 },
  blockedText: { fontSize: 13, color: colors.muted, textAlign: 'center', marginTop: 6 },
});