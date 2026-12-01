import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';

export default function SelectCheck({ on, disabled }: { on: boolean; disabled?: boolean }) {
  return (
    <View style={[styles.box, on && styles.on, disabled && { opacity: 0.35 }]}>
      {on && <Ionicons name="checkmark" size={14} color="#fff" />}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#B9BED6',
    backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center',
  },
  on: { backgroundColor: colors.primary, borderColor: colors.primary },
});