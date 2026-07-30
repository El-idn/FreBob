import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, radii, spacing } from '@/src/theme';

type Tone = 'filled' | 'soft';

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  tone?: Tone;
  style?: ViewStyle;
};

/** Selectable pill. `filled` = solid primary when on; `soft` = tinted outline when on. */
export function ChoiceChip({
  label,
  selected = false,
  onPress,
  tone = 'filled',
  style,
}: ChipProps) {
  const on = selected;
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        tone === 'soft' && styles.chipSoft,
        on && (tone === 'filled' ? styles.chipOnFilled : styles.chipOnSoft),
        style,
      ]}>
      <Text
        style={[
          styles.chipText,
          on && (tone === 'filled' ? styles.chipTextOnFilled : styles.chipTextOnSoft),
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function ChipGroup({
  children,
  style,
}: {
  children: ReactNode;
  style?: ViewStyle;
}) {
  return <View style={[styles.group, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.2)',
    borderRadius: radii.full,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: colors.surface,
  },
  chipSoft: {
    borderWidth: 1,
    borderColor: 'rgba(75, 31, 166, 0.12)',
  },
  chipOnFilled: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipOnSoft: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(75, 31, 166, 0.08)',
  },
  chipText: {
    fontWeight: '700',
    color: colors.text,
    fontSize: 13,
  },
  chipTextOnFilled: {
    color: colors.white,
  },
  chipTextOnSoft: {
    color: colors.primary,
  },
});
