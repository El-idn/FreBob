import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import {
  DashEmptyState,
  Enter,
  EnterFade,
  EnterUp,
  PageCanvas,
  PeriodTabs,
  SearchField,
  SectionLabel,
  StatusBadge,
} from '@/src/components/dash';
import { Button } from '@/src/components/ui/Button';
import { formatNaira } from '@/src/lib/money';
import { useAppStore } from '@/src/store/appStore';
import { useBreakpoint } from '@/src/hooks/useBreakpoint';
import { colors, radii, spacing, typography } from '@/src/theme';

type PayFilter = 'all' | 'paid' | 'unpaid' | 'partial';

export default function OrdersScreen() {
  const { isLarge } = useBreakpoint();
  const orders = useAppStore((s) => s.orders);
  const [q, setQ] = useState('');
  const [pay, setPay] = useState<PayFilter>('all');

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
  const unpaidCount = orders.filter((o) => o.paymentStatus !== 'paid' && o.orderStatus !== 'cancelled')
    .length;

  return (
    <PageCanvas>
      <EnterFade>
        <View style={styles.top}>
          <View>
            <Text style={styles.eyebrow}>Orders</Text>
            <Text style={[styles.title, isLarge && styles.titleLarge]}>Sales ledger</Text>
          </View>
          <Pressable
            style={styles.addBtn}
            onPress={() => router.push('/(app)/add-record')}
            accessibilityLabel="Capture sale">
            <Ionicons name="add" size={22} color={colors.white} />
          </Pressable>
        </View>
      </EnterFade>

      <EnterUp delay={80}>
        <LinearGradient
          colors={['#5A2ABF', '#4B1FA6', '#3A1685']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}>
          <View style={styles.heroOrb} />
          <Text style={styles.heroEyebrow}>Outstanding balance</Text>
          <Text style={styles.heroValue}>{formatNaira(outstanding)}</Text>
          <Text style={styles.heroMeta}>
            {orders.length} order{orders.length === 1 ? '' : 's'} · {formatNaira(paidTotal)} collected
          </Text>
          <View style={styles.heroPills}>
            <View style={styles.heroPill}>
              <Text style={styles.heroPillLabel}>Need follow-up</Text>
              <Text style={styles.heroPillValue}>{unpaidCount}</Text>
            </View>
            <View style={[styles.heroPill, styles.heroPillAccent]}>
              <Text style={[styles.heroPillLabel, styles.heroPillLabelDark]}>Collected</Text>
              <Text style={[styles.heroPillValue, styles.heroPillValueDark]}>
                {formatNaira(paidTotal)}
              </Text>
            </View>
          </View>
        </LinearGradient>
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

      {filtered.length === 0 ? (
        <DashEmptyState
          title="No orders yet"
          description="Capture a conversation and approve it to create an order."
          icon="cart-outline"
          action={<Button title="Add record" onPress={() => router.push('/(app)/add-record')} />}
        />
      ) : (
        <Enter delay={180}>
          <View style={styles.panel}>
            {filtered.map((o, i) => {
              const last = i === filtered.length - 1;
              const product = o.items[0]?.productName ?? 'Items';
              return (
                <Pressable
                  key={o.id}
                  onPress={() =>
                    router.push({ pathname: '/(app)/order/[id]', params: { id: o.id } })
                  }
                  style={({ pressed }) => [
                    styles.row,
                    last && styles.rowLast,
                    pressed && styles.rowPressed,
                  ]}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{o.customerName.slice(0, 1)}</Text>
                  </View>
                  <View style={styles.rowBody}>
                    <Text style={styles.rowTitle} numberOfLines={1}>
                      {o.customerName}
                    </Text>
                    <Text style={styles.rowMeta} numberOfLines={1}>
                      {product} · {o.source}
                    </Text>
                  </View>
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
                </Pressable>
              );
            })}
          </View>
        </Enter>
      )}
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
  hero: {
    borderRadius: radii.xxl,
    padding: spacing.lg,
    gap: 6,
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
    width: 140,
    height: 140,
    borderRadius: 70,
    right: -30,
    top: -40,
    backgroundColor: 'rgba(247, 147, 30, 0.22)',
  },
  heroEyebrow: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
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
    fontWeight: '500',
    marginBottom: 8,
  },
  heroPills: { flexDirection: 'row', gap: 10, marginTop: 4 },
  heroPill: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: radii.md,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  heroPillAccent: {
    backgroundColor: colors.accentLight,
    borderColor: 'rgba(247, 147, 30, 0.45)',
  },
  heroPillLabel: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  heroPillLabelDark: { color: colors.accentDark },
  heroPillValue: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '800',
    marginTop: 2,
  },
  heroPillValueDark: { color: colors.accentDark },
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
  rowPressed: { opacity: 0.82 },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.18)',
  },
  avatarText: { color: colors.primary, fontWeight: '800', fontSize: 15 },
  rowBody: { flex: 1, minWidth: 0, gap: 2 },
  rowTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  rowMeta: { ...typography.caption, color: colors.textMuted },
  rowRight: { alignItems: 'flex-end', gap: 6 },
  amount: { fontSize: 14, fontWeight: '800' },
});
