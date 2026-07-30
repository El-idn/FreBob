import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii, spacing, typography } from '@/src/theme';

export function EmptyState({
  title,
  description,
  body,
  action,
  icon = 'notifications-outline',
}: {
  title: string;
  description?: string;
  /** Alias for description (legacy EmptyState prop). */
  body?: string;
  action?: ReactNode;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  const copy = description ?? body;
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={28} color={colors.primary} />
      </View>
      <Text style={typography.subtitle}>{title}</Text>
      {copy ? <Text style={styles.emptyBody}>{copy}</Text> : null}
      {action}
    </View>
  );
}

/** @deprecated Use EmptyState */
export const DashEmptyState = EmptyState;

const styles = StyleSheet.create({
  empty: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.16)',
    paddingHorizontal: spacing.lg,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.18)',
  },
  emptyBody: { ...typography.body, color: colors.textMuted, textAlign: 'center' },
});
