import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colors } from '../theme';

type Props<T extends string> = {
  tabs: { key: T; label: string }[];
  value: T;
  onChange: (key: T) => void;
  compact?: boolean;
};

export default function Segmented<T extends string>({ tabs, value, onChange, compact }: Props<T>) {
  return (
    <View style={[styles.wrap, compact && { borderRadius: 12 }]}>
      {tabs.map((t) => {
        const on = t.key === value;
        return (
          <Pressable
            key={t.key}
            style={[styles.item, { height: compact ? 34 : 40 }, on && styles.on]}
            onPress={() => onChange(t.key)}
          >
            <Text style={[styles.text, on && styles.textOn]}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', backgroundColor: '#EAECF8', borderRadius: 14, padding: 4 },
  item: { flex: 1, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  on: {
    backgroundColor: '#fff', shadowColor: '#1E2235', shadowOpacity: 0.08, shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  text: { fontSize: 12, fontWeight: '600', color: colors.muted },
  textOn: { color: colors.primary, fontWeight: '800' },
});