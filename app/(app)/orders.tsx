import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Enter, EnterFade, EnterUp, InitialAvatar, SectionLabel, StatusBadge } from '@/src/components/atoms';
import {
  DashEmptyState,
  GradientMetricHero,
  HeroPill,
  HeroPillRow,
  ListRow,
  PeriodTabs,
  ScreenActionHeader,
  SearchField,
} from '@/src/components/molecules';
import { PageCanvas } from '@/src/components/organisms';
import { Button } from '@/src/components/atoms/Button';
import { isApiEnabled } from '@/src/lib/api';
import { formatNaira } from '@/src/lib/money';
import { shouldRunFocusSync } from '@/src/lib/syncCooldown';
import { useAppStore } from '@/src/store/appStore';
import { colors, radii, spacing, typography } from '@/src/theme';

type PayFilter = 'all' | 'paid' | 'unpaid' | 'partial';

export default function OrdersScreen() {
  const orders = useAppStore((s) => s.orders);
  const syncFromApi = useAppStore((s) => s.syncFromApi);
  const loadOlderOrders = useAppStore((s) => s.loadOlderOrders);
  const ordersNextCursor = useAppStore((s) => s.ordersNextCursor);
  const [q, setQ] = useState('');
  const [pay, setPay] = useState<PayFilter>('all');
  const [loadingOlder, setLoadingOlder] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!isApiEnabled()) return;
      if (!shouldRunFocusSync()) return;
      void syncFromApi({ mode: 'delta' }).catch(() => {});
    }, [syncFromApi]),
  );

  async function onLoadOlder() {
    if (loadingOlder) return;
    setLoadingOlder(true);
    try {
      await loadOlderOrders();
    } finally {
      setLoadingOlder(false);
    }
  }

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const matchesQ =
        !q.trim() ||
        o.customerName.toLowerCase().includes(q.toLowerCase()) ||
        o.id.toLowerCase().includes(q.toLowerCase());
      const matchesPay =
        pay === 'all' ||
        (pay === 'paid' && o.paymentStatus === 'paid') ||
        (pay === 'unpaid' && o.paymentStatus === 'unpaid') ||
        (pay === 'partial' && o.paymentStatus === 'partially_paid');
      return matchesQ && matchesPay;
    });
  }, [orders, q, pay]);

  const outstanding = orders.reduce((s, o) => s + o.balance, 0);
  const paidTotal = orders.reduce((s, o) => s + o.amountPaid, 0);
  const unpaidCount = orders.filter(
    (o) => o.paymentStatus !== 'paid' && o.orderStatus !== 'cancelled',
  ).length;

  const listHeader = (
    <View style={styles.headerBlock}>
      <EnterFade>
        <ScreenActionHeader
          eyebrow="Orders"
          title="Sales ledger"
          onAdd={() => router.push('/(app)/add-record')}
          addAccessibilityLabel="Capture sale"
        />
      </EnterFade>

      <EnterUp delay={80}>
        <GradientMetricHero
          eyebrow="Outstanding balance"
          value={formatNaira(outstanding)}
          meta={`${orders.length} order${orders.length === 1 ? '' : 's'} · ${formatNaira(paidTotal)} collected`}>
          <HeroPillRow>
            <HeroPill label="Need follow-up" value={String(unpaidCount)} />
            <HeroPill label="Collected" value={formatNaira(paidTotal)} tone="accent" />
          </HeroPillRow>
        </GradientMetricHero>
      </EnterUp>

      <Enter delay={140}>
        <SearchField value={q} onChangeText={setQ} placeholder="Search customer or order…" />
      </Enter>

      <PeriodTabs
        value={pay}
        onChange={setPay}
        options={[
          { value: 'all', label: 'All' },
          { value: 'paid', label: 'Paid' },
          { value: 'partial', label: 'Partial' },
          { value: 'unpaid', label: 'Unpaid' },
        ]}
      />

      <SectionLabel
        right={
          <Text style={styles.count}>
            {filtered.length} result{filtered.length === 1 ? '' : 's'}
          </Text>
        }>
        Order list
      </SectionLabel>
    </View>
  );

  return (
    <PageCanvas scroll={false}>
      <FlatList
        style={styles.list}
        data={filtered}
        keyExtractor={(o) => o.id}
        ListHeaderComponent={listHeader}
        ListFooterComponent={
          isApiEnabled() && ordersNextCursor ? (
            <View style={styles.footer}>
              <Button
                title={loadingOlder ? 'Loading…' : 'Load older orders'}
                variant="outline"
                onPress={() => void onLoadOlder()}
                disabled={loadingOlder}
              />
            </View>
          ) : null
        }
        ListEmptyComponent={
          <DashEmptyState
            title="No orders yet"
            description="Capture a conversation and approve it to create an order."
            icon="cart-outline"
            action={<Button title="Add record" onPress={() => router.push('/(app)/add-record')} />}
          />
        }
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item: o, index }) => {
          const product = o.items[0]?.productName ?? 'Items';
          const isFirst = index === 0;
          const isLast = index === filtered.length - 1;
          return (
            <View
              style={[
                styles.rowShell,
                isFirst && styles.rowShellFirst,
                isLast && styles.rowShellLast,
              ]}>
              <ListRow
                title={o.customerName}
                subtitle={`${product} · ${o.source}`}
                left={<InitialAvatar name={o.customerName} />}
                right={
                  <View style={styles.rowRight}>
                    <Text
                      style={[
                        styles.amount,
                        o.balance > 0 ? { color: colors.accentDark } : { color: colors.success },
                      ]}>
                      {o.balance > 0 ? formatNaira(o.balance) : formatNaira(o.total)}
                    </Text>
                    <StatusBadge tone={o.paymentStatus === 'paid' ? 'success' : 'warning'}>
                      {o.paymentStatus.replace('_', ' ')}
                    </StatusBadge>
                  </View>
                }
                onPress={() =>
                  router.push({ pathname: '/(app)/order/[id]', params: { id: o.id } })
                }
                last={isLast}
              />
            </View>
          );
        }}
      />
    </PageCanvas>
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, width: '100%' },
  content: { flexGrow: 1, paddingBottom: spacing.lg },
  headerBlock: { gap: spacing.md, marginBottom: spacing.sm },
  count: { ...typography.caption, color: colors.textMuted, fontWeight: '600' },
  rowShell: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    borderLeftWidth: 1.5,
    borderRightWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.14)',
  },
  rowShellFirst: {
    borderTopWidth: 1.5,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    overflow: 'hidden',
  },
  rowShellLast: {
    borderBottomWidth: 1.5,
    borderBottomLeftRadius: radii.lg,
    borderBottomRightRadius: radii.lg,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  rowRight: { alignItems: 'flex-end', gap: 6 },
  amount: { fontSize: 13, fontWeight: '700' },
  footer: { marginTop: spacing.md, marginBottom: spacing.sm },
});
