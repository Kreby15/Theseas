import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, ScrollView, TextInput, Pressable, StyleSheet, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as DocumentPicker from 'expo-document-picker';
import ScreenHeader from '../../components/ScreenHeader';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Stepper from '../../components/Stepper';
import { useUploads } from '../../context/UploadsContext';
import { useAuth } from '../../context/AuthContext';
import { uploadPdf } from '../../lib/storage';
import { ALL_PROGRAMS, PROGRAMS, PROGRAM_TO_CATEGORY } from '../../data/projects';
import { Submission } from '../../types';
import { colors, radius } from '../../theme';

const MAX_BYTES = 25 * 1024 * 1024;
const MIN_WORDS = 30; // frames recommend 150–300; kept low so testing is easy
const PROGRAM_OPTIONS = PROGRAMS.filter((p) => p !== ALL_PROGRAMS);
const YEARS = Array.from({ length: 12 }, (_, i) => String(2026 - i));

const HEADINGS = [
  { title: 'Project details', sub: 'Help other researchers discover your work.' },
  { title: 'Write your abstract', sub: 'Give readers a clear overview of your research.' },
  { title: 'Upload your document', sub: 'Add the final PDF version of your study.' },
  { title: 'Review your submission', sub: 'Make sure everything is correct before submitting.' },
];

const mb = (bytes: number) => (bytes > 0 ? `${(bytes / 1048576).toFixed(1)} MB` : '—');
const words = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;

export default function UploadScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const resubmit: Submission | undefined = route.params?.resubmit;
  const { submitUpload, resubmitUpload } = useUploads();
  const { user } = useAuth();

  const [step, setStep] = useState(1);
  const [title, setTitle] = useState(resubmit?.title ?? '');
  const [authors, setAuthors] = useState(resubmit ? resubmit.authors.join('; ') : '');
  const [adviser, setAdviser] = useState(resubmit?.adviser ?? '');
  const [year, setYear] = useState(resubmit ? String(resubmit.year) : '');
  const [program, setProgram] = useState(resubmit?.program ?? '');
  const [keywords, setKeywords] = useState(resubmit ? resubmit.keywords.join(', ') : '');
  const [abstract, setAbstract] = useState(resubmit?.abstract ?? '');
  const [file, setFile] = useState<{ name: string; size: number } | null>(null);
  const [filePath, setFilePath] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const ticker = useRef<ReturnType<typeof setInterval> | null>(null);
  const token = useRef(0); // lets us ignore an upload the user already cancelled

  const stopTicker = () => {
    if (ticker.current) {
      clearInterval(ticker.current);
      ticker.current = null;
    }
  };
  useEffect(() => () => stopTicker(), []);

  const authorList = authors.split(';').map((a) => a.trim()).filter(Boolean);
  const keywordList = keywords.split(',').map((k) => k.trim()).filter(Boolean);
  const wordCount = words(abstract);
  const uploaded = !!file && !!filePath;

  const validate = (s: number) => {
    if (s === 1) {
      if (title.trim().length < 5) return 'Please enter the project title.';
      if (authorList.length === 0) return 'Add at least one author.';
      if (!adviser.trim()) return 'Please enter the adviser.';
      if (!year || !program) return 'Choose the year and program.';
      if (keywordList.length === 0) return 'Add at least one keyword.';
    }
    if (s === 2 && wordCount < MIN_WORDS) return `Your abstract needs at least ${MIN_WORDS} words.`;
    if (s === 3 && !uploaded) return 'Wait for your PDF to finish uploading.';
    return '';
  };

  const next = () => {
    const err = validate(step);
    if (err) return setError(err);
    setError('');
    setStep(step + 1);
  };

  const back = () => {
    setError('');
    if (step > 1) setStep(step - 1);
    else navigation.goBack();
  };

  const pickFile = async () => {
    const res = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true });
    if (res.canceled) return;
    const f = res.assets[0];
    if (f.mimeType && f.mimeType !== 'application/pdf') return setError('Only PDF files are allowed.');
    if (f.size && f.size > MAX_BYTES) return setError('That file is larger than 25 MB.');
    if (!user) return setError('Please sign in again.');

    const mine = ++token.current;
    setError('');
    setFile({ name: f.name, size: f.size ?? 0 });
    setFilePath(null);
    setProgress(5);
    stopTicker();
    // The upload reports no progress, so the bar eases toward 90% until it really finishes
    ticker.current = setInterval(() => setProgress((p) => (p < 90 ? p + 3 : p)), 200);

    try {
      const path = await uploadPdf(user.id, f.uri);
      if (mine !== token.current) return;
      stopTicker();
      setFilePath(path);
      setProgress(100);
    } catch {
      if (mine !== token.current) return;
      stopTicker();
      setFile(null);
      setFilePath(null);
      setProgress(0);
      setError('The upload failed. Check your connection and try again.');
    }
  };

  const removeFile = () => {
    token.current++;
    stopTicker();
    setFile(null);
    setFilePath(null);
    setProgress(0);
  };

  const submit = async () => {
    if (!agree) return setError('Please confirm ownership and consent to submit.');
    if (!file || !filePath) return setError('Upload your PDF first.');
    setError('');
    setSubmitting(true);

    const data = {
      title: title.trim(),
      authors: authorList,
      adviser: adviser.trim(),
      year: Number(year),
      program,
      category: PROGRAM_TO_CATEGORY[program] ?? 'IT & Computing',
      keywords: keywordList,
      abstract: abstract.trim(),
      fileName: file.name,
      fileSize: file.size,
      filePath,
    };

    try {
      const sub = resubmit ? await resubmitUpload(resubmit.id, data) : await submitUpload(data);
      navigation.reset({
        index: 1,
        routes: [{ name: 'Main' }, { name: 'SubmissionSent', params: { submission: sub } }],
      });
    } catch {
      setSubmitting(false);
      setError('Could not submit. Check your connection and try again.');
    }
  };

  const BackBtn = (
    <Pressable style={styles.backBtn} onPress={back} disabled={submitting}>
      <Text style={styles.backText}>Back</Text>
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScreenHeader title={resubmit ? 'Resubmit project' : 'Upload project'} onBack={back} />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: 24 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.stepOf}>Step {step} of 4</Text>
          <Stepper step={step} />

          <Text style={styles.title}>{HEADINGS[step - 1].title}</Text>
          <Text style={styles.sub}>{HEADINGS[step - 1].sub}</Text>

          {/* STEP 1 */}
          {step === 1 && (
            <View style={{ marginTop: 18 }}>
              {!!resubmit?.feedback && (
                <View style={styles.feedback}>
                  <Text style={styles.feedbackText}>{resubmit.feedback}</Text>
                </View>
              )}
              <Input label="Project title" value={title} onChangeText={setTitle}
                placeholder="e.g. A Smart Campus Research Repository" />
              <Input label="Authors" value={authors} onChangeText={setAuthors}
                placeholder="Alex Dela Cruz; Maria Santos" />
              <Text style={styles.hint}>Separate multiple authors with a semicolon.</Text>
              <Input label="Adviser" value={adviser} onChangeText={setAdviser} placeholder="e.g. Dr. Elena Reyes" />
              <View style={{ flexDirection: 'row' }}>
                <View style={{ flex: 1, marginRight: 12 }}>
                  <Select label="Year" placeholder="Year" options={YEARS} value={year} onChange={setYear} />
                </View>
                <View style={{ flex: 1.6 }}>
                  <Select label="Program" placeholder="Select program" options={PROGRAM_OPTIONS}
                    value={program} onChange={setProgram} />
                </View>
              </View>
              <Input label="Keywords" value={keywords} onChangeText={setKeywords}
                placeholder="Digital repository, research, knowledge sharing" />
            </View>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <View style={{ marginTop: 18 }}>
              <Text style={styles.label}>Abstract</Text>
              <TextInput
                value={abstract}
                onChangeText={setAbstract}
                multiline
                textAlignVertical="top"
                placeholder="Write a clear overview of your study: the problem, the approach, and the results."
                placeholderTextColor={colors.muted}
                style={styles.textarea}
              />
              <Text style={styles.hint}>{wordCount} words · Recommended: 150–300 words</Text>
            </View>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <View style={{ marginTop: 18 }}>
              <Pressable style={styles.drop} onPress={pickFile}>
                <Ionicons name="arrow-up" size={30} color={colors.primary} />
                <Text style={styles.dropTitle}>Tap to choose your PDF</Text>
                <Text style={styles.dropSub}>from your device</Text>
                <View style={styles.browse}>
                  <Text style={styles.browseText}>Browse PDF</Text>
                </View>
              </Pressable>
              <Text style={styles.dropNote}>PDF only · Maximum file size: 25 MB</Text>
              {!!resubmit && !file && (
                <Text style={styles.dropNote}>Choose the corrected PDF to replace your previous file.</Text>
              )}

              {file && (
                <View style={styles.fileCard}>
                  <View style={styles.fileTop}>
                    <Text style={styles.fileName} numberOfLines={1}>{file.name}</Text>
                    <Pressable onPress={removeFile} hitSlop={10}>
                      <Ionicons name="close" size={18} color={colors.muted} />
                    </Pressable>
                  </View>
                  <View style={styles.fileMeta}>
                    <Text style={styles.fileSub}>
                      {uploaded
                        ? `${mb(file.size)} · Upload complete`
                        : `Uploading · ${mb((file.size * progress) / 100)} of ${mb(file.size)}`}
                    </Text>
                    <Text style={styles.pct}>{progress}%</Text>
                  </View>
                  <View style={styles.track}>
                    <View style={[styles.fill, { width: `${progress}%` }]} />
                  </View>
                  {!uploaded && <Text style={styles.keepOpen}>Keep this screen open until the upload finishes.</Text>}
                </View>
              )}
            </View>
          )}

          {/* STEP 4 */}
          {step === 4 && (
            <View style={{ marginTop: 18 }}>
              <View style={styles.reviewCard}>
                <View style={styles.reviewTop}>
                  <Text style={styles.reviewTitle}>{title}</Text>
                  <Pressable onPress={() => setStep(1)} hitSlop={10}>
                    <Text style={styles.edit}>Edit</Text>
                  </Pressable>
                </View>
                <Text style={styles.tiny}>AUTHORS</Text>
                <Text style={styles.reviewValue}>{authorList.join(' · ')}</Text>
                <Text style={styles.reviewMeta}>Adviser: {adviser}</Text>
                <Text style={styles.reviewMeta}>{year} · {program}</Text>
                <View style={styles.divider} />
                <Text style={styles.reviewValue}>Abstract</Text>
                <Text style={styles.abstractPreview} numberOfLines={4}>{abstract}</Text>
                {file && (
                  <View style={styles.fileRow}>
                    <View style={styles.pdfTag}><Text style={styles.pdfTagText}>PDF</Text></View>
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={styles.fileName} numberOfLines={1}>{file.name}</Text>
                      <Text style={styles.fileSub}>{mb(file.size)} · Upload complete</Text>
                    </View>
                  </View>
                )}
              </View>

              <Pressable style={styles.agree} onPress={() => setAgree(!agree)}>
                <Ionicons name={agree ? 'checkbox' : 'square-outline'} size={20}
                  color={agree ? colors.primary : colors.muted} />
                <Text style={styles.agreeText}>
                  I confirm that I own this work or have permission to submit it, and consent to administrator review.
                </Text>
              </Pressable>
            </View>
          )}

          {!!error && <Text style={styles.error}>{error}</Text>}
        </ScrollView>

        <View style={styles.footer}>
          {step === 1 && <View style={{ flex: 1 }}><Button title="Next: Abstract" onPress={next} /></View>}
          {step === 2 && (<>{BackBtn}<View style={{ flex: 1, marginLeft: 12 }}><Button title="Next: Document" onPress={next} /></View></>)}
          {step === 3 && (<>{BackBtn}<View style={{ flex: 1, marginLeft: 12 }}><Button title="Next: Review" onPress={next} disabled={!uploaded} /></View></>)}
          {step === 4 && (<>{BackBtn}<View style={{ flex: 1, marginLeft: 12 }}><Button title="Submit for Approval" onPress={submit} loading={submitting} /></View></>)}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  stepOf: { fontSize: 11, fontWeight: '700', color: colors.primary, marginBottom: 10 },
  title: { fontSize: 24, fontWeight: '800', color: colors.text, marginTop: 22 },
  sub: { fontSize: 12, color: colors.muted, marginTop: 4 },
  label: { fontSize: 13, fontWeight: '700', color: colors.text, marginBottom: 8 },
  hint: { fontSize: 11, color: colors.muted, marginTop: -8, marginBottom: 14 },
  feedback: { backgroundColor: '#FFF1D6', borderRadius: 12, padding: 12, marginBottom: 14 },
  feedbackText: { fontSize: 12, color: '#8A5A12', lineHeight: 18 },
  textarea: {
    minHeight: 260, borderRadius: radius.input, borderWidth: 1.5, borderColor: '#EDEFF7',
    backgroundColor: '#fff', padding: 14, fontSize: 13, color: colors.text, lineHeight: 20,
  },
  drop: {
    borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#C9CEEE', borderRadius: 18,
    backgroundColor: '#fff', alignItems: 'center', paddingVertical: 28,
  },
  dropTitle: { fontSize: 14, fontWeight: '800', color: colors.text, marginTop: 12 },
  dropSub: { fontSize: 11, color: colors.muted, marginTop: 4 },
  browse: { backgroundColor: '#E8EBFB', paddingHorizontal: 22, height: 40, borderRadius: 12, justifyContent: 'center', marginTop: 14 },
  browseText: { fontSize: 13, fontWeight: '700', color: colors.primary },
  dropNote: { textAlign: 'center', fontSize: 11, color: colors.muted, marginTop: 10 },
  fileCard: { backgroundColor: '#fff', borderRadius: 16, padding: 14, marginTop: 16 },
  fileTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  fileName: { flex: 1, fontSize: 13, fontWeight: '700', color: colors.text },
  fileMeta: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  fileSub: { fontSize: 11, color: colors.muted },
  pct: { fontSize: 11, fontWeight: '800', color: colors.primary },
  track: { height: 5, borderRadius: 3, backgroundColor: '#E6E8F3', marginTop: 8, overflow: 'hidden' },
  fill: { height: 5, borderRadius: 3, backgroundColor: colors.primary },
  keepOpen: { textAlign: 'center', fontSize: 10, color: colors.muted, marginTop: 10 },
  reviewCard: { backgroundColor: '#fff', borderRadius: 18, padding: 16 },
  reviewTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  reviewTitle: { flex: 1, fontSize: 14, fontWeight: '800', color: colors.text, lineHeight: 20, marginRight: 10 },
  edit: { fontSize: 12, fontWeight: '700', color: colors.primary },
  tiny: { fontSize: 9, fontWeight: '700', letterSpacing: 1, color: colors.muted, marginTop: 14 },
  reviewValue: { fontSize: 13, fontWeight: '700', color: colors.text, marginTop: 4 },
  reviewMeta: { fontSize: 11, color: colors.muted, marginTop: 4 },
  divider: { height: 1, backgroundColor: '#F0F1F7', marginVertical: 14 },
  abstractPreview: { fontSize: 12, color: '#4A5068', lineHeight: 18, marginTop: 6 },
  fileRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#F4F5FA', borderRadius: 12,
    padding: 12, marginTop: 14,
  },
  pdfTag: { backgroundColor: '#E8EBFB', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 3 },
  pdfTagText: { fontSize: 10, fontWeight: '800', color: colors.primary },
  agree: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 16 },
  agreeText: { flex: 1, marginLeft: 8, fontSize: 12, color: colors.text, lineHeight: 18 },
  error: { color: colors.danger, fontSize: 12, marginTop: 14 },
  footer: { flexDirection: 'row', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 8 },
  backBtn: {
    width: 96, height: 56, borderRadius: radius.input, backgroundColor: '#E8EBFB',
    alignItems: 'center', justifyContent: 'center',
  },
  backText: { fontSize: 16, fontWeight: '600', color: colors.primary },
});