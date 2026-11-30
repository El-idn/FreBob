import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Enter, EnterFade, StatusBadge } from '@/src/components/atoms';
import { Panel, SurfaceHeader } from '@/src/components/molecules';
import { PageCanvas } from '@/src/components/organisms';
import { Button } from '@/src/components/atoms/Button';
import { Field } from '@/src/components/molecules';
import { showAlert } from '@/src/lib/alert';
import { formatNaira, newUuid } from '@/src/lib/money';
import { useAppStore } from '@/src/store/appStore';
import { colors, spacing, typography } from '@/src/theme';

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const orders = useAppStore((s) => s.orders);
  const allPayments = useAppStore((s) => s.payments);
  const recordPayment = useAppStore((s) => s.recordPayment);
  const cancelOrder = useAppStore((s) => s.cancelOrder);
  const [payAmount, setPayAmount] = useState('');
  const [showPay, setShowPay] = useState(false);
  const [payBusy, setPayBusy] = useState(false);
  const [attemptPaymentId, setAttemptPaymentId] = useState<string | null>(null);

  const order = useMemo(() => orders.find((o) => o.id === id), [orders, id]);
  const payments = useMemo(
    () => allPayments.filter((p) => p.orderId === id),
    [allPayments, id],
  );

  if (!order) {
    return (
      <PageCanvas>
        <SurfaceHeader title="Order not found" subtitle="It may have been cleared by a demo reset." />
        <Button title="Back to orders" onPress={() => router.push('/(app)/orders')} />
      </PageCanvas>
    );
  }

  const cancelled = order.orderStatus === 'cancelled';

  async function onPay() {
    if (payBusy) return;
    const amount = Number(payAmount);
    const paymentId = attemptPaymentId || newUuid();
    setAttemptPaymentId(paymentId);
    setPayBusy(true);
    try {
      const result = await recordPayment(order!.id, amount, 'cash', paymentId);
      if (!result.ok) {
        showAlert('Cannot record payment', result.reason);
        return;
      }
      setPayAmount('');
      setShowPay(false);
      setAttemptPaymentId(null);
      showAlert('Payment recorded', `${formatNaira(amount)} added to this order.`);
    } finally {
      setPayBusy(false);
    }
  }

  function onCancel() {
    showAlert('Cancel order?', 'This marks the order cancelled and releases outstanding balance.', [
      { text: 'Keep', style: 'cancel' },
      {
        text: 'Cancel order',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            const result = await cancelOrder(order!.id);
            if (!result.ok) showAlert('Cannot cancel', result.reason);
          })();
        },
      },
    ]);
  }

  return (
    <PageCanvas>
      <EnterFade>
        <SurfaceHeader
          brand
          eyebrow={order.id}
          title={order.customerName}
          subtitle={`${order.orderStatus} · via ${order.source} · ${new Date(order.createdAt).toLocaleString()}`}
          right={
            <View style={{ gap: 6, alignItems: 'flex-end' }}>
              <StatusBadge tone={order.paymentStatus === 'paid' ? 'success' : 'warning'}>
                {order.paymentStatus.replace('_', ' ')}
              </StatusBadge>
              <StatusBadge tone={cancelled ? 'danger' : 'info'}>{order.orderStatus}</StatusBadge>
            </View>
          }
        />
      </EnterFade>

      <Enter delay={50}>
        <Panel style={styles.hero}>
          <Text style={styles.heroLabel}>Balance due</Text>
          <Text style={styles.heroValue}>{formatNaira(order.balance)}</Text>
          <View style={styles.heroRow}>
            <View style={{ flex: 1 }}>
              <Text style={typography.caption}>Total</Text>
              <Text style={styles.heroMeta}>{formatNaira(order.total)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={typography.caption}>Paid</Text>
              <Text style={styles.heroMeta}>{formatNaira(order.amountPaid)}</Text>
            </View>
          </View>
        </Panel>
      </Enter>

      <Enter delay={90}>
        <Panel>
          <Text style={styles.section}>Items</Text>
          {order.items.map((item, idx) => (
            <View key={`${item.productId}-${idx}`} style={styles.item}>
              <Text style={typography.label}>
                {item.quantity}× {item.productName}
                {item.variant ? ` (${item.variant})` : ''}
              </Text>
              <Text style={typography.caption}>{formatNaira(item.lineTotal)}</Text>
            </View>
          ))}
        </Panel>
      </Enter>

      <Enter delay={120}>
        <Panel>
          <Text style={styles.section}>Timeline</Text>
          <Text style={typography.caption}>
            Created · {new Date(order.createdAt).toLocaleString()}
          </Text>
          {payments.map((p) => (
            <Text key={p.id} style={typography.caption}>
              Payment {formatNaira(p.amount)} ({p.method}) · {new Date(p.createdAt).toLocaleString()}
            </Text>
          ))}
          {cancelled ? (
            <Text style={[typography.caption, { color: colors.danger }]}>Order cancelled</Text>
          ) : null}
        </Panel>
      </Enter>

      {!cancelled && order.balance > 0 ? (
        showPay ? (
          <Panel>
            <Field
              label="Amount to record"
              value={payAmount}
              onChangeText={setPayAmount}
              keyboardType="number-pad"
              placeholder={String(order.balance)}
            />
            <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
              <Button title={payBusy ? 'Saving…' : 'Save payment'} onPress={onPay} disabled={payBusy} />
              <Button
                title="Cancel"
                variant="ghost"
                onPress={() => {
                  if (payBusy) return;
                  setShowPay(false);
                  setAttemptPaymentId(null);
                }}
              />
            </View>
          </Panel>
        ) : (
          <Button title="Record payment" onPress={() => setShowPay(true)} />
        )
      ) : null}

      {!cancelled ? (
        <Button title="Cancel order" variant="outline" onPress={onCancel} />
      ) : null}

      <Button title="Back to orders" variant="ghost" onPress={() => router.push('/(app)/orders')} />
    </PageCanvas>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.secondary,
    gap: 4,
  },
  heroLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.primary,
    opacity: 0.7,
  },
  heroValue: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: -0.4,
  },
  heroRow: { flexDirection: 'row', gap: 16, marginTop: 10 },
  heroMeta: { fontWeight: '600', fontSize: 13, color: colors.text, marginTop: 2 },
  section: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.primary,
    opacity: 0.45,
    marginBottom: 4,
  },
  item: {
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(75, 31, 166, 0.12)',
  },
});
