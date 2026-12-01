import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { colors, radius } from '../theme';

type Props = { label: string; selected?: boolean; onPress?: () => void };

export default function Chip({ label, selected, onPress }: Props) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, selected && styles.on]}>
      <Text style={[styles.text, selected && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 14, height: 32, borderRadius: radius.pill, justifyContent: 'center',
    backgroundColor: '#E8EBFB', marginRight: 8, marginBottom: 8,
  },
  on: { backgroundColor: colors.primary },
  text: { fontSize: 12, fontWeight: '600', color: colors.primary },
});