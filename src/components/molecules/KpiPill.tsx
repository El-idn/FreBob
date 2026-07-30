import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, typography } from '@/src/theme';

export function KpiPill({
  label,
  value,
  hint,
  accent,
  onPress,
}: {
  label: string;
  value: string;
  hint?: string;
  accent?: boolean;
  onPress?: () => void;
}) {
  const body = (
    <View style={[styles.kpi, onPress && styles.kpiPressable]}>
      <Text style={styles.kpiLabel}>{label}</Text>
      <Text style={[styles.kpiValue, accent && { color: colors.accentDark }]} numberOfLines={1}>
        {value}
      </Text>
      {hint ? <Text style={styles.kpiHint}>{hint}</Text> : null}
    </View>
  );
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => pressed && { opacity: 0.88 }}>
        {body}
      </Pressable>
    );
  }
  return body;
}

export function KpiPillRow({ children }: { children: ReactNode }) {
  return <View style={styles.kpiRow}>{children}</View>;
}

const styles = StyleSheet.create({
  kpiRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  kpi: {
    minWidth: '46%',
    flexGrow: 1,
    flexBasis: '46%',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.2)',
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 2,
    shadowColor: colors.primary,
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  kpiPressable: {},
  kpiLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  kpiValue: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: -0.3,
  },
  kpiHint: { ...typography.caption, marginTop: 2 },
});
