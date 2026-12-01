import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme';

type Props = { title: string; onBack: () => void; onTitleLongPress?: () => void };

export default function ScreenHeader({ title, onBack, onTitleLongPress }: Props) {
  return (
    <View style={styles.row}>
      <Pressable style={styles.back} onPress={onBack} hitSlop={8}>
        <Ionicons name="chevron-back" size={20} color={colors.text} />
      </Pressable>
      <Pressable onLongPress={onTitleLongPress}>
        <Text style={styles.title}>{title}</Text>
      </Pressable>
      <View style={styles.mark}>
        <MaterialCommunityIcons name="book-open-page-variant-outline" size={18} color="#fff" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 8,
  },
  back: {
    width: 40, height: 40, borderRadius: 12, backgroundColor: '#fff',
    borderWidth: 1, borderColor: '#E3E6F0', alignItems: 'center', justifyContent: 'center',
  },
  title: { fontSize: 15, fontWeight: '700', color: colors.text },
  mark: {
    width: 36, height: 36, borderRadius: 10, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
});