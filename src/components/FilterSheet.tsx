import React, { useEffect, useState } from 'react';
import { View, Text, Modal, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Chip from './Chip';
import Button from './Button';
import RangeSlider from './RangeSlider';
import { ALL_PROGRAMS, CATEGORIES, PROGRAMS, YEAR_MAX, YEAR_MIN } from '../data/projects';
import { colors, radius } from '../theme';

export type SortKey = 'relevance' | 'newest' | 'views';
export type Filters = {
  category: string; yearLow: number; yearHigh: number; program: string; sort: SortKey;
};

export const DEFAULT_FILTERS: Filters = {
  category: 'All', yearLow: YEAR_MIN, yearHigh: YEAR_MAX, program: ALL_PROGRAMS, sort: 'relevance',
};

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'relevance', label: 'Relevance' },
  { key: 'newest', label: 'Newest' },
  { key: 'views', label: 'Most viewed' },
];

type Props = {
  visible: boolean; filters: Filters; onApply: (f: Filters) => void; onClose: () => void;
};

export default function FilterSheet({ visible, filters, onApply, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState<Filters>(filters);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (visible) { setDraft(filters); setOpen(false); }
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.handle} />
          <View style={styles.titleRow}>
            <Text style={styles.title}>Filter projects</Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={22} color={colors.text} />
            </Pressable>
          </View>

          <Text style={styles.label}>Category</Text>
          <View style={styles.wrapRow}>
            {CATEGORIES.map((c) => (
              <Chip key={c} label={c} selected={draft.category === c}
                onPress={() => setDraft({ ...draft, category: c })} />
            ))}
          </View>

          <View style={styles.yearHeader}>
            <Text style={styles.label}>Year range</Text>
            <Text style={styles.yearValue}>{draft.yearLow} — {draft.yearHigh}</Text>
          </View>
          <RangeSlider
            min={YEAR_MIN} max={YEAR_MAX} low={draft.yearLow} high={draft.yearHigh}
            onChange={(l, h) => setDraft((d) => ({ ...d, yearLow: l, yearHigh: h }))}
          />
          <View style={styles.yearEnds}>
            <Text style={styles.yearEnd}>{YEAR_MIN}</Text>
            <Text style={styles.yearEnd}>{YEAR_MAX}</Text>
          </View>

          <Text style={[styles.label, { marginTop: 16 }]}>Program</Text>
          <Pressable style={styles.dropdown} onPress={() => setOpen(!open)}>
            <Text style={styles.dropdownText}>{draft.program}</Text>
            <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={colors.muted} />
          </Pressable>
          {open && (
            <View style={styles.list}>
              <ScrollView style={{ maxHeight: 170 }} nestedScrollEnabled>
                {PROGRAMS.map((p) => (
                  <Pressable key={p} style={styles.option}
                    onPress={() => { setDraft({ ...draft, program: p }); setOpen(false); }}>
                    <Text style={[styles.optionText, p === draft.program && styles.optionOn]}>{p}</Text>
                    {p === draft.program && <Ionicons name="checkmark" size={18} color={colors.primary} />}
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          )}

          <Text style={[styles.label, { marginTop: 16 }]}>Sort by</Text>
          <View style={styles.wrapRow}>
            {SORTS.map((s) => (
              <Chip key={s.key} label={s.label} selected={draft.sort === s.key}
                onPress={() => setDraft({ ...draft, sort: s.key })} />
            ))}
          </View>

          <View style={styles.actions}>
            <View style={{ width: 96 }}>
              <Button title="Reset" variant="secondary" onPress={() => setDraft(DEFAULT_FILTERS)} />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Button title="Apply filters" onPress={() => { onApply(draft); onClose(); }} />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(30,34,53,0.45)' },
  sheet: {
    backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingHorizontal: 24, paddingTop: 10,
  },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: '#D5D9EE', marginBottom: 14 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  title: { fontSize: 20, fontWeight: '800', color: colors.text },
  label: { fontSize: 13, fontWeight: '700', color: colors.text, marginBottom: 10 },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap' },
  yearHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  yearValue: { fontSize: 13, fontWeight: '700', color: colors.primary, marginBottom: 10 },
  yearEnds: { flexDirection: 'row', justifyContent: 'space-between' },
  yearEnd: { fontSize: 11, color: colors.muted },
  dropdown: {
    height: 48, borderRadius: radius.input, borderWidth: 1.5, borderColor: '#EDEFF7', backgroundColor: '#F4F5FA',
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14,
  },
  dropdownText: { fontSize: 14, color: colors.text },
  list: {
    marginTop: 6, borderRadius: radius.input, borderWidth: 1, borderColor: '#EDEFF7', backgroundColor: '#fff',
  },
  option: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F0F1F7',
  },
  optionText: { fontSize: 14, color: colors.text },
  optionOn: { color: colors.primary, fontWeight: '700' },
  actions: { flexDirection: 'row', marginTop: 20 },
});