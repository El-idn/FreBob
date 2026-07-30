import { ReactNode } from 'react';
import {
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
} from 'react-native';
import { colors, radii, spacing, typography } from '@/src/theme';

export function Field({
  label,
  hint,
  error,
  labelStyle,
  ...props
}: TextInputProps & {
  label: string;
  hint?: string;
  error?: string;
  labelStyle?: StyleProp<TextStyle>;
}) {
  return (
    <View style={styles.field}>
      <Text style={[typography.label, labelStyle]}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.textSubtle}
        {...props}
        style={[styles.input, props.style]}
      />
      {hint ? <Text style={typography.caption}>{hint}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    minHeight: 48,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.white,
  },
  error: {
    color: colors.danger,
    fontSize: 13,
  },
});
