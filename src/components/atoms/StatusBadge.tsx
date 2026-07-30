import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radii } from '@/src/theme';

type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export function StatusBadge({
  children,
  tone = 'neutral',
  label,
}: {
  children?: ReactNode;
  /** Alias for children — supports StatusPill-style call sites. */
  label?: string;
  tone?: Tone;
}) {
  const content = children ?? label;
  return (
    <View style={[styles.badge, styles[`badge_${tone}`]]}>
      <Text style={[styles.badgeText, styles[`badgeText_${tone}`]]}>{content}</Text>
    </View>
  );
}

/** @deprecated Use StatusBadge */
export const StatusPill = StatusBadge;

const styles = StyleSheet.create({
  badge: {
    borderRadius: radii.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  badge_success: { backgroundColor: 'rgba(47, 158, 109, 0.14)' },
  badge_warning: { backgroundColor: 'rgba(247, 147, 30, 0.15)' },
  badge_danger: { backgroundColor: 'rgba(229, 72, 77, 0.1)' },
  badge_info: { backgroundColor: 'rgba(59, 130, 246, 0.14)' },
  badge_neutral: { backgroundColor: colors.surfaceMuted },
  badgeText: { fontSize: 11, fontWeight: '600' },
  badgeText_success: { color: colors.success },
  badgeText_warning: { color: '#8A4B00' },
  badgeText_danger: { color: colors.danger },
  badgeText_info: { color: colors.info },
  badgeText_neutral: { color: colors.textMuted },
});
