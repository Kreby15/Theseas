import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme';

export default function AuthHeader({ onBack }: { onBack: () => void }) {
  return (
    <View style={styles.row}>
      <Pressable style={styles.back} onPress={onBack} hitSlop={8}>
        <Ionicons name="chevron-back" size={20} color={colors.text} />
      </Pressable>
      <View style={styles.mark}>
        <MaterialCommunityIcons name="book-open-page-variant-outline" size={18} color="#fff" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  back: {
    width: 40, height: 40, borderRadius: 12, backgroundColor: '#fff',
    borderWidth: 1, borderColor: '#E3E6F0', alignItems: 'center', justifyContent: 'center',
  },
  mark: {
    width: 36, height: 36, borderRadius: 10, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
});