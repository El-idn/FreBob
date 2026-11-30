import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Enter, EnterFade, EnterUp, InitialAvatar, SectionLabel, StatusBadge } from '@/src/components/atoms';
import {
  DashEmptyState,
  GradientMetricHero,
  ListRow,
  PeriodTabs,
  ScreenActionHeader,
  SearchField,
} from '@/src/components/molecules';
import { PageCanvas } from '@/src/components/organisms';
import { Button } from '@/src/components/atoms/Button';
import { isApiEnabled } from '@/src/lib/api';
import { formatNaira } from '@/src/lib/money';
import { useAppStore } from '@/src/store/appStore';
import { colors, radii, spacing } from '@/src/theme';

type Filter = 'all' | 'owed' | 'settled';
type Sort = 'name' | 'balance';

export default function CustomersScreen() {
  const customers = useAppStore((s) => s.customers);
  const orders = useAppStore((s) => s.orders);
  const loadOlderCustomers = useAppStore((s) => s.loadOlderCustomers);
  const customersNextCursor = useAppStore((s) => s.customersNextCursor);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState<Sort>('balance');
  const [loadingOlder, setLoadingOlder] = useState(false);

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

  async function onLoadOlder() {
    if (loadingOlder) return;
    setLoadingOlder(true);
    try {
      await loadOlderCustomers();
    } finally {
      setLoadingOlder(false);
    }
  }

  const listHeader = (
    <View style={styles.headerBlock}>
      <EnterFade>
        <ScreenActionHeader
          eyebrow="Customers"
          title="Who buys from you"
          onAdd={() => router.push('/(app)/add-record')}
          addAccessibilityLabel="Add record"
          addIcon="person-add-outline"
        />
      </EnterFade>

      <EnterUp delay={80}>
        <GradientMetricHero
          eyebrow="Total outstanding"
          value={formatNaira(owed)}
          meta={`${customers.length} customer${customers.length === 1 ? '' : 's'} · ${owing.length} still owing`}>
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
        </GradientMetricHero>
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
    </View>
  );

  return (
    <PageCanvas scroll={false}>
      <FlatList
        style={styles.list}
        data={filtered}
        keyExtractor={(c) => c.id}
        ListHeaderComponent={listHeader}
        ListFooterComponent={
          isApiEnabled() && customersNextCursor ? (
            <View style={styles.footer}>
              <Button
                title={loadingOlder ? 'Loading…' : 'Load older customers'}
                variant="outline"
                onPress={() => void onLoadOlder()}
                disabled={loadingOlder}
              />
            </View>
          ) : null
        }
        ListEmptyComponent={
          <DashEmptyState
            title="No customers"
            description="Approve an extraction to create one."
            icon="people-outline"
            action={<Button title="Add record" onPress={() => router.push('/(app)/add-record')} />}
          />
        }
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item: c, index }) => {
          const count = orders.filter((o) => o.customerId === c.id).length;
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
                title={c.name}
                subtitle={`${c.phone ?? 'No phone'} · ${count} order${count === 1 ? '' : 's'}`}
                left={<InitialAvatar name={c.name} accent={c.balanceOwed > 0} />}
                right={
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
                }
                onPress={() =>
                  router.push({ pathname: '/(app)/customers/[id]', params: { id: c.id } })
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
    fontSize: 10,
    fontWeight: '600',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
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
  sortTxtOn: { color: colors.primary, fontWeight: '700' },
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
  owingAmount: { fontSize: 13, fontWeight: '700', color: colors.accentDark },
  footer: { marginTop: spacing.md, marginBottom: spacing.sm },
});
