import { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { colors, radii, spacing, typography } from '@/src/theme';

export function SectionHeader({
  title,
  actionLabel,
  onAction,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={styles.action}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function SurfaceHeader({
  eyebrow,
  title,
  subtitle,
  right,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  right?: ReactNode;
}) {
  return (
    <View style={styles.surfaceHeader}>
      <View style={{ flex: 1, gap: 4 }}>
        {eyebrow ? <Text style={typography.eyebrow}>{eyebrow}</Text> : null}
        <Text style={typography.title}>{title}</Text>
        {subtitle ? <Text style={styles.surfaceSub}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function MetricTile({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <View style={[styles.metric, accent && styles.metricAccent]}>
      <Text style={[styles.metricLabel, accent && styles.metricLabelAccent]}>{label}</Text>
      <Text style={[styles.metricValue, accent && styles.metricValueAccent]}>{value}</Text>
    </View>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.empty}>
      <Text style={typography.subtitle}>{title}</Text>
      <Text style={styles.emptyBody}>{body}</Text>
      {action}
    </View>
  );
}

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

export function LoadingBlock({ label = 'Working…' }: { label?: string }) {
  return (
    <View style={styles.loading}>
      <ActivityIndicator color={colors.accent} size="large" />
      <Text style={styles.loadingText}>{label}</Text>
    </View>
  );
}

export function StatusPill({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: 'success' | 'warning' | 'danger' | 'neutral' | 'info';
}) {
  return (
    <View style={[styles.pill, styles[`pill_${tone}` as const]]}>
      <Text style={[styles.pillText, styles[`pillText_${tone}` as const]]}>{label}</Text>
    </View>
  );
}

export function ListRow({
  title,
  subtitle,
  right,
  onPress,
  style,
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
}) {
  const content = (
    <View style={[styles.row, style]}>
      <View style={styles.rowMain}>
        <Text style={typography.label}>{title}</Text>
        {subtitle ? <Text style={typography.caption}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => pressed && { opacity: 0.85 }}>
        {content}
      </Pressable>
    );
  }
  return content;
}

const styles = StyleSheet.create({
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.primary,
    opacity: 0.45,
  },
  action: {
    color: colors.accent,
    fontWeight: '700',
    fontSize: 14,
  },
  surfaceHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  surfaceSub: {
    ...typography.body,
    color: colors.textMuted,
  },
  metric: {
    flexGrow: 1,
    width: '47%',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.secondary,
    padding: spacing.md,
    gap: 6,
  },
  metricAccent: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  metricLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  metricLabelAccent: {
    color: 'rgba(255,255,255,0.75)',
  },
  metricValue: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: -0.4,
  },
  metricValueAccent: {
    color: colors.white,
  },
  empty: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  emptyBody: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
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
  loading: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.md,
  },
  loadingText: {
    ...typography.body,
    color: colors.textMuted,
  },
  pill: {
    borderRadius: radii.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  pill_success: { backgroundColor: '#D8F3E4' },
  pill_warning: { backgroundColor: colors.accentLight },
  pill_danger: { backgroundColor: '#F8D7D4' },
  pill_neutral: { backgroundColor: colors.secondary },
  pill_info: { backgroundColor: '#DBEAFE' },
  pillText: { fontSize: 12, fontWeight: '700' },
  pillText_success: { color: colors.success },
  pillText_warning: { color: '#8A4B00' },
  pillText_danger: { color: colors.danger },
  pillText_neutral: { color: colors.secondaryForeground },
  pillText_info: { color: colors.info },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowMain: {
    flex: 1,
    gap: 2,
  },
});
