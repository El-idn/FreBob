import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Enter,
  EnterFade,
  KpiPill,
  KpiPillRow,
  ListRow,
  PageCanvas,
  Panel,
  SectionLabel,
  StatusBadge,
  SurfaceHeader,
} from '@/src/components/dash';
import { Button } from '@/src/components/ui/Button';
import { formatNaira } from '@/src/lib/money';
import { showAlert } from '@/src/lib/alert';
import { useAppStore } from '@/src/store/appStore';
import { colors, radii, spacing, typography } from '@/src/theme';

export default function ProfileScreen() {
  const user = useAppStore((s) => s.user);
  const business = useAppStore((s) => s.business);
  const orders = useAppStore((s) => s.orders);
  const customers = useAppStore((s) => s.customers);
  const products = useAppStore((s) => s.products);
  const signOut = useAppStore((s) => s.signOut);
  const enterDemo = useAppStore((s) => s.enterDemo);
  const demoMode = useAppStore((s) => s.demoMode);

  const firstName = user?.name?.split(' ')[0] ?? 'You';
  const initials = firstName.slice(0, 1).toUpperCase();
  const totalSales = useMemo(
    () => orders.filter((o) => o.orderStatus !== 'cancelled').reduce((s, o) => s + o.total, 0),
    [orders],
  );

  return (
    <PageCanvas>
      <EnterFade>
        <SurfaceHeader brand title="Your account" subtitle="You and your business" />
      </EnterFade>

      <Enter delay={40}>
        <View style={styles.hero}>
          <View style={styles.avatarWrap}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <Pressable
              style={styles.cam}
              onPress={() => showAlert('Photo', 'Photo upload coming soon.')}>
              <Ionicons name="camera-outline" size={14} color={colors.primary} />
            </Pressable>
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <View style={styles.nameRow}>
              <Text style={styles.name} numberOfLines={1}>
                {user?.name}
              </Text>
              <StatusBadge tone="success">Verified</StatusBadge>
            </View>
            <Text style={styles.biz} numberOfLines={1}>
              {business?.name}
            </Text>
            <View style={styles.contact}>
              <Text style={styles.contactItem}>
                <Ionicons name="mail-outline" size={12} color={colors.textMuted} /> {user?.email}
              </Text>
              <Text style={styles.contactItem}>
                <Ionicons name="location-outline" size={12} color={colors.textMuted} />{' '}
                {business?.location ?? '—'}
              </Text>
            </View>
          </View>
          <Button
            title="Edit"
            variant="outline"
            size="md"
            onPress={() => router.push('/(app)/settings.business')}
          />
        </View>
      </Enter>

      <Enter delay={80}>
        <SectionLabel>Lifetime</SectionLabel>
        <KpiPillRow>
          <KpiPill label="Orders" value={String(orders.length)} />
          <KpiPill label="Customers" value={String(customers.length)} />
          <KpiPill label="Sales value" value={formatNaira(totalSales)} accent />
          <KpiPill label="Loyalty tier" value="Gold" />
        </KpiPillRow>
      </Enter>

      <Enter delay={120}>
        <SectionLabel>Business setup</SectionLabel>
        <Panel padded={false}>
          <ListRow
            title="Business details"
            right={<StatusBadge tone={business?.name ? 'success' : 'neutral'}>{business?.name ? 'Done' : 'Pending'}</StatusBadge>}
          />
          <ListRow
            title="Initial products added"
            right={
              <StatusBadge tone={products.length > 0 ? 'success' : 'neutral'}>
                {products.length > 0 ? 'Done' : 'Pending'}
              </StatusBadge>
            }
          />
          <ListRow
            title="Payment channels"
            right={<StatusBadge tone="neutral">Pending</StatusBadge>}
          />
          <ListRow
            title="Team members invited"
            right={<StatusBadge tone="neutral">Pending</StatusBadge>}
            last
          />
        </Panel>
      </Enter>

      <Enter delay={160}>
        {!demoMode ? (
          <Button
            title="Explore Demo Business"
            variant="secondary"
            onPress={() => {
              enterDemo();
              router.replace('/(app)/dashboard');
            }}
          />
        ) : null}
        <View style={{ height: spacing.sm }} />
        <Button title="Open settings" variant="outline" onPress={() => router.push('/(app)/settings')} />
        <View style={{ height: spacing.sm }} />
        <Button title="Log out" variant="ghost" onPress={signOut} />
      </Enter>
    </PageCanvas>
  );
}

const styles = StyleSheet.create({
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.glass,
    borderRadius: radii.xl,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.2)',
    padding: spacing.md,
    flexWrap: 'wrap',
    shadowColor: colors.primary,
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  avatarWrap: { position: 'relative' },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.35)',
  },
  avatarText: { color: colors.white, fontSize: 28, fontWeight: '800' },
  cam: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { fontSize: 22, fontWeight: '800', color: colors.primary, flexShrink: 1 },
  biz: { ...typography.caption, marginTop: 2 },
  contact: { marginTop: 6, gap: 2 },
  contactItem: { ...typography.caption, color: colors.textMuted },
});
