import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colors } from '../theme';

type Props = {
  count: number;
  total: number;
  actionLabel: string;
  onSelectAll: () => void;
  onClear: () => void;
  onDone: () => void;
  onAction: () => void;
};

export default function SelectionBar({ count, total, actionLabel, onSelectAll, onClear, onDone, onAction }: Props) {
  const all = count > 0 && count === total;
  return (
    <View style={styles.bar}>
      <View style={{ flex: 1 }}>
        <Text style={styles.count}>{count} selected</Text>
        <Pressable onPress={all ? onClear : onSelectAll} hitSlop={8}>
          <Text style={styles.link}>{all ? 'Deselect all' : 'Select all'}</Text>
        </Pressable>
      </View>
      <Pressable onPress={onDone} hitSlop={8} style={{ paddingHorizontal: 12 }}>
        <Text style={styles.done}>Done</Text>
      </Pressable>
      <Pressable
        onPress={onAction}
        disabled={count === 0}
        style={[styles.action, count === 0 && { opacity: 0.4 }]}
      >
        <Text style={styles.actionText}>{actionLabel}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 20,
    paddingVertical: 12, borderTopWidth: 1, borderTopColor: '#EDEFF7',
  },
  count: { fontSize: 14, fontWeight: '800', color: colors.text },
  link: { fontSize: 12, fontWeight: '700', color: colors.primary, marginTop: 2 },
  done: { fontSize: 14, fontWeight: '700', color: colors.muted },
  action: {
    height: 44, paddingHorizontal: 18, borderRadius: 12, backgroundColor: colors.danger,
    alignItems: 'center', justifyContent: 'center',
  },
  actionText: { color: '#fff', fontSize: 13, fontWeight: '700' },
});