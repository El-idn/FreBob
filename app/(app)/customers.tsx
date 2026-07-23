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

type Filter = 'all' | 'owed' | 'settled';
type Sort = 'name' | 'balance';

export default function CustomersScreen() {
  const { isLarge } = useBreakpoint();
  const customers = useAppStore((s) => s.customers);
  const orders = useAppStore((s) => s.orders);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState<Sort>('balance');

  const filtered = useMemo(() => {
    let list = customers.filter(
      (c) =>
        !q.trim() ||
        c.name.toLowerCase().includes(q.toLowerCase()) ||
        (c.phone ?? '').includes(q),
    );
    if (filter === 'owed') list = list.filter((c) => c.balanceOwed > 0);
    if (filter === 'settled') list = list.filter((c) => c.balanceOwed <= 0);
    list = [...list].sort((a, b) =>
      sort === 'balance' ? b.balanceOwed - a.balanceOwed : a.name.localeCompare(b.name),
    );
    return list;
  }, [customers, q, filter, sort]);

  const owed = customers.reduce((s, c) => s + c.balanceOwed, 0);
  const owing = customers.filter((c) => c.balanceOwed > 0);
  const settled = customers.filter((c) => c.balanceOwed <= 0).length;

  return (
    <PageCanvas>
      <EnterFade>
        <View style={styles.top}>
          <View>
            <Text style={styles.eyebrow}>Customers</Text>
            <Text style={[styles.title, isLarge && styles.titleLarge]}>Who buys from you</Text>
          </View>
          <Pressable
            style={styles.addBtn}
            onPress={() => router.push('/(app)/add-record')}
            accessibilityLabel="Add record">
            <Ionicons name="person-add-outline" size={20} color={colors.white} />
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
          <Text style={styles.heroEyebrow}>Total outstanding</Text>
          <Text style={styles.heroValue}>{formatNaira(owed)}</Text>
          <Text style={styles.heroMeta}>
            {customers.length} customer{customers.length === 1 ? '' : 's'} · {owing.length} still
            owing
          </Text>
          {owing.length > 0 ? (
            <View style={styles.owingChip}>
              <Ionicons name="alert-circle" size={16} color={colors.accentDark} />
              <Text style={styles.owingText} numberOfLines={2}>
                {owing
                  .slice(0, 2)
                  .map((c) => `${c.name} (${formatNaira(c.balanceOwed)})`)
                  .join(' · ')}
                {owing.length > 2 ? ` +${owing.length - 2} more` : ''}
              </Text>
            </View>
          ) : (
            <View style={styles.clearChip}>
              <Ionicons name="checkmark-circle" size={16} color={colors.success} />
              <Text style={styles.clearText}>Everyone is settled — nice work.</Text>
            </View>
          )}
        </LinearGradient>
      </EnterUp>

      <Enter delay={140}>
        <View style={styles.statRow}>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Customers</Text>
            <Text style={styles.statValue}>{customers.length}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Owing</Text>
            <Text style={[styles.statValue, { color: colors.accentDark }]}>{owing.length}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Settled</Text>
            <Text style={[styles.statValue, { color: colors.success }]}>{settled}</Text>
          </View>
        </View>
      </Enter>

      <SearchField value={q} onChangeText={setQ} placeholder="Search name or phone…" />

      <View style={styles.toolbar}>
        <PeriodTabs
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: 'All' },
            { value: 'owed', label: 'Owed' },
            { value: 'settled', label: 'Settled' },
          ]}
        />
        <View style={styles.sortSeg}>
          <Pressable
            onPress={() => setSort('balance')}
            style={[styles.sortBtn, sort === 'balance' && styles.sortBtnOn]}>
            <Text style={[styles.sortTxt, sort === 'balance' && styles.sortTxtOn]}>Balance</Text>
          </Pressable>
          <Pressable
            onPress={() => setSort('name')}
            style={[styles.sortBtn, sort === 'name' && styles.sortBtnOn]}>
            <Text style={[styles.sortTxt, sort === 'name' && styles.sortTxtOn]}>A–Z</Text>
          </Pressable>
        </View>
      </View>

      <SectionLabel>Directory</SectionLabel>

      {filtered.length === 0 ? (
        <DashEmptyState
          title="No customers"
          description="Approve an extraction to create one."
          icon="people-outline"
          action={<Button title="Add record" onPress={() => router.push('/(app)/add-record')} />}
        />
      ) : (
        <Enter delay={180}>
          <View style={styles.panel}>
            {filtered.map((c, i) => {
              const count = orders.filter((o) => o.customerId === c.id).length;
              const last = i === filtered.length - 1;
              return (
                <Pressable
                  key={c.id}
                  onPress={() =>
                    router.push({ pathname: '/(app)/customers/[id]', params: { id: c.id } })
                  }
                  style={({ pressed }) => [
                    styles.row,
                    last && styles.rowLast,
                    pressed && styles.rowPressed,
                  ]}>
                  <View style={[styles.avatar, c.balanceOwed > 0 && styles.avatarOwing]}>
                    <Text style={styles.avatarText}>{c.name.slice(0, 1)}</Text>
                  </View>
                  <View style={styles.rowBody}>
                    <Text style={styles.rowTitle} numberOfLines={1}>
                      {c.name}
                    </Text>
                    <Text style={styles.rowMeta} numberOfLines={1}>
                      {c.phone ?? 'No phone'} · {count} order{count === 1 ? '' : 's'}
                    </Text>
                  </View>
                  <View style={styles.rowRight}>
                    {c.balanceOwed > 0 ? (
                      <>
                        <Text style={styles.owingAmount}>{formatNaira(c.balanceOwed)}</Text>
                        <StatusBadge tone="warning">Owes</StatusBadge>
                      </>
                    ) : (
                      <StatusBadge tone="success">Settled</StatusBadge>
                    )}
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
    marginBottom: 6,
  },
  owingChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.accentLight,
    borderRadius: radii.md,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'rgba(247, 147, 30, 0.4)',
    marginTop: 4,
  },
  owingText: { flex: 1, color: colors.accentDark, fontSize: 13, fontWeight: '600' },
  clearChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: radii.md,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginTop: 4,
  },
  clearText: { color: 'rgba(255,255,255,0.92)', fontSize: 13, fontWeight: '600' },
  statRow: { flexDirection: 'row', gap: 10 },
  stat: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.18)',
    shadowColor: colors.primary,
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.primary,
    marginTop: 2,
  },
  toolbar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  sortSeg: {
    flexDirection: 'row',
    backgroundColor: 'rgba(75, 31, 166, 0.06)',
    borderRadius: radii.full,
    padding: 3,
    borderWidth: 1,
    borderColor: 'rgba(75, 31, 166, 0.12)',
  },
  sortBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: radii.full },
  sortBtnOn: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(75, 31, 166, 0.2)',
  },
  sortTxt: { fontSize: 12, fontWeight: '600', color: colors.textMuted },
  sortTxtOn: { color: colors.primary, fontWeight: '800' },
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
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.18)',
  },
  avatarOwing: {
    borderColor: 'rgba(247, 147, 30, 0.55)',
    backgroundColor: colors.accentLight,
  },
  avatarText: { color: colors.primary, fontWeight: '800', fontSize: 16 },
  rowBody: { flex: 1, minWidth: 0, gap: 2 },
  rowTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  rowMeta: { ...typography.caption, color: colors.textMuted },
  rowRight: { alignItems: 'flex-end', gap: 6 },
  owingAmount: { fontSize: 14, fontWeight: '800', color: colors.accentDark },
});
