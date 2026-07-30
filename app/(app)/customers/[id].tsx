import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Enter, EnterFade, StatusBadge } from '@/src/components/atoms';
import { KpiPill, KpiPillRow, ListRow, Panel, SurfaceHeader } from '@/src/components/molecules';
import { PageCanvas } from '@/src/components/organisms';
import { Button } from '@/src/components/atoms/Button';
import { formatNaira } from '@/src/lib/money';
import { useAppStore } from '@/src/store/appStore';
import { colors, spacing, typography } from '@/src/theme';

export default function CustomerDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const customers = useAppStore((s) => s.customers);
  const orders = useAppStore((s) => s.orders);

  const customer = useMemo(() => customers.find((c) => c.id === id), [customers, id]);
  const customerOrders = useMemo(
    () => orders.filter((o) => o.customerId === id),
    [orders, id],
  );

  if (!customer) {
    return (
      <PageCanvas>
        <SurfaceHeader title="Customer not found" />
        <Button title="Back" onPress={() => router.push('/(app)/customers')} />
      </PageCanvas>
    );
  }

  const spent = customerOrders.reduce((s, o) => s + o.total, 0);

  return (
    <PageCanvas>
      <EnterFade>
        <View style={styles.identity}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{customer.name.slice(0, 1)}</Text>
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <SurfaceHeader
              brand
              title={customer.name}
              subtitle={customer.phone ?? 'No phone on file'}
              right={
                customer.balanceOwed > 0 ? (
                  <StatusBadge tone="warning">{formatNaira(customer.balanceOwed)} owed</StatusBadge>
                ) : (
                  <StatusBadge tone="success">Settled</StatusBadge>
                )
              }
            />
          </View>
        </View>
      </EnterFade>

      <Enter delay={60}>
        <KpiPillRow>
          <KpiPill label="Orders" value={String(customerOrders.length)} />
          <KpiPill label="Spent" value={formatNaira(spent)} />
          <KpiPill label="Balance" value={formatNaira(customer.balanceOwed)} accent />
        </KpiPillRow>
      </Enter>

      <Enter delay={100}>
        <Panel padded={false}>
          <View style={styles.panelInner}>
            <Text style={styles.section}>Orders</Text>
            {customerOrders.length === 0 ? (
              <Text style={styles.muted}>No orders yet.</Text>
            ) : (
              customerOrders.map((o, i) => (
                <ListRow
                  key={o.id}
                  title={o.items[0]?.productName ?? 'Order'}
                  subtitle={`${o.orderStatus} · ${new Date(o.createdAt).toLocaleDateString()}`}
                  right={<Text style={styles.amount}>{formatNaira(o.total)}</Text>}
                  last={i === customerOrders.length - 1}
                  onPress={() =>
                    router.push({ pathname: '/(app)/order/[id]', params: { id: o.id } })
                  }
                />
              ))
            )}
          </View>
        </Panel>
      </Enter>

      <Button
        title="View all orders"
        variant="outline"
        onPress={() => router.push('/(app)/orders')}
      />
      <Button title="Back to customers" variant="ghost" onPress={() => router.push('/(app)/customers')} />
    </PageCanvas>
  );
}

const styles = StyleSheet.create({
  identity: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.22)',
    marginTop: 4,
  },
  avatarText: { color: colors.primary, fontWeight: '800', fontSize: 22 },
  panelInner: { paddingHorizontal: spacing.md, paddingTop: spacing.sm, paddingBottom: 4 },
  section: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.primary,
    opacity: 0.45,
    marginBottom: 4,
    marginTop: 4,
  },
  muted: { ...typography.body, color: colors.textMuted, paddingVertical: spacing.md },
  amount: { fontWeight: '700', color: colors.primary, fontSize: 14 },
});
