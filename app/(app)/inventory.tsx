import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Enter, EnterFade, EnterUp, SectionLabel, StatusBadge } from '@/src/components/atoms';
import {
  DashEmptyState,
  GradientMetricHero,
  HeroPill,
  HeroPillRow,
  PeriodTabs,
  SearchField,
  SheetModal,
} from '@/src/components/molecules';
import { PageCanvas } from '@/src/components/organisms';
import { Button } from '@/src/components/atoms/Button';
import { Field } from '@/src/components/molecules';
import { showAlert } from '@/src/lib/alert';
import { formatNaira } from '@/src/lib/money';
import { useAppStore } from '@/src/store/appStore';
import { useBreakpoint } from '@/src/hooks/useBreakpoint';
import { colors, radii, spacing, typography } from '@/src/theme';

type Filter = 'all' | 'in' | 'low' | 'out';

export default function InventoryScreen() {
  const { isLarge } = useBreakpoint();
  const products = useAppStore((s) => s.products);
  const events = useAppStore((s) => s.inventoryEvents);
  const addProduct = useAppStore((s) => s.addProduct);
  const [filter, setFilter] = useState<Filter>('all');
  const [q, setQ] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [variant, setVariant] = useState('');
  const [price, setPrice] = useState('');
  const [qty, setQty] = useState('10');
  const [threshold, setThreshold] = useState('5');
  const [saved, setSaved] = useState<string | null>(null);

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
        <View style={styles.top}>
          <View>
            <Text style={styles.eyebrow}>Inventory</Text>
            <Text style={[styles.title, isLarge && styles.titleLarge]}>Stock room</Text>
          </View>
          <Pressable
            style={styles.addBtn}
            onPress={() => setShowAdd(true)}
            accessibilityLabel="Add product">
            <Ionicons name="add" size={22} color={colors.white} />
          </Pressable>
        </View>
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
                <View key={p.id} style={[styles.row, last && styles.rowLast]}>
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
                </View>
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
    </PageCanvas>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  eyebrow: { ...typography.eyebrow, opacity: 0.55 },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.7,
    lineHeight: 34,
  },
  titleLarge: { fontSize: 34, lineHeight: 40 },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.35)',
    shadowColor: colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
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
  bannerText: { color: colors.success, fontWeight: '700', flex: 1 },
  bannerDismiss: { color: colors.success, fontSize: 12, fontWeight: '700' },
  count: { ...typography.caption, color: colors.textMuted, fontWeight: '600' },
  panel: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.2)',
    paddingHorizontal: spacing.md,
    shadowColor: colors.primary,
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(75, 31, 166, 0.12)',
  },
  rowLast: { borderBottomWidth: 0 },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.16)',
  },
  iconLow: {
    backgroundColor: colors.accentLight,
    borderColor: 'rgba(247, 147, 30, 0.4)',
  },
  iconOut: {
    backgroundColor: 'rgba(229, 72, 77, 0.1)',
    borderColor: 'rgba(229, 72, 77, 0.28)',
  },
  rowBody: { flex: 1, minWidth: 0, gap: 2 },
  rowTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  rowMeta: { ...typography.caption, color: colors.textMuted },
  qty: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.primary,
    minWidth: 28,
    textAlign: 'right',
  },
  event: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(75, 31, 166, 0.12)',
  },
  eventDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    marginTop: 6,
  },
});
