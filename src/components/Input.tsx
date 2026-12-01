import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, TextInputProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, font, spacing } from '../theme';

type Props = TextInputProps & { label: string; error?: string; secure?: boolean };

export default function Input({ label, error, secure, ...rest }: Props) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(!!secure);
  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.box, focused && styles.focused, !!error && styles.errorBox]}>
        <TextInput
          {...rest}
          secureTextEntry={hidden}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholderTextColor={colors.muted}
          style={styles.input}
        />
        {secure && (
          <Pressable onPress={() => setHidden(!hidden)} hitSlop={8}>
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={20} color={colors.muted} />
          </Pressable>
        )}
      </View>
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '700', color: colors.text, marginBottom: spacing.sm },
  box: {
    height: 52, borderRadius: radius.input, borderWidth: 1.5, borderColor: '#EDEFF7',
    backgroundColor: '#F4F5FA', flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md,
  },
  focused: { borderColor: colors.primary, backgroundColor: '#FFFFFF' },
  errorBox: { borderColor: colors.danger },
  input: { flex: 1, fontSize: 14, color: colors.text },
  error: { color: colors.danger, fontSize: font.caption, marginTop: spacing.xs },
});