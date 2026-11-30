import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { Easing, FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { BobAvatar } from '@/src/components/organisms/BobAvatar';
import { Wordmark } from '@/src/components/organisms/Wordmark';
import { SectionLabel, StatusBadge } from '@/src/components/atoms';
import {
  ActivityRow,
  GradientMetricHero,
  KpiPill,
  KpiPillRow,
  Panel,
} from '@/src/components/molecules';
import { PageCanvas } from '@/src/components/organisms';
import { useBreakpoint } from '@/src/hooks/useBreakpoint';
import { isApiEnabled } from '@/src/lib/api';
import { formatNaira, isToday } from '@/src/lib/money';
import { shouldRunFocusSync } from '@/src/lib/syncCooldown';
import { useAppStore } from '@/src/store/appStore';
import { colors, radii, spacing, typography } from '@/src/theme';

/** Soft settle — gentle start and finish. */
const softEase = Easing.inOut(Easing.cubic);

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

  useFocusEffect(
    useCallback(() => {
      if (!isApiEnabled()) return;
      if (!shouldRunFocusSync()) return;
      void syncFromApi({ mode: 'delta' }).catch(() => {
        /* keep local data if API unreachable */
      });
    }, [syncFromApi]),
  );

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
      <Animated.View entering={FadeIn.duration(560).easing(softEase)} style={styles.topBar}>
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

      <Animated.View entering={FadeInDown.delay(80).duration(560).easing(softEase)} style={styles.welcome}>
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

      <Animated.View entering={FadeInUp.delay(140).duration(620).easing(softEase)}>
        <GradientMetricHero
          eyebrow="Today's sales"
          value={formatNaira(metrics.sales)}
          meta={`${metrics.ordersToday} order${metrics.ordersToday === 1 ? '' : 's'} · ${formatNaira(metrics.received)} received`}
          topRight={
            <View style={styles.heroBob}>
              <BobAvatar size="md" />
            </View>
          }>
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
        </GradientMetricHero>
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(200).duration(560).easing(softEase)}>
        <KpiPillRow>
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
        </KpiPillRow>
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(260).duration(560).easing(softEase)}>
        <SectionLabel>Shortcuts</SectionLabel>
        <Panel style={isLarge ? { ...styles.actionsPanel, ...styles.actionsLarge } : styles.actionsPanel}>
          <View style={styles.actions}>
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
        </Panel>
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(320).duration(560).easing(softEase)}>
        <SectionLabel
          right={
            <Pressable onPress={() => router.push('/(app)/inventory')}>
              <Text style={styles.link}>Inventory</Text>
            </Pressable>
          }>
          Stock watch
        </SectionLabel>
        <Panel>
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
                <View style={styles.stockBody}>
                  <Text style={styles.rowTitle} numberOfLines={1}>
                    {p.name}
                    {p.variant ? ` · ${p.variant}` : ''}
                  </Text>
                  <Text style={styles.rowMeta} numberOfLines={1}>
                    {p.available} left · reorder at {p.lowStockThreshold}
                  </Text>
                </View>
                <Pressable
                  style={styles.stockCta}
                  onPress={() =>
                    router.push({
                      pathname: '/(app)/inventory',
                      params: { productId: p.id },
                    })
                  }
                  accessibilityRole="button"
                  accessibilityLabel={`Update stock for ${p.name}`}>
                  <Text style={styles.stockCtaText}>Update</Text>
                </Pressable>
                <StatusBadge tone={p.available === 0 ? 'danger' : 'warning'}>
                  {p.available === 0 ? 'Out' : 'Low'}
                </StatusBadge>
              </View>
            ))
          )}
        </Panel>
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(380).duration(560).easing(softEase)}>
        <SectionLabel
          right={
            <Pressable onPress={() => router.push('/(app)/orders')}>
              <Text style={styles.link}>All orders</Text>
            </Pressable>
          }>
          Recent activity
        </SectionLabel>
        <Panel>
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
                  last={i === recent.length - 1}
                />
              </Pressable>
            ))
          )}
        </Panel>
      </Animated.View>
    </PageCanvas>
  );
}

function Shortcut({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.shortcut, pressed && styles.shortcutPressed]}>
      <View style={styles.shortcutIcon}>
        <Ionicons name={icon} size={18} color={colors.primary} />
      </View>
      <Text style={styles.shortcutLabel} numberOfLines={1}>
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
  badgeText: { color: colors.white, fontSize: 9, fontWeight: '700' },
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
  avatarText: { color: colors.white, fontWeight: '700', fontSize: 14 },
  welcome: { gap: 4, marginBottom: 4 },
  dateLine: {
    ...typography.eyebrow,
    opacity: 0.55,
  },
  hello: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.3,
    lineHeight: 24,
  },
  helloLarge: { fontSize: 20, lineHeight: 26 },
  biz: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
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
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '400',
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
  heroPrimaryText: { color: colors.primary, fontWeight: '600', fontSize: 13 },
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
  heroSecondaryText: { color: colors.white, fontWeight: '600', fontSize: 13 },
  actionsPanel: { paddingVertical: spacing.sm, paddingHorizontal: spacing.xs },
  actions: { flexDirection: 'row', gap: 4 },
  actionsLarge: { maxWidth: 640 },
  shortcut: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  shortcutPressed: { opacity: 0.72 },
  shortcutIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(75, 31, 166, 0.14)',
  },
  shortcutLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
  link: { color: colors.accent, fontWeight: '600', fontSize: 12 },
  emptyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: spacing.sm,
  },
  emptyIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  muted: { ...typography.body, color: colors.textMuted, flex: 1 },
  stockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(75, 31, 166, 0.1)',
  },
  stockBody: {
    flex: 1,
    minWidth: 0,
    paddingRight: spacing.sm,
  },
  stockCta: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.sm,
    backgroundColor: colors.secondary,
    borderWidth: 1,
    borderColor: 'rgba(75, 31, 166, 0.2)',
  },
  stockCtaText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 12,
  },
  rowLast: { borderBottomWidth: 0 },
  rowTitle: { ...typography.label, color: colors.text },
  rowMeta: { ...typography.caption, marginTop: 2 },
});
