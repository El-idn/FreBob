import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge } from '@/src/components/atoms/Badge';
import { Button } from '@/src/components/atoms/Button';
import { ChoiceChip, ChipGroup, Enter, EnterFade, SectionLabel, StatusBadge } from '@/src/components/atoms';
import { DashEmptyState, Panel, SheetModal, SurfaceHeader } from '@/src/components/molecules';
import { PageCanvas } from '@/src/components/organisms';
import { showAlert } from '@/src/lib/alert';
import { findSameDayDuplicateSale } from '@/src/lib/duplicateSale';
import { formatNaira } from '@/src/lib/money';
import { findLocalProductMatch } from '@/src/lib/productMatch';
import { useAppStore } from '@/src/store/appStore';
import type { OrderStatus, Product } from '@/src/types';
import { colors, radii, spacing, typography } from '@/src/theme';

const PAYMENT_METHODS = ['cash', 'transfer', 'pos', 'other'] as const;
const ORDER_STATUSES: OrderStatus[] = ['enquiry', 'reserved', 'confirmed', 'fulfilled', 'cancelled'];
const EVENT_TYPES = [
  'Enquiry',
  'Sale',
  'Reservation / sale order',
  'Payment',
  'Cancellation',
];

export default function ReviewScreen() {
  const pending = useAppStore((s) => s.pendingExtraction);
  const orders = useAppStore((s) => s.orders);
  const products = useAppStore((s) => s.products);
  const updatePendingFields = useAppStore((s) => s.updatePendingFields);
  const commitPending = useAppStore((s) => s.commitPending);
  const rejectPendingAsync = useAppStore((s) => s.rejectPendingAsync);
  const addProduct = useAppStore((s) => s.addProduct);
  const [busy, setBusy] = useState(false);
  const [stockGate, setStockGate] = useState<'choose' | 'add' | 'link' | null>(null);
  const [addQty, setAddQty] = useState('');
  const [addBusy, setAddBusy] = useState(false);

  if (!pending) {
    return (
      <PageCanvas>
        <EnterFade>
          <SurfaceHeader brand title="Review" subtitle="Nothing waiting for your approval." />
        </EnterFade>
        <DashEmptyState
          icon="document-text-outline"
          title="Nothing to review"
          description="Capture a chat, SMS, scan or sale first."
          action={
            <Button title="Go to Capture" onPress={() => router.replace('/(app)/add-record')} />
          }
        />
      </PageCanvas>
    );
  }

  // Local binding so nested handlers keep a non-null PendingExtraction.
  const review = pending;
  const f = review.fields;
  const uncertain = new Set(f.uncertainFields);

  async function persistApproved() {
    setBusy(true);
    try {
      const result = await commitPending();
      if (!result.ok) {
        showAlert('Cannot approve', result.reason);
        return;
      }
      showAlert('Approved', 'Order, payment, stock and business memory updated.', [
        {
          text: 'View order',
          onPress: () =>
            router.replace({ pathname: '/(app)/order/[id]', params: { id: result.orderId } }),
        },
        { text: 'Dashboard', onPress: () => router.replace('/(app)/dashboard') },
      ]);
    } finally {
      setBusy(false);
    }
  }

  function continueApproveAfterStockReady() {
    setStockGate(null);
    void persistApproved();
  }

  async function onApprove() {
    if (review.source === 'voice') {
      const dup = findSameDayDuplicateSale(review.fields, orders);
      if (dup) {
        const item = dup.items[0];
        const productBit = item
          ? `${item.quantity}× ${item.productName}`
          : 'order';
        showAlert(
          'Possible duplicate sale',
          `You already recorded something like this today:\n${dup.customerName} · ${productBit} · ${formatNaira(dup.total)}\n\nSaving again will create another order.`,
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Save anyway',
              onPress: () => {
                void runStockGateThenApprove();
              },
            },
          ],
        );
        return;
      }
    }
    await runStockGateThenApprove();
  }

  async function runStockGateThenApprove() {
    const matched = findLocalProductMatch(
      products,
      review.fields.productName,
      review.fields.variant,
    );
    if (!matched) {
      setAddQty(String(Math.max(review.fields.quantity, 1)));
      setStockGate('choose');
      return;
    }
    await persistApproved();
  }

  async function submitAddAndApprove() {
    setAddBusy(true);
    try {
      const opening = Math.max(Number(addQty) || 0, review.fields.quantity);
      const result = await addProduct({
        name: review.fields.productName,
        variant: review.fields.variant,
        unitPrice: review.fields.unitPrice,
        available: opening,
        lowStockThreshold: 5,
      });
      if (!result.ok) {
        showAlert('Cannot add product', result.reason);
        return;
      }
      updatePendingFields({
        productName: review.fields.productName.trim(),
        variant: review.fields.variant?.trim() || undefined,
      });
      continueApproveAfterStockReady();
    } finally {
      setAddBusy(false);
    }
  }

  function linkProductAndApprove(product: Product) {
    const quantity = review.fields.quantity;
    const unitPrice = product.unitPrice || review.fields.unitPrice;
    const total = unitPrice * quantity;
    const amountPaid = review.fields.amountPaid;
    const balance = Math.max(0, total - amountPaid);
    updatePendingFields({
      productName: product.name,
      variant: product.variant,
      unitPrice,
      total,
      balance,
      paymentStatus: amountPaid <= 0 ? 'unpaid' : amountPaid >= total ? 'paid' : 'partially_paid',
    });
    continueApproveAfterStockReady();
  }

  return (
    <PageCanvas>
      <EnterFade>
        <Badge
          label={
            pending.source === 'whatsapp' || pending.source === 'sms'
              ? 'Simulation'
              : pending.source === 'voice'
                ? 'Voice sale'
                : pending.source
          }
          tone="simulation"
        />
        <SurfaceHeader
          brand
          title="Review extraction"
          subtitle="Check FreBob’s reading beside the original input. Only Approve updates records."
        />
      </EnterFade>

      <View style={styles.columns}>
        <Enter delay={40}>
          <Panel style={styles.col}>
            <SectionLabel>Original input</SectionLabel>
            <Text style={typography.caption}>{pending.sourceLabel}</Text>
            {pending.imageUri ? (
              <Image
                source={{ uri: pending.imageUri }}
                style={styles.sourceImage}
                resizeMode="cover"
              />
            ) : null}
            <Text style={styles.source}>{pending.sourceText}</Text>
          </Panel>
        </Enter>

        <Enter delay={80}>
          <Panel style={styles.col}>
            <SectionLabel>Extracted fields</SectionLabel>

            <Editable
              label="Customer"
              value={f.customerName}
              uncertain={uncertain.has('customerName')}
              onChange={(v) => updatePendingFields({ customerName: v })}
            />
            <Editable
              label="Product"
              value={f.productName}
              uncertain={uncertain.has('productName')}
              onChange={(v) => updatePendingFields({ productName: v })}
            />
            <Editable
              label="Variant"
              value={f.variant ?? ''}
              uncertain={uncertain.has('variant')}
              onChange={(v) => updatePendingFields({ variant: v })}
            />
            <Editable
              label="Quantity"
              value={String(f.quantity)}
              uncertain={uncertain.has('quantity')}
              keyboardType="number-pad"
              onChange={(v) => updatePendingFields({ quantity: Number(v) || 0 })}
            />
            <Editable
              label="Unit price"
              value={String(f.unitPrice)}
              uncertain={uncertain.has('unitPrice')}
              keyboardType="number-pad"
              onChange={(v) => updatePendingFields({ unitPrice: Number(v) || 0 })}
            />
            <Editable
              label="Amount paid"
              value={String(f.amountPaid)}
              uncertain={uncertain.has('amountPaid')}
              keyboardType="number-pad"
              onChange={(v) => updatePendingFields({ amountPaid: Number(v) || 0 })}
            />

            <ChipField
              label="Event type"
              uncertain={uncertain.has('eventType')}
              options={EVENT_TYPES}
              value={f.eventType}
              onChange={(v) => updatePendingFields({ eventType: v })}
            />
            <ChipField
              label="Payment method"
              uncertain={uncertain.has('paymentMethod')}
              options={[...PAYMENT_METHODS]}
              value={f.paymentMethod}
              onChange={(v) =>
                updatePendingFields({
                  paymentMethod: v as (typeof PAYMENT_METHODS)[number],
                })
              }
            />
            <ChipField
              label="Order status"
              uncertain={uncertain.has('orderStatus')}
              options={ORDER_STATUSES}
              value={f.orderStatus}
              onChange={(v) => updatePendingFields({ orderStatus: v as OrderStatus })}
            />

            <View style={styles.summary}>
              <Row label="Total" value={formatNaira(f.total)} />
              <Row label="Balance" value={formatNaira(f.balance)} />
              <View style={styles.pillRow}>
                <StatusBadge tone={f.paymentStatus === 'paid' ? 'success' : 'warning'}>
                  {f.paymentStatus.replace('_', ' ')}
                </StatusBadge>
                <StatusBadge tone="info">{f.orderStatus}</StatusBadge>
              </View>
              {f.uncertainFields.length > 0 ? (
                <Text style={styles.uncertainHint}>
                  Needs confirmation: {f.uncertainFields.join(', ')}
                </Text>
              ) : null}
            </View>
          </Panel>
        </Enter>
      </View>

      <Button title={busy ? 'Saving…' : 'Approve & save'} onPress={onApprove} disabled={busy} />
      <Button
        title="Reject"
        variant="outline"
        disabled={busy}
        onPress={async () => {
          setBusy(true);
          try {
            await rejectPendingAsync();
            router.back();
          } finally {
            setBusy(false);
          }
        }}
      />

      <SheetModal
        visible={stockGate === 'choose'}
        onClose={() => setStockGate(null)}
        title="Link to inventory">
        <Text style={styles.stockGateBody}>
          “{f.productName}” is not in your inventory yet. Add or link a product so FreBob can update
          stock when you approve.
        </Text>
        <Button title="Add to inventory" onPress={() => setStockGate('add')} />
        <Button
          title="Link existing product"
          variant="outline"
          onPress={() => setStockGate('link')}
          disabled={products.length === 0}
        />
        <Button title="Cancel" variant="ghost" onPress={() => setStockGate(null)} />
      </SheetModal>

      <SheetModal
        visible={stockGate === 'add'}
        onClose={() => setStockGate('choose')}
        title="Add to inventory">
        <Text style={styles.stockGateBody}>
          {f.productName}
          {f.variant ? ` · ${f.variant}` : ''} · {formatNaira(f.unitPrice)}
        </Text>
        <Text style={typography.caption}>Opening quantity (must cover this sale)</Text>
        <TextInput
          value={addQty}
          onChangeText={setAddQty}
          keyboardType="number-pad"
          style={styles.input}
          placeholderTextColor={colors.textMuted}
        />
        <Button
          title={addBusy ? 'Adding…' : 'Add & approve'}
          onPress={submitAddAndApprove}
          disabled={addBusy}
        />
        <Button title="Back" variant="ghost" onPress={() => setStockGate('choose')} />
      </SheetModal>

      <SheetModal
        visible={stockGate === 'link'}
        onClose={() => setStockGate('choose')}
        title="Link existing product">
        <ScrollView style={styles.linkList}>
          {products.map((p) => (
            <Pressable
              key={p.id}
              style={styles.linkRow}
              onPress={() => linkProductAndApprove(p)}
              accessibilityRole="button">
              <View style={{ flex: 1 }}>
                <Text style={styles.linkTitle}>
                  {p.name}
                  {p.variant ? ` · ${p.variant}` : ''}
                </Text>
                <Text style={typography.caption}>
                  {p.available} avail · {formatNaira(p.unitPrice)}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </Pressable>
          ))}
        </ScrollView>
        <Button title="Back" variant="ghost" onPress={() => setStockGate('choose')} />
      </SheetModal>
    </PageCanvas>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={typography.caption}>{label}</Text>
      <Text style={typography.label}>{value}</Text>
    </View>
  );
}

function ChipField({
  label,
  value,
  options,
  onChange,
  uncertain,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
  uncertain?: boolean;
}) {
  return (
    <View style={styles.field}>
      <View style={styles.fieldHead}>
        <Text style={typography.caption}>{label}</Text>
        {uncertain ? <Badge label="Needs confirmation" tone="warning" /> : null}
      </View>
      <ChipGroup>
        {options.map((opt) => (
          <ChoiceChip
            key={opt}
            label={opt}
            selected={value === opt}
            tone="soft"
            onPress={() => onChange(opt)}
          />
        ))}
      </ChipGroup>
    </View>
  );
}

function Editable({
  label,
  value,
  onChange,
  uncertain,
  keyboardType,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  uncertain?: boolean;
  keyboardType?: 'default' | 'number-pad';
}) {
  return (
    <View style={styles.field}>
      <View style={styles.fieldHead}>
        <Text style={typography.caption}>{label}</Text>
        {uncertain ? <Badge label="Needs confirmation" tone="warning" /> : null}
      </View>
      <TextInput
        value={value}
        onChangeText={onChange}
        keyboardType={keyboardType}
        style={[styles.input, uncertain && styles.inputUncertain]}
        placeholderTextColor={colors.textMuted}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  columns: {
    gap: spacing.md,
  },
  col: {
    flex: 1,
  },
  source: {
    ...typography.body,
    color: colors.text,
    lineHeight: 22,
    marginTop: 8,
  },
  sourceImage: {
    width: '100%',
    height: 180,
    borderRadius: radii.md,
    backgroundColor: colors.border,
    marginTop: 8,
  },
  field: {
    gap: 6,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(75, 31, 166, 0.12)',
  },
  fieldHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.2)',
    borderRadius: radii.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.background,
  },
  inputUncertain: {
    borderColor: colors.accent,
    backgroundColor: 'rgba(247, 147, 30, 0.06)',
  },
  summary: {
    marginTop: spacing.sm,
    gap: 6,
    backgroundColor: colors.secondary,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.16)',
    padding: spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  pillRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  uncertainHint: {
    ...typography.caption,
    color: colors.accentDark,
    marginTop: 4,
  },
  stockGateBody: {
    ...typography.body,
    color: colors.text,
    marginBottom: spacing.md,
    lineHeight: 22,
  },
  linkList: {
    maxHeight: 280,
    marginBottom: spacing.sm,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  linkTitle: {
    ...typography.body,
    fontWeight: '700',
    color: colors.text,
  },
});
