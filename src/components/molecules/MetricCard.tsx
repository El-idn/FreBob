import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useBreakpoint } from '@/src/hooks/useBreakpoint';
import { colors, radii, spacing, typography } from '@/src/theme';

export function MetricCard({
  label,
  value,
  sub,
  tone = 'default',
  icon,
  onPress,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: 'default' | 'success' | 'accent' | 'primary';
  icon?: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  /** Legacy MetricTile prop — maps to primary tone. */
  accent?: boolean;
}) {
  const { isLarge, isNarrow } = useBreakpoint();
  const cardWidth = isNarrow ? '100%' : isLarge ? '23.5%' : '48%';
  const resolvedTone = accent ? 'primary' : tone;

  const inner = (
    <>
      <View style={styles.metricTop}>
        <Text style={styles.metricLabel}>{label}</Text>
        {icon ? (
          <View style={styles.metricIcon}>
            <Ionicons name={icon} size={16} color={colors.primary} />
          </View>
        ) : null}
      </View>
      <Text
        style={[
          styles.metricValue,
          resolvedTone === 'success' && { color: colors.success },
          resolvedTone === 'accent' && { color: colors.accent },
          resolvedTone === 'primary' && { color: colors.primary },
        ]}>
        {value}
      </Text>
      {sub ? <Text style={styles.metricSub}>{sub}</Text> : null}
    </>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} style={{ width: cardWidth as `${number}%` | '100%' }}>
        <View style={[styles.metric, { width: '100%' }]}>{inner}</View>
      </Pressable>
    );
  }
  return <View style={[styles.metric, { width: cardWidth }]}>{inner}</View>;
}

/** @deprecated Use MetricCard */
export const MetricTile = MetricCard;

const styles = StyleSheet.create({
  metric: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.22)',
    padding: spacing.md,
    gap: 8,
    marginBottom: spacing.sm,
    shadowColor: colors.primary,
    shadowOpacity: 0.14,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  metricTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  metricLabel: { ...typography.caption, color: colors.textMuted },
  metricIcon: {
    width: 32,
    height: 32,
    borderRadius: radii.sm,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(75, 31, 166, 0.16)',
  },
  metricValue: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.5,
  },
  metricSub: { ...typography.caption },
});
