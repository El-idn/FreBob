import { ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { BobAvatar } from '@/src/components/brand/BobAvatar';
import { useBreakpoint } from '@/src/hooks/useBreakpoint';
import {
  colors,
  contentPadding,
  MAX_CONTENT_WIDTH,
  radii,
  spacing,
  typography,
} from '@/src/theme';

type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export function Enter({
  children,
  delay = 0,
  style,
}: {
  children: ReactNode;
  delay?: number;
  style?: ViewStyle;
}) {
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(380)} style={style}>
      {children}
    </Animated.View>
  );
}

export function EnterFade({
  children,
  delay = 0,
  style,
}: {
  children: ReactNode;
  delay?: number;
  style?: ViewStyle;
}) {
  return (
    <Animated.View entering={FadeIn.delay(delay).duration(420)} style={style}>
      {children}
    </Animated.View>
  );
}

export function EnterUp({
  children,
  delay = 0,
  style,
}: {
  children: ReactNode;
  delay?: number;
  style?: ViewStyle;
}) {
  return (
    <Animated.View entering={FadeInUp.delay(delay).duration(360)} style={style}>
      {children}
    </Animated.View>
  );
}

export function PageCanvas({
  children,
  scroll = true,
  style,
  edges = ['top', 'left', 'right'],
  atmosphere = true,
}: {
  children: ReactNode;
  scroll?: boolean;
  style?: ViewStyle;
  edges?: ('top' | 'right' | 'bottom' | 'left')[];
  atmosphere?: boolean;
}) {
  const { isLarge } = useBreakpoint();
  const pad = contentPadding(isLarge);

  const inner = (
    <View
      style={[
        styles.canvasInner,
        pad,
        {
          maxWidth: MAX_CONTENT_WIDTH,
          width: '100%',
          paddingBottom: isLarge ? spacing.xxl : spacing.xxl + 72,
        },
        style,
      ]}>
      {children}
    </View>
  );

  const body = scroll ? (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      {inner}
    </ScrollView>
  ) : (
    <View style={styles.fill}>{inner}</View>
  );

  return (
    <SafeAreaView style={styles.canvas} edges={edges}>
      {atmosphere ? (
        <View pointerEvents="none" style={styles.atmosphere}>
          <View style={styles.orbPurple} />
          <View style={styles.orbOrange} />
        </View>
      ) : null}
      {body}
    </SafeAreaView>
  );
}

export function SurfaceHeader({
  eyebrow,
  title,
  subtitle,
  right,
  brand = false,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  right?: ReactNode;
  /** Compact Bob mark above the title for in-app pages. */
  brand?: boolean;
}) {
  const { isLarge } = useBreakpoint();
  const showEyebrow = Boolean(eyebrow && eyebrow.trim().toLowerCase() !== title.trim().toLowerCase());

  return (
    <View style={styles.header}>
      <View style={{ flex: 1, minWidth: 0 }}>
        {brand ? (
          <View style={styles.brandMark}>
            <BobAvatar size="xs" />
            {showEyebrow ? <Text style={typography.eyebrow}>{eyebrow}</Text> : null}
          </View>
        ) : showEyebrow ? (
          <Text style={typography.eyebrow}>{eyebrow}</Text>
        ) : null}
        <Text
          style={[typography.title, isLarge && { fontSize: 32, lineHeight: 40 }]}
          numberOfLines={2}>
          {title}
        </Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function Panel({
  children,
  style,
  padded = true,
}: {
  children: ReactNode;
  style?: ViewStyle;
  padded?: boolean;
}) {
  return (
    <View style={[styles.panel, padded && styles.panelPadded, style]}>{children}</View>
  );
}

export function ListRow({
  title,
  subtitle,
  left,
  right,
  onPress,
  last,
}: {
  title: string;
  subtitle?: string;
  left?: ReactNode;
  right?: ReactNode;
  onPress?: () => void;
  last?: boolean;
}) {
  const content = (
    <View style={[styles.listRow, last && styles.listRowLast]}>
      {left}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.listRowTitle} numberOfLines={2}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.listRowSub} numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
      {onPress ? (
        <Ionicons name="chevron-forward" size={16} color={colors.textSubtle} />
      ) : null}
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

export function SearchField({
  value,
  onChangeText,
  placeholder,
}: {
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
}) {
  return (
    <View style={styles.searchWrap}>
      <Ionicons name="search-outline" size={18} color={colors.primary} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder ?? 'Search…'}
        placeholderTextColor={colors.textSubtle}
        style={styles.searchInput}
      />
    </View>
  );
}

export function SectionLabel({
  children,
  right,
}: {
  children: ReactNode;
  right?: ReactNode;
}) {
  return (
    <View style={styles.sectionLabel}>
      <Text style={styles.sectionLabelText}>{children}</Text>
      {right}
    </View>
  );
}

export function MetricCard({
  label,
  value,
  sub,
  tone = 'default',
  icon,
  onPress,
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: 'default' | 'success' | 'accent' | 'primary';
  icon?: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
}) {
  const { isLarge, isNarrow } = useBreakpoint();
  const cardWidth = isNarrow ? '100%' : isLarge ? '23.5%' : '48%';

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
          tone === 'success' && { color: colors.success },
          tone === 'accent' && { color: colors.accent },
          tone === 'primary' && { color: colors.primary },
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

export function StatusBadge({
  children,
  tone = 'neutral',
}: {
  children: ReactNode;
  tone?: Tone;
}) {
  return (
    <View style={[styles.badge, styles[`badge_${tone}`]]}>
      <Text style={[styles.badgeText, styles[`badgeText_${tone}`]]}>{children}</Text>
    </View>
  );
}

export function PeriodTabs<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <View style={styles.tabs}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            style={[styles.tab, active && styles.tabActive]}>
            <Text style={[styles.tabText, active && styles.tabTextActive]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function DashEmptyState({
  title,
  description,
  action,
  icon = 'notifications-outline',
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={28} color={colors.primary} />
      </View>
      <Text style={typography.subtitle}>{title}</Text>
      {description ? <Text style={styles.emptyBody}>{description}</Text> : null}
      {action}
    </View>
  );
}

export function QuickActionCard({
  icon,
  label,
  hint,
  primary,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  hint?: string;
  primary?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.quick, primary && styles.quickPrimary]}>
      <View style={[styles.quickIcon, primary && styles.quickIconPrimary]}>
        <Ionicons name={icon} size={20} color={primary ? colors.white : colors.primary} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.quickLabel} numberOfLines={1}>
          {label}
        </Text>
        {hint ? (
          <Text style={styles.quickHint} numberOfLines={1}>
            {hint}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

export function ActivityRow({
  icon,
  title,
  time,
  amount,
  amountColor,
  badge,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  time?: string;
  amount?: string;
  amountColor?: string;
  badge?: ReactNode;
}) {
  return (
    <View style={styles.activity}>
      <View style={styles.activityIcon}>
        <Ionicons name={icon} size={16} color={colors.primary} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.activityTitle} numberOfLines={2}>
          {title}
        </Text>
        {time ? <Text style={styles.activityTime}>{time}</Text> : null}
      </View>
      <View style={{ alignItems: 'flex-end', gap: 4 }}>
        {amount ? (
          <Text style={[styles.activityAmount, amountColor ? { color: amountColor } : null]}>
            {amount}
          </Text>
        ) : null}
        {badge}
      </View>
    </View>
  );
}

export function RecordSourceCard({
  title,
  description,
  status,
  icon,
  onPress,
  disabled,
}: {
  title: string;
  description: string;
  status?: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  disabled?: boolean;
}) {
  const { isLarge } = useBreakpoint();
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.sourceCard,
        { width: isLarge ? '48.5%' : '100%' },
        disabled && { opacity: 0.55 },
      ]}>
      <View style={styles.sourceIcon}>
        <Ionicons name={icon} size={22} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <View style={styles.sourceTitleRow}>
          <Text style={styles.sourceTitle}>{title}</Text>
          {status ? (
            <StatusBadge tone={status === 'Available' ? 'success' : 'neutral'}>{status}</StatusBadge>
          ) : null}
        </View>
        <Text style={styles.sourceDesc}>{description}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  canvas: { flex: 1, backgroundColor: colors.background },
  fill: { flex: 1 },
  scrollContent: { flexGrow: 1, alignItems: 'center' },
  canvasInner: { gap: spacing.md, alignSelf: 'center' },
  atmosphere: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  orbPurple: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    top: -60,
    right: -70,
    backgroundColor: 'rgba(75, 31, 166, 0.1)',
  },
  orbOrange: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    top: 180,
    left: -50,
    backgroundColor: 'rgba(247, 147, 30, 0.1)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  brandMark: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  subtitle: { ...typography.body, color: colors.textMuted, marginTop: 4 },
  panel: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.2)',
    shadowColor: colors.primary,
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
    overflow: 'hidden',
  },
  panelPadded: { padding: spacing.md },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(75, 31, 166, 0.12)',
  },
  listRowLast: { borderBottomWidth: 0 },
  listRowTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  listRowSub: { ...typography.caption, marginTop: 2, color: colors.textMuted },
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
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: radii.full,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.22)',
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 4,
    shadowColor: colors.primary,
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
    paddingVertical: 10,
  },
  sectionLabel: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  sectionLabelText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.primary,
    opacity: 0.45,
  },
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
  tabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: 'rgba(75, 31, 166, 0.06)',
    borderRadius: radii.full,
    padding: 4,
    gap: 4,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: 'rgba(75, 31, 166, 0.12)',
  },
  tab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radii.full },
  tabActive: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(75, 31, 166, 0.2)',
    shadowColor: colors.primary,
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  tabText: { fontSize: 13, fontWeight: '600', color: colors.textMuted },
  tabTextActive: { color: colors.primary, fontWeight: '700' },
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
  quick: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radii.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.2)',
    backgroundColor: colors.surface,
    padding: spacing.md,
    minHeight: 72,
    shadowColor: colors.primary,
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  quickPrimary: {
    borderColor: 'rgba(75, 31, 166, 0.35)',
    backgroundColor: colors.secondary,
  },
  quickIcon: {
    width: 40,
    height: 40,
    borderRadius: radii.sm,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickIconPrimary: { backgroundColor: colors.primary },
  quickLabel: { fontWeight: '700', color: colors.text, fontSize: 15 },
  quickHint: { ...typography.caption, marginTop: 2 },
  activity: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(75, 31, 166, 0.12)',
  },
  activityIcon: {
    width: 36,
    height: 36,
    borderRadius: radii.sm,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityTitle: { fontSize: 14, color: colors.text },
  activityTime: { ...typography.caption, marginTop: 2 },
  activityAmount: { fontSize: 14, fontWeight: '700', color: colors.text },
  sourceCard: {
    flexDirection: 'row',
    gap: spacing.md,
    borderRadius: radii.xl,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.2)',
    backgroundColor: colors.surface,
    padding: spacing.md,
    marginBottom: spacing.sm,
    shadowColor: colors.primary,
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  sourceIcon: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(75, 31, 166, 0.14)',
  },
  sourceTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 4,
  },
  sourceTitle: { fontWeight: '700', fontSize: 16, color: colors.text, flex: 1 },
  sourceDesc: { ...typography.caption, color: colors.textMuted },
});
