import { ReactNode } from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, radii, spacing } from '@/src/theme';

type HeroPillTone = 'glass' | 'accent' | 'warn';

export function HeroPill({
  label,
  value,
  tone = 'glass',
}: {
  label: string;
  value: string;
  tone?: HeroPillTone;
}) {
  const dark = tone === 'accent' || tone === 'warn';
  return (
    <View
      style={[
        styles.pill,
        tone === 'accent' && styles.pillAccent,
        tone === 'warn' && styles.pillWarn,
      ]}>
      <Text style={[styles.pillLabel, dark && styles.pillLabelDark]}>{label}</Text>
      <Text style={[styles.pillValue, dark && styles.pillValueDark]}>{value}</Text>
    </View>
  );
}

export function HeroPillRow({ children }: { children: ReactNode }) {
  return <View style={styles.pillRow}>{children}</View>;
}

export function GradientMetricHero({
  eyebrow,
  value,
  meta,
  children,
  style,
  topRight,
}: {
  eyebrow: string;
  value: string;
  meta?: string;
  children?: ReactNode;
  style?: ViewStyle;
  topRight?: ReactNode;
}) {
  return (
    <LinearGradient
      colors={['#5A2ABF', '#4B1FA6', '#3A1685']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.hero, style]}>
      <View style={styles.orb} />
      {topRight ? <View style={styles.topRight}>{topRight}</View> : null}
      <Text style={styles.eyebrow}>{eyebrow}</Text>
      <Text style={styles.value}>{value}</Text>
      {meta ? <Text style={styles.meta}>{meta}</Text> : null}
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: radii.xxl,
    padding: spacing.lg,
    overflow: 'hidden',
    gap: 6,
    shadowColor: colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  orb: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    top: -40,
    right: -30,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  topRight: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    zIndex: 1,
  },
  eyebrow: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  value: {
    color: colors.white,
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  meta: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    fontWeight: '400',
    marginTop: 2,
  },
  pillRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  pill: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 2,
  },
  pillAccent: {
    backgroundColor: colors.accentLight,
    borderColor: 'rgba(247, 147, 30, 0.45)',
  },
  pillWarn: {
    backgroundColor: colors.accentLight,
    borderColor: 'rgba(247, 147, 30, 0.45)',
  },
  pillLabel: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 11,
    fontWeight: '600',
  },
  pillLabelDark: { color: colors.accentDark },
  pillValue: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  pillValueDark: { color: colors.accentDark },
});
