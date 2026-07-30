import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Enter, EnterFade, StatusBadge } from '@/src/components/atoms';
import { DashEmptyState, Panel, PeriodTabs, SearchField, SurfaceHeader } from '@/src/components/molecules';
import { PageCanvas } from '@/src/components/organisms';
import { Button } from '@/src/components/atoms/Button';
import { useBreakpoint } from '@/src/hooks/useBreakpoint';
import { formatNaira } from '@/src/lib/money';
import { useAppStore } from '@/src/store/appStore';
import { colors, spacing, typography } from '@/src/theme';

type Tab = 'confirmed' | 'suggested' | 'orders';

export default function BusinessMemoryScreen() {
  const { isLarge } = useBreakpoint();
  const memories = useAppStore((s) => s.memories);
  const orders = useAppStore((s) => s.orders);
  const confirmMemory = useAppStore((s) => s.confirmMemory);
  const dismissMemory = useAppStore((s) => s.dismissMemory);
  const [tab, setTab] = useState<Tab>('confirmed');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return memories.filter((m) => {
      if (tab === 'confirmed' && m.trust !== 'confirmed') return false;
      if (tab === 'suggested' && m.trust !== 'suggested') return false;
      if (tab === 'orders') return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.body.toLowerCase().includes(q) ||
        m.source.toLowerCase().includes(q)
      );
    });
  }, [memories, tab, query]);

  const orderSummaries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders
      .filter((o) => o.orderStatus !== 'cancelled')
      .filter((o) => {
        if (!q) return true;
        return (
          o.customerName.toLowerCase().includes(q) ||
          o.items.some((i) => i.productName.toLowerCase().includes(q))
        );
      })
      .slice(0, 20);
  }, [orders, query]);

  return (
    <PageCanvas>
      <EnterFade>
        <SurfaceHeader
          brand
          title="Business memory"
          subtitle="Only approved information becomes confirmed memory."
        />
      </EnterFade>

      <Enter delay={60}>
        <SearchField value={query} onChangeText={setQuery} placeholder="Search memory…" />
      </Enter>

      <PeriodTabs
        value={tab}
        onChange={setTab}
        options={[
          { value: 'confirmed', label: 'Approved notes' },
          { value: 'suggested', label: 'Suggested' },
          { value: 'orders', label: 'From orders' },
        ]}
      />

      {tab === 'orders' ? (
        orderSummaries.length === 0 ? (
          <DashEmptyState
            icon="cart-outline"
            title="No approved orders yet"
            description="Approve a capture to build order memory."
          />
        ) : (
          <View style={[styles.list, isLarge && styles.listLarge]}>
            {orderSummaries.map((o, i) => (
              <Enter key={o.id} delay={Math.min(80 + i * 35, 240)}>
                <Panel style={isLarge ? styles.cardLarge : undefined}>
                  <View style={styles.row}>
                    <Text style={typography.subtitle}>{o.customerName}</Text>
                    <StatusBadge tone="success">approved</StatusBadge>
                  </View>
                  <Text style={styles.body}>
                    {o.items.map((i) => `${i.quantity}× ${i.productName}`).join(', ')} —{' '}
                    {formatNaira(o.total)} (paid {formatNaira(o.amountPaid)})
                  </Text>
                  <Text style={typography.caption}>
                    {new Date(o.createdAt).toLocaleString()} · {o.source}
                  </Text>
                </Panel>
              </Enter>
            ))}
          </View>
        )
      ) : filtered.length === 0 ? (
        <DashEmptyState
          icon={tab === 'suggested' ? 'bulb-outline' : 'bookmark-outline'}
          title={tab === 'suggested' ? 'No suggestions' : 'No confirmed notes'}
          description="Approve a chat, SMS, scan or sale — FreBob stores the fact here."
        />
      ) : (
        <View style={[styles.list, isLarge && styles.listLarge]}>
          {filtered.map((m, i) => (
            <Enter key={m.id} delay={Math.min(80 + i * 35, 240)}>
              <Panel style={isLarge ? styles.cardLarge : undefined}>
                <View style={styles.row}>
                  <Text style={typography.subtitle}>{m.title}</Text>
                  <StatusBadge tone={m.trust === 'confirmed' ? 'success' : 'info'}>
                    {m.trust}
                  </StatusBadge>
                </View>
                <Text style={styles.body}>{m.body}</Text>
                <Text style={typography.caption}>
                  {m.source} · {new Date(m.createdAt).toLocaleString()}
                </Text>
                {m.trust === 'suggested' ? (
                  <View style={styles.actions}>
                    <Button
                      title="Confirm"
                      size="md"
                      onPress={() => confirmMemory(m.id)}
                      style={{ flex: 1 }}
                    />
                    <Button
                      title="Dismiss"
                      size="md"
                      variant="outline"
                      onPress={() => dismissMemory(m.id)}
                      style={{ flex: 1 }}
                    />
                  </View>
                ) : null}
              </Panel>
            </Enter>
          ))}
        </View>
      )}
    </PageCanvas>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  listLarge: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  cardLarge: { width: '48.5%' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, alignItems: 'center' },
  body: { ...typography.body, color: colors.textMuted },
  actions: { flexDirection: 'row', gap: 8, marginTop: 4 },
});