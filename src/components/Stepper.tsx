import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';

const LABELS = ['Details', 'Abstract', 'Document', 'Review'];

export default function Stepper({ step }: { step: number }) {
  return (
    <View style={styles.row}>
      {LABELS.map((label, i) => {
        const n = i + 1;
        const done = n < step;
        const active = n === step;
        return (
          <View key={label} style={styles.item}>
            {i < LABELS.length - 1 && (
              <View style={[styles.line, { backgroundColor: n < step ? colors.primary : '#DDE0F0' }]} />
            )}
            <View style={[styles.circle, (done || active) && styles.circleOn]}>
              {done ? (
                <Ionicons name="checkmark" size={14} color="#fff" />
              ) : (
                <Text style={[styles.num, active && { color: '#fff' }]}>{n}</Text>
              )}
            </View>
            <Text style={[styles.label, active && styles.labelOn]}>{label}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  item: { flex: 1, alignItems: 'center' },
  line: { position: 'absolute', top: 11, left: '50%', width: '100%', height: 2 },
  circle: {
    width: 24, height: 24, borderRadius: 12, backgroundColor: '#E6E8F3',
    alignItems: 'center', justifyContent: 'center',
  },
  circleOn: { backgroundColor: colors.primary },
  num: { fontSize: 11, fontWeight: '700', color: colors.muted },
  label: { fontSize: 10, color: colors.muted, marginTop: 6 },
  labelOn: { color: colors.primary, fontWeight: '700' },
});