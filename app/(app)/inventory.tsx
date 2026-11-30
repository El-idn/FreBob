import { useFocusEffect, useLocalSearchParams, router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Enter, EnterFade, EnterUp, SectionLabel, StatusBadge } from '@/src/components/atoms';
import {
  DashEmptyState,
  GradientMetricHero,
  HeroPill,
  HeroPillRow,
  PeriodTabs,
  ScreenActionHeader,
  SearchField,
  SheetModal,
} from '@/src/components/molecules';
import { PageCanvas } from '@/src/components/organisms';
import { Button } from '@/src/components/atoms/Button';
import { Field } from '@/src/components/molecules';
import { showAlert } from '@/src/lib/alert';
import { isApiEnabled } from '@/src/lib/api';
import { formatNaira } from '@/src/lib/money';
import { shouldRunFocusSync } from '@/src/lib/syncCooldown';
import { useAppStore } from '@/src/store/appStore';
import type { Product } from '@/src/types';
import { colors, radii, spacing, typography } from '@/src/theme';

type Filter = 'all' | 'in' | 'low' | 'out';

export default function InventoryScreen() {
  const params = useLocalSearchParams<{ productId?: string }>();
  const products = useAppStore((s) => s.products);
  const events = useAppStore((s) => s.inventoryEvents);
  const addProduct = useAppStore((s) => s.addProduct);
  const updateProductStock = useAppStore((s) => s.updateProductStock);
  const syncFromApi = useAppStore((s) => s.syncFromApi);
  const [filter, setFilter] = useState<Filter>('all');
  const [q, setQ] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [variant, setVariant] = useState('');
  const [price, setPrice] = useState('');
  const [qty, setQty] = useState('10');
  const [threshold, setThreshold] = useState('5');
  const [saved, setSaved] = useState<string | null>(null);
  const [stockProduct, setStockProduct] = useState<Product | null>(null);
  const [stockQty, setStockQty] = useState('');
  const [stockBusy, setStockBusy] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!isApiEnabled()) return;
      if (!shouldRunFocusSync()) return;
      void syncFromApi({ mode: 'delta' }).catch(() => {});
    }, [syncFromApi]),
  );

  useEffect(() => {
    const id = typeof params.productId === 'string' ? params.productId : undefined;
    if (!id) return;
    const product = products.find((p) => p.id === id);
    if (product) {
      setStockProduct(product);
      setStockQty(String(product.available));
    }
  }, [params.productId, products]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesQ =
        !q.trim() ||
        p.name.toLowerCase().includes(q.toLowerCase()) ||
        (p.variant ?? '').toLowerCase().includes(q.toLowerCase());
      if (!matchesQ) return false;
      if (filter === 'low') return p.available > 0 && p.available <= p.lowStockThreshold;
      if (filter === 'out') return p.available === 0;
      if (filter === 'in') return p.available > p.lowStockThreshold;
      return true;
    });
  }, [products, filter, q]);

  const lowCount = products.filter((p) => p.available <= p.lowStockThreshold && p.available > 0)
    .length;
  const outCount = products.filter((p) => p.available === 0).length;
  const stockValue = products.reduce((s, p) => s + p.available * p.unitPrice, 0);
  const watchCount = lowCount + outCount;

  function openStockSheet(p: Product) {
    setStockProduct(p);
    setStockQty(String(p.available));
  }

  function closeStockSheet() {
    setStockProduct(null);
    setStockQty('');
    if (params.productId) {
      router.setParams({ productId: undefined });
    }
  }

  async function submitStock() {
    if (!stockProduct) return;
    setStockBusy(true);
    try {
      const result = await updateProductStock(stockProduct.id, Number(stockQty) || 0);
      if (!result.ok) {
        showAlert('Cannot update stock', result.reason);
        return;
      }
      setSaved(`${stockProduct.name} stock updated to ${Number(stockQty) || 0}.`);
      closeStockSheet();
    } finally {
      setStockBusy(false);
    }
  }

  async function submitAdd() {
    const result = await addProduct({
      name,
      variant,
      unitPrice: Number(price) || 0,
      available: Number(qty) || 0,
      lowStockThreshold: Number(threshold) || 5,
    });
    if (!result.ok) {
      showAlert('Cannot add product', result.reason);
      return;
    }
    setSaved(`${name.trim()} added to inventory.`);
    setShowAdd(false);
    setName('');
    setVariant('');
    setPrice('');
    setQty('10');
    setThreshold('5');
  }

  return (
    <PageCanvas>
      <EnterFade>
        <ScreenActionHeader
          eyebrow="Inventory"
          title="Stock room"
          onAdd={() => setShowAdd(true)}
          addAccessibilityLabel="Add product"
        />
      </EnterFade>

      {saved ? (
        <Pressable style={styles.banner} onPress={() => setSaved(null)}>
          <Ionicons name="checkmark-circle" size={18} color={colors.success} />
          <Text style={styles.bannerText}>{saved}</Text>
          <Text style={styles.bannerDismiss}>OK</Text>
        </Pressable>
      ) : null}

      <EnterUp delay={80}>
        <GradientMetricHero
          eyebrow="Stock value"
          value={formatNaira(stockValue)}
          meta={`${products.length} product${products.length === 1 ? '' : 's'} on the shelf`}>
          <HeroPillRow>
            <HeroPill
              label="Need attention"
              value={String(watchCount)}
              tone={watchCount > 0 ? 'warn' : 'glass'}
            />
            <HeroPill label="Out of stock" value={String(outCount)} />
          </HeroPillRow>
        </GradientMetricHero>
      </EnterUp>

      <Enter delay={140}>
        <SearchField value={q} onChangeText={setQ} placeholder="Search products…" />
      </Enter>

      <PeriodTabs
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'all', label: 'All' },
          { value: 'in', label: 'In stock' },
          { value: 'low', label: 'Low' },
          { value: 'out', label: 'Out' },
        ]}
      />

      <SectionLabel
        right={
          <Text style={styles.count}>
            {filtered.length} item{filtered.length === 1 ? '' : 's'}
          </Text>
        }>
        Products
      </SectionLabel>

      {filtered.length === 0 ? (
        <DashEmptyState
          icon="cube-outline"
          title={q ? 'No matching products' : 'No products yet'}
          description={q ? 'Try a different search.' : 'Add your first product to track stock.'}
          action={<Button title="Add product" onPress={() => setShowAdd(true)} />}
        />
      ) : (
        <Enter delay={180}>
          <View style={styles.panel}>
            {filtered.map((p, i) => {
              const low = p.available > 0 && p.available <= p.lowStockThreshold;
              const out = p.available === 0;
              const last = i === filtered.length - 1;
              return (
                <Pressable
                  key={p.id}
                  onPress={() => openStockSheet(p)}
                  style={[styles.row, last && styles.rowLast]}
                  accessibilityRole="button"
                  accessibilityLabel={`Update stock for ${p.name}`}>
                  <View style={[styles.iconWrap, out && styles.iconOut, low && styles.iconLow]}>
                    <Ionicons
                      name="cube-outline"
                      size={18}
                      color={out ? colors.danger : low ? colors.accentDark : colors.primary}
                    />
                  </View>
                  <View style={styles.rowBody}>
                    <Text style={styles.rowTitle} numberOfLines={1}>
                      {p.name}
                      {p.variant ? ` · ${p.variant}` : ''}
                    </Text>
                    <Text style={styles.rowMeta}>
                      {formatNaira(p.unitPrice)} · {p.available} avail
                      {p.reserved > 0 ? ` · ${p.reserved} reserved` : ''}
                    </Text>
                  </View>
                  {out ? (
                    <StatusBadge tone="danger">Out</StatusBadge>
                  ) : low ? (
                    <StatusBadge tone="warning">Low · {p.available}</StatusBadge>
                  ) : (
                    <Text style={styles.qty}>{p.available}</Text>
                  )}
                </Pressable>
              );
            })}
          </View>
        </Enter>
      )}

      {events.length > 0 ? (
        <>
          <SectionLabel>Recent movements</SectionLabel>
          <Enter delay={220}>
            <View style={styles.panel}>
              {events.slice(0, 6).map((e, i) => (
                <View
                  key={e.id}
                  style={[styles.event, i === Math.min(events.length, 6) - 1 && styles.rowLast]}>
                  <View style={styles.eventDot} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle}>
                      {e.type} · {e.productName}
                    </Text>
                    <Text style={styles.rowMeta}>
                      Qty {e.quantity}
                      {e.orderId ? ` · order linked` : ''}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </Enter>
        </>
      ) : null}

      <SheetModal visible={showAdd} onClose={() => setShowAdd(false)} title="Add product">
        <Field label="Name" value={name} onChangeText={setName} placeholder="e.g. Samsung A15" />
        <Field label="Variant (optional)" value={variant} onChangeText={setVariant} placeholder="e.g. 128GB" />
        <Field
          label="Unit price (₦)"
          value={price}
          onChangeText={setPrice}
          keyboardType="number-pad"
          placeholder="185000"
        />
        <Field
          label="Opening quantity"
          value={qty}
          onChangeText={setQty}
          keyboardType="number-pad"
        />
        <Field
          label="Low-stock threshold"
          value={threshold}
          onChangeText={setThreshold}
          keyboardType="number-pad"
        />
        <Button title="Save product" onPress={submitAdd} />
        <Button title="Cancel" variant="ghost" onPress={() => setShowAdd(false)} />
      </SheetModal>

      <SheetModal
        visible={!!stockProduct}
        onClose={closeStockSheet}
        title={stockProduct ? `Update stock · ${stockProduct.name}` : 'Update stock'}>
        {stockProduct ? (
          <>
            <Text style={styles.stockHint}>
              Current: {stockProduct.available} available
              {stockProduct.variant ? ` · ${stockProduct.variant}` : ''}
            </Text>
            <Field
              label="Available quantity"
              value={stockQty}
              onChangeText={setStockQty}
              keyboardType="number-pad"
              placeholder="0"
            />
            <Button
              title={stockBusy ? 'Saving…' : 'Save stock'}
              onPress={submitStock}
              disabled={stockBusy}
            />
            <Button title="Cancel" variant="ghost" onPress={closeStockSheet} />
          </>
        ) : null}
      </SheetModal>
    </PageCanvas>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: 'rgba(47, 158, 109, 0.12)',
    borderRadius: radii.md,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: 'rgba(47, 158, 109, 0.28)',
  },
  bannerText: { color: colors.success, fontWeight: '600', flex: 1, fontSize: 13 },
  bannerDismiss: { color: colors.success, fontWeight: '700', fontSize: 12 },
  count: { ...typography.caption, color: colors.textMuted },
  panel: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowLast: { borderBottomWidth: 0 },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(91, 33, 182, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconLow: { backgroundColor: 'rgba(217, 119, 6, 0.12)' },
  iconOut: { backgroundColor: 'rgba(220, 38, 38, 0.12)' },
  rowBody: { flex: 1, minWidth: 0 },
  rowTitle: { ...typography.label, fontWeight: '600', color: colors.text },
  rowMeta: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
  qty: { ...typography.label, fontWeight: '700', color: colors.primary },
  event: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  eventDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  stockHint: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.sm,
  },
});
