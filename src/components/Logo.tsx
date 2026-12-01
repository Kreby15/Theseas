import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme';

export default function Logo() {
  return (
    <View style={styles.row}>
      <View style={styles.mark}>
        <MaterialCommunityIcons name="book-open-page-variant-outline" size={16} color="#fff" />
      </View>
      <Text style={styles.word}>theseas</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  mark: {
    width: 28, height: 28, borderRadius: 8, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center', marginRight: 8,
  },
  word: { fontSize: 18, fontWeight: '700', color: colors.primary },
});