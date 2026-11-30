import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Enter, EnterFade, SectionLabel } from '@/src/components/atoms';
import { DashEmptyState, KpiPill, KpiPillRow, ListRow, Panel, PeriodTabs, SurfaceHeader } from '@/src/components/molecules';
import { PageCanvas } from '@/src/components/organisms';
import { Button } from '@/src/components/atoms/Button';
import { isApiEnabled } from '@/src/lib/api';
import { exportReportsCsv } from '@/src/lib/exportReportsCsv';
import { formatNaira } from '@/src/lib/money';
import { filterOrdersByPeriod, type ReportPeriod } from '@/src/lib/reportPeriod';
import { shouldRunFocusSync } from '@/src/lib/syncCooldown';
import { useAppStore } from '@/src/store/appStore';
import { showAlert } from '@/src/lib/alert';
import { colors, radii, spacing, typography } from '@/src/theme';

type Tab =
  | 'overview'
  | 'sales'
  | 'payments'
  | 'orders'
  | 'inventory'
  | 'customers'
  | 'ai';

type Period = ReportPeriod;

const TABS: { value: Tab; label: string }[] = [
  { value: 'overview', label: 'Overview' },
  { value: 'sales', label: 'Sales' },
  { value: 'payments', label: 'Payments' },
  { value: 'orders', label: 'Orders' },
  { value: 'inventory', label: 'Inventory' },
  { value: 'customers', label: 'Customers' },
  { value: 'ai', label: 'AI Insights' },
];

export default function ReportsScreen() {
  const business = useAppStore((s) => s.business);
  const orders = useAppStore((s) => s.orders);
  const customers = useAppStore((s) => s.customers);
  const products = useAppStore((s) => s.products);
  const payments = useAppStore((s) => s.payments);
  const syncFromApi = useAppStore((s) => s.syncFromApi);
  const loadOlderPayments = useAppStore((s) => s.loadOlderPayments);
  const paymentsNextCursor = useAppStore((s) => s.paymentsNextCursor);
  const [tab, setTab] = useState<Tab>('overview');
  const [period, setPeriod] = useState<Period>('week');
  const [exporting, setExporting] = useState(false);
  const [loadingOlderPayments, setLoadingOlderPayments] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!isApiEnabled()) return;
      if (!shouldRunFocusSync()) return;
      void syncFromApi({ mode: 'delta' }).catch(() => {});
    }, [syncFromApi]),
  );

  const scoped = useMemo(
    () => filterOrdersByPeriod(orders, period),
    [orders, period],
  );

  const sales = scoped.reduce((s, o) => s + o.total, 0);
  const received = scoped.reduce((s, o) => s + o.amountPaid, 0);
  const outstanding = customers.reduce((s, c) => s + c.balanceOwed, 0);
  const productSales = new Map<string, number>();
  for (const order of scoped) {
    for (const item of order.items) {
      productSales.set(item.productName, (productSales.get(item.productName) ?? 0) + item.quantity);
    }
  }
  const top = [...productSales.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const hasData = orders.length > 0;
  const lowStock = products.filter((p) => p.available <= p.lowStockThreshold);
  const owedCustomers = customers.filter((c) => c.balanceOwed > 0);

  async function onExport() {
    if (!hasData) {
      showAlert('Nothing to export', 'Add orders or payments first, then export again.');
      return;
    }
    if (exporting) return;
    setExporting(true);
    try {
      const { filename } = await exportReportsCsv({
        businessName: business?.name,
        period,
        orders,
        payments,
        customers,
        products,
      });
      if (typeof document !== 'undefined') {
        showAlert('Export ready', `Downloaded ${filename}.`);
      }
    } catch (err) {
      showAlert(
        'Export failed',
        err instanceof Error ? err.message : 'Could not export this report.',
      );
    } finally {
      setExporting(false);
    }
  }

  return (
    <PageCanvas>
      <EnterFade>
        <SurfaceHeader
          brand
          title="Reports"
          subtitle="Understand your sales, payments, orders, customers and stock"
          right={
            <Button
              title={exporting ? 'Exporting…' : 'Export'}
              variant="outline"
              size="md"
              disabled={exporting}
              onPress={() => void onExport()}
            />
          }
        />
      </EnterFade>

      {!hasData ? (
        <DashEmptyState
          icon="bar-chart-outline"
          title="No reports yet"
          description="Reports build from orders and payments. Add your first record to see trends."
          action={<Button title="Add record" onPress={() => router.push('/(app)/add-record')} />}
        />
      ) : (
        <>
          <Enter delay={40}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScroll}>
              <View style={styles.tabRow}>
                {TABS.map((t) => {
                  const on = tab === t.value;
                  return (
                    <Pressable
                      key={t.value}
                      onPress={() => setTab(t.value)}
                      style={[styles.tab, on && styles.tabOn]}>
                      <Text style={[styles.tabText, on && styles.tabTextOn]}>{t.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>
          </Enter>

          <PeriodTabs
            value={period}
            onChange={setPeriod}
            options={[
              { value: 'today', label: 'Today' },
              { value: 'week', label: 'This week' },
              { value: 'month', label: '30 days' },
            ]}
          />

          {(tab === 'overview' || tab === 'sales') && (
            <>
              <Enter delay={60}>
                <KpiPillRow>
                  <KpiPill label="Sales" value={formatNaira(sales)} />
                  <KpiPill label="Received" value={formatNaira(received)} />
                  <KpiPill label="Outstanding" value={formatNaira(outstanding)} accent />
                  <KpiPill label="Orders" value={String(scoped.length)} />
                </KpiPillRow>
              </Enter>
              <SectionLabel>Top products</SectionLabel>
              <Panel padded={false}>
                {top.length === 0 ? (
                  <Text style={styles.muted}>No sales in this period.</Text>
                ) : (
                  top.map(([name, qty], i) => (
                    <ListRow
                      key={name}
                      title={name}
                      subtitle={`${qty} sold`}
                      left={<Text style={styles.rank}>{i + 1}</Text>}
                      last={i === top.length - 1}
                    />
                  ))
                )}
              </Panel>
            </>
          )}

          {tab === 'payments' &&
            (payments.length === 0 ? (
              <DashEmptyState
                icon="card-outline"
                title="No payments yet"
                description="Payments appear here after you approve a capture."
              />
            ) : (
              <>
                <Panel padded={false}>
                  <View style={styles.panelHead}>
                    <SectionLabel>Recent payments</SectionLabel>
                  </View>
                  {payments.slice(0, 40).map((p, i) => (
                    <ListRow
                      key={p.id}
                      title={formatNaira(p.amount)}
                      subtitle={`${p.method} · ${new Date(p.createdAt).toLocaleString()}`}
                      left={<RowBullet />}
                      last={i === Math.min(payments.length, 40) - 1}
                    />
                  ))}
                </Panel>
                {isApiEnabled() && paymentsNextCursor ? (
                  <Button
                    title={loadingOlderPayments ? 'Loading…' : 'Load older payments'}
                    variant="outline"
                    disabled={loadingOlderPayments}
                    onPress={() => {
                      if (loadingOlderPayments) return;
                      setLoadingOlderPayments(true);
                      void loadOlderPayments()
                        .catch(() => {})
                        .finally(() => setLoadingOlderPayments(false));
                    }}
                  />
                ) : null}
              </>
            ))}

          {tab === 'orders' &&
            (scoped.length === 0 ? (
              <DashEmptyState
                icon="cart-outline"
                title="No orders in this period"
                description="Try a wider date range or add a new record."
              />
            ) : (
              <Panel padded={false}>
                <View style={styles.panelHead}>
                  <SectionLabel>Recent orders</SectionLabel>
                </View>
                {scoped.slice(0, 8).map((o, i) => (
                  <ListRow
                    key={o.id}
                    title={o.customerName}
                    subtitle={`${o.orderStatus} · ${formatNaira(o.total)}`}
                    left={<RowBullet />}
                    onPress={() =>
                      router.push({ pathname: '/(app)/order/[id]', params: { id: o.id } })
                    }
                    last={i === Math.min(scoped.length, 8) - 1}
                  />
                ))}
              </Panel>
            ))}

          {tab === 'inventory' && (
            <Panel padded={false}>
              <View style={styles.panelHead}>
                <SectionLabel>Inventory</SectionLabel>
                <Text style={styles.panelHeadHint}>
                  {products.length} products · {lowStock.length} need restock.
                </Text>
              </View>
              {lowStock.length === 0 ? (
                <Text style={styles.muted}>Stock levels look healthy.</Text>
              ) : (
                lowStock.map((p, i) => (
                  <ListRow
                    key={p.id}
                    title={p.name}
                    subtitle={`${p.available} left`}
                    left={<RowBullet />}
                    last={i === lowStock.length - 1}
                  />
                ))
              )}
            </Panel>
          )}

          {tab === 'customers' &&
            (owedCustomers.length === 0 ? (
              <DashEmptyState
                icon="people-outline"
                title="No outstanding balances"
                description="Customers who owe money will show up here."
              />
            ) : (
              <Panel padded={false}>
                <View style={styles.panelHead}>
                  <SectionLabel>Outstanding balances</SectionLabel>
                </View>
                {owedCustomers.map((c, i) => (
                  <ListRow
                    key={c.id}
                    title={c.name}
                    left={<RowBullet />}
                    right={
                      <Text style={[typography.label, { color: colors.accentDark }]}>
                        {formatNaira(c.balanceOwed)}
                      </Text>
                    }
                    last={i === owedCustomers.length - 1}
                  />
                ))}
              </Panel>
            ))}

          {tab === 'ai' && (
            <Panel>
              <View style={styles.panelHeadInPad}>
                <SectionLabel>AI insights</SectionLabel>
              </View>
              <Text style={typography.body}>
                Best seller this period: {top[0]?.[0] ?? '—'}. Outstanding customer balances total{' '}
                {formatNaira(outstanding)}.
                {lowStock.length
                  ? ` ${lowStock.length} SKUs need restock attention.`
                  : ' Stock levels look healthy.'}
              </Text>
              <Button
                title="Ask Bob"
                variant="secondary"
                onPress={() => router.push('/(app)/ai-assistant')}
              />
            </Panel>
          )}
        </>
      )}
    </PageCanvas>
  );
}

function RowBullet() {
  return (
    <View style={styles.bullet}>
      <View style={styles.bulletDot} />
    </View>
  );
}

const styles = StyleSheet.create({
  tabScroll: { maxHeight: 44 },
  tabRow: { flexDirection: 'row', gap: 8 },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.full,
    backgroundColor: 'rgba(75, 31, 166, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(75, 31, 166, 0.12)',
  },
  tabOn: {
    backgroundColor: colors.surface,
    borderColor: 'rgba(75, 31, 166, 0.28)',
    shadowColor: colors.primary,
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  tabText: { fontSize: 13, fontWeight: '600', color: colors.textMuted },
  tabTextOn: { color: colors.primary, fontWeight: '700' },
  muted: {
    ...typography.body,
    color: colors.textMuted,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  panelHead: { paddingHorizontal: spacing.md, paddingTop: spacing.md, gap: 4 },
  panelHeadInPad: { marginBottom: 4 },
  panelHeadHint: { ...typography.caption, color: colors.textMuted },
  rank: {
    width: 28,
    height: 28,
    borderRadius: 14,
    textAlign: 'center',
    lineHeight: 28,
    backgroundColor: colors.secondary,
    color: colors.primary,
    fontWeight: '700',
    fontSize: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(75, 31, 166, 0.14)',
  },
  bullet: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.secondary,
    borderWidth: 1,
    borderColor: 'rgba(75, 31, 166, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bulletDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
});
