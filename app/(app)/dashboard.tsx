import { router } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { BobAvatar } from '@/src/components/brand/BobAvatar';
import { Wordmark } from '@/src/components/brand/Wordmark';
import {
  ActivityRow,
  PageCanvas,
  SectionLabel,
  StatusBadge,
} from '@/src/components/dash';
import { useBreakpoint } from '@/src/hooks/useBreakpoint';
import { isApiEnabled } from '@/src/lib/api';
import { formatNaira, isToday } from '@/src/lib/money';
import { useAppStore } from '@/src/store/appStore';
import { colors, radii, spacing, typography } from '@/src/theme';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function DashboardScreen() {
  const { isLarge } = useBreakpoint();
  const user = useAppStore((s) => s.user);
  const business = useAppStore((s) => s.business);
  const orders = useAppStore((s) => s.orders);
  const products = useAppStore((s) => s.products);
  const customers = useAppStore((s) => s.customers);
  const notifications = useAppStore((s) => s.notifications);
  const syncFromApi = useAppStore((s) => s.syncFromApi);

  useEffect(() => {
    if (isApiEnabled()) {
      void syncFromApi().catch(() => {
        /* keep local seed if API unreachable */
      });
    }
  }, [syncFromApi]);

  const metrics = useMemo(() => {
    const todays = orders.filter((o) => isToday(o.createdAt) && o.orderStatus !== 'cancelled');
    const owingCustomers = customers.filter((c) => c.balanceOwed > 0);
    return {
      sales: todays.reduce((s, o) => s + o.total, 0),
      received: todays.reduce((s, o) => s + o.amountPaid, 0),
      outstanding: owingCustomers.reduce((s, c) => s + c.balanceOwed, 0),
      owingCount: owingCustomers.length,
      pending: orders.filter((o) => o.paymentStatus !== 'paid' && o.orderStatus !== 'cancelled')
        .length,
      ordersToday: todays.length,
      lowStock: products.filter((p) => p.available <= p.lowStockThreshold),
    };
  }, [orders, products, customers]);

  const firstName = user?.name?.split(' ')[0] ?? 'there';
  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const unread = notifications.filter((n) => !n.read).length;
  const recent = orders.slice(0, 5);

  return (
    <PageCanvas>
      <Animated.View entering={FadeIn.duration(420)} style={styles.topBar}>
        <View style={styles.brandRow}>
          <BobAvatar size="xs" />
          <Wordmark size={isLarge ? 22 : 18} />
        </View>
        <View style={styles.headerActions}>
          <Pressable
            onPress={() => router.push('/(app)/notifications')}
            style={styles.iconBtn}
            accessibilityLabel="Notifications">
            <Ionicons name="notifications-outline" size={18} color={colors.primary} />
            {unread > 0 ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unread}</Text>
              </View>
            ) : null}
          </Pressable>
          <Pressable onPress={() => router.push('/(app)/profile')} style={styles.avatar}>
            <Text style={styles.avatarText}>{firstName.slice(0, 1).toUpperCase()}</Text>
          </Pressable>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(60).duration(420)} style={styles.welcome}>
        <Text style={styles.dateLine}>{today}</Text>
        <Text
          style={[styles.hello, isLarge && styles.helloLarge]}
          numberOfLines={2}>
          {greeting()}, {firstName}
        </Text>
        <Text style={styles.biz} numberOfLines={1}>
          {business?.name ?? 'Your business'}
          {business?.category ? ` · ${business.category}` : ''}
        </Text>
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(120).duration(480)}>
        <LinearGradient
          colors={['#5A2ABF', '#4B1FA6', '#3A1685']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}>
          <View style={styles.heroOrb} />
          <View style={styles.heroTop}>
            <View>
              <Text style={styles.heroEyebrow}>Today’s sales</Text>
              <Text style={styles.heroValue}>{formatNaira(metrics.sales)}</Text>
              <Text style={styles.heroMeta}>
                {metrics.ordersToday} order{metrics.ordersToday === 1 ? '' : 's'} ·{' '}
                {formatNaira(metrics.received)} received
              </Text>
            </View>
            <View style={styles.heroBob}>
              <BobAvatar size="md" />
            </View>
          </View>
          <Text style={styles.heroHint}>
            {metrics.pending > 0
              ? `${metrics.pending} order${metrics.pending === 1 ? '' : 's'} still need attention.`
              : 'Books look clear — capture the next sale when you are ready.'}
          </Text>
          <View style={styles.heroActions}>
            <Pressable
              style={styles.heroPrimary}
              onPress={() => router.push('/(app)/add-record')}>
              <Ionicons name="add" size={18} color={colors.primary} />
              <Text style={styles.heroPrimaryText}>Capture sale</Text>
            </Pressable>
            <Pressable
              style={styles.heroSecondary}
              onPress={() => router.push('/(app)/ai-assistant')}>
              <Text style={styles.heroSecondaryText}>Ask Bob</Text>
              <Ionicons name="arrow-forward" size={16} color={colors.white} />
            </Pressable>
          </View>
        </LinearGradient>
      </Animated.View>

      <Animated.View
        entering={FadeInUp.delay(180).duration(420)}
        style={[styles.kpiRow, isLarge && styles.kpiRowLarge]}>
        <KpiPill
          label="Received"
          value={formatNaira(metrics.received)}
          onPress={() => router.push('/(app)/reports')}
        />
        <KpiPill
          label="Outstanding"
          value={formatNaira(metrics.outstanding)}
          hint={metrics.owingCount ? `${metrics.owingCount} owing` : undefined}
          accent
          onPress={() => router.push('/(app)/orders')}
        />
        <KpiPill
          label="Pending"
          value={String(metrics.pending)}
          hint="orders"
          onPress={() => router.push('/(app)/orders')}
        />
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(220).duration(420)}>
        <SectionLabel>Shortcuts</SectionLabel>
        <View style={[styles.actions, isLarge && styles.actionsLarge]}>
          <Shortcut
            icon="add-circle-outline"
            label="Add record"
            onPress={() => router.push('/(app)/add-record')}
            primary
          />
          <Shortcut
            icon="scan-outline"
            label="Scanner"
            onPress={() => router.push('/(app)/scanner')}
          />
          <Shortcut
            icon="people-outline"
            label="Customers"
            onPress={() => router.push('/(app)/customers')}
          />
          <Shortcut
            icon="cube-outline"
            label="Inventory"
            onPress={() => router.push('/(app)/inventory')}
          />
        </View>
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(260).duration(420)}>
        <SectionLabel
          right={
            <Pressable onPress={() => router.push('/(app)/inventory')}>
              <Text style={styles.link}>Inventory</Text>
            </Pressable>
          }>
          Stock watch
        </SectionLabel>
        <View style={styles.panel}>
          {metrics.lowStock.length === 0 ? (
            <View style={styles.emptyRow}>
              <View style={styles.emptyIcon}>
                <Ionicons name="checkmark-circle" size={20} color={colors.success} />
              </View>
              <Text style={styles.muted}>Inventory looks healthy right now.</Text>
            </View>
          ) : (
            metrics.lowStock.map((p, i) => (
              <View
                key={p.id}
                style={[styles.stockRow, i === metrics.lowStock.length - 1 && styles.rowLast]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowTitle}>
                    {p.name}
                    {p.variant ? ` · ${p.variant}` : ''}
                  </Text>
                  <Text style={styles.rowMeta}>
                    {p.available} left · reorder at {p.lowStockThreshold}
                  </Text>
                </View>
                <StatusBadge tone={p.available === 0 ? 'danger' : 'warning'}>
                  {p.available === 0 ? 'Out' : 'Low'}
                </StatusBadge>
              </View>
            ))
          )}
        </View>
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(300).duration(420)}>
        <SectionLabel
          right={
            <Pressable onPress={() => router.push('/(app)/orders')}>
              <Text style={styles.link}>All orders</Text>
            </Pressable>
          }>
          Recent activity
        </SectionLabel>
        <View style={styles.panel}>
          {recent.length === 0 ? (
            <View style={styles.emptyRow}>
              <View style={styles.emptyIcon}>
                <Ionicons name="receipt-outline" size={20} color={colors.primary} />
              </View>
              <Text style={styles.muted}>No orders yet. Capture a chat to start.</Text>
            </View>
          ) : (
            recent.map((o, i) => (
              <Pressable
                key={o.id}
                onPress={() =>
                  router.push({ pathname: '/(app)/order/[id]', params: { id: o.id } })
                }
                style={i === recent.length - 1 ? styles.rowLast : undefined}>
                <ActivityRow
                  icon="receipt-outline"
                  title={`${o.customerName} · ${o.items[0]?.productName ?? 'Order'}`}
                  time={o.source}
                  amount={formatNaira(o.amountPaid || o.total)}
                  amountColor={o.paymentStatus === 'paid' ? colors.success : colors.accent}
                  badge={
                    <StatusBadge tone={o.paymentStatus === 'paid' ? 'success' : 'warning'}>
                      {o.paymentStatus.replace('_', ' ')}
                    </StatusBadge>
                  }
                />
              </Pressable>
            ))
          )}
        </View>
      </Animated.View>
    </PageCanvas>
  );
}

function KpiPill({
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
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.kpi, pressed && styles.kpiPressed]}>
      <Text style={styles.kpiLabel}>{label}</Text>
      <Text style={[styles.kpiValue, accent && { color: colors.accentDark }]} numberOfLines={1}>
        {value}
      </Text>
      {hint ? <Text style={styles.kpiHint}>{hint}</Text> : null}
    </Pressable>
  );
}

function Shortcut({
  icon,
  label,
  onPress,
  primary,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  primary?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.shortcut,
        primary && styles.shortcutPrimary,
        pressed && styles.shortcutPressed,
      ]}>
      <View style={[styles.shortcutIcon, primary && styles.shortcutIconPrimary]}>
        <Ionicons name={icon} size={18} color={primary ? colors.white : colors.primary} />
      </View>
      <Text style={[styles.shortcutLabel, primary && styles.shortcutLabelPrimary]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.2)',
    shadowColor: colors.primary,
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: colors.white,
  },
  badgeText: { color: colors.white, fontSize: 9, fontWeight: '800' },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.5)',
    shadowColor: colors.primary,
    shadowOpacity: 0.28,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  avatarText: { color: colors.white, fontWeight: '800' },
  welcome: { gap: 4, marginBottom: 4 },
  dateLine: {
    ...typography.eyebrow,
    opacity: 0.55,
  },
  hello: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.7,
    lineHeight: 34,
  },
  helloLarge: { fontSize: 34, lineHeight: 40 },
  biz: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  hero: {
    borderRadius: radii.xxl,
    padding: spacing.lg,
    gap: spacing.md,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.18)',
    shadowColor: '#2A0F66',
    shadowOpacity: 0.35,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  heroOrb: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    right: -36,
    top: -48,
    backgroundColor: 'rgba(247, 147, 30, 0.22)',
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  heroEyebrow: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  heroValue: {
    color: colors.white,
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -1,
    lineHeight: 40,
  },
  heroMeta: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 13,
    marginTop: 6,
    fontWeight: '500',
  },
  heroBob: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 999,
    padding: 4,
    borderWidth: 1.5,
    borderColor: 'rgba(247, 147, 30, 0.55)',
  },
  heroHint: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  heroActions: { flexDirection: 'row', gap: 10 },
  heroPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.white,
    borderRadius: radii.full,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  heroPrimaryText: { color: colors.primary, fontWeight: '800', fontSize: 14 },
  heroSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: radii.full,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  heroSecondaryText: { color: colors.white, fontWeight: '700', fontSize: 14 },
  kpiRow: { flexDirection: 'row', gap: 10 },
  kpiRowLarge: { maxWidth: 720 },
  kpi: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.18)',
    paddingVertical: 12,
    paddingHorizontal: 12,
    gap: 4,
    shadowColor: colors.primary,
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  kpiPressed: { opacity: 0.9, transform: [{ scale: 0.98 }] },
  kpiLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  kpiValue: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.3,
  },
  kpiHint: { fontSize: 11, color: colors.textSubtle, fontWeight: '500' },
  actions: { flexDirection: 'row', gap: 10 },
  actionsLarge: { maxWidth: 640 },
  shortcut: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.16)',
    paddingVertical: 14,
    paddingHorizontal: 8,
    shadowColor: colors.primary,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  shortcutPrimary: {
    borderColor: 'rgba(75, 31, 166, 0.35)',
    backgroundColor: colors.secondary,
  },
  shortcutPressed: { opacity: 0.88 },
  shortcutIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(75, 31, 166, 0.14)',
  },
  shortcutIconPrimary: {
    backgroundColor: colors.primary,
    borderColor: 'transparent',
  },
  shortcutLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  shortcutLabelPrimary: { color: colors.primary },
  link: { color: colors.accent, fontWeight: '700', fontSize: 13 },
  panel: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.18)',
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    shadowColor: colors.primary,
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  emptyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: spacing.md,
  },
  emptyIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  muted: { ...typography.body, color: colors.textMuted, flex: 1 },
  stockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(75, 31, 166, 0.1)',
  },
  rowLast: { borderBottomWidth: 0 },
  rowTitle: { ...typography.label, color: colors.text },
  rowMeta: { ...typography.caption, marginTop: 2 },
});
