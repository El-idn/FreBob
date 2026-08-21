import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Enter, EnterFade, SectionLabel, StatusBadge } from '@/src/components/atoms';
import { KpiPill, KpiPillRow, SurfaceHeader } from '@/src/components/molecules';
import { PageCanvas } from '@/src/components/organisms';
import { Button } from '@/src/components/atoms/Button';
import { formatNaira } from '@/src/lib/money';
import { showAlert } from '@/src/lib/alert';
import { useAppStore } from '@/src/store/appStore';
import { colors, radii, spacing, typography } from '@/src/theme';

type SetupItem = {
  key: string;
  title: string;
  hint: string;
  icon: keyof typeof Ionicons.glyphMap;
  done: boolean;
};

export default function ProfileScreen() {
  const user = useAppStore((s) => s.user);
  const business = useAppStore((s) => s.business);
  const orders = useAppStore((s) => s.orders);
  const customers = useAppStore((s) => s.customers);
  const products = useAppStore((s) => s.products);
  const signOut = useAppStore((s) => s.signOut);

  const firstName = user?.name?.split(' ')[0] ?? 'You';
  const initials = firstName.slice(0, 1).toUpperCase();
  const totalSales = useMemo(
    () => orders.filter((o) => o.orderStatus !== 'cancelled').reduce((s, o) => s + o.total, 0),
    [orders],
  );

  const setupItems: SetupItem[] = useMemo(
    () => [
      {
        key: 'details',
        title: 'Business details',
        hint: 'Name, category, and location on file',
        icon: 'storefront-outline',
        done: Boolean(business?.name),
      },
      {
        key: 'products',
        title: 'Initial products added',
        hint: 'At least one product in inventory',
        icon: 'cube-outline',
        done: products.length > 0,
      },
      {
        key: 'payments',
        title: 'Payment channels',
        hint: 'Cash, transfer, or POS preferences',
        icon: 'card-outline',
        done: false,
      },
      {
        key: 'team',
        title: 'Team members invited',
        hint: 'Invite staff when you are ready',
        icon: 'people-outline',
        done: false,
      },
    ],
    [business?.name, products.length],
  );

  const doneCount = setupItems.filter((i) => i.done).length;
  const setupComplete = doneCount === setupItems.length;
  const progress = doneCount / setupItems.length;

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
        <View style={styles.setupCard}>
          <View style={styles.setupHeader}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={styles.setupTitle}>Business setup</Text>
              <Text style={styles.setupProgress}>
                {setupComplete
                  ? 'All steps complete'
                  : `${doneCount} of ${setupItems.length} complete`}
              </Text>
            </View>
            {setupComplete ? (
              <View style={styles.completeBadge}>
                <Ionicons name="checkmark-circle" size={16} color={colors.success} />
                <Text style={styles.completeBadgeText}>Ready</Text>
              </View>
            ) : (
              <Text style={styles.setupPct}>{Math.round(progress * 100)}%</Text>
            )}
          </View>

          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${Math.max(progress * 100, 4)}%` }]} />
          </View>

          <View style={styles.setupList}>
            {setupItems.map((item, index) => (
              <View
                key={item.key}
                style={[
                  styles.setupRow,
                  index === setupItems.length - 1 && styles.setupRowLast,
                  item.done && styles.setupRowDone,
                ]}>
                <View style={[styles.setupIcon, item.done ? styles.setupIconDone : styles.setupIconPending]}>
                  <Ionicons
                    name={item.icon}
                    size={18}
                    color={item.done ? colors.success : colors.primary}
                  />
                </View>
                <View style={styles.setupBody}>
                  <Text style={[styles.setupItemTitle, item.done && styles.setupItemTitleDone]}>
                    {item.title}
                  </Text>
                  <Text style={styles.setupHint}>{item.hint}</Text>
                </View>
                {item.done ? (
                  <Ionicons name="checkmark-circle" size={22} color={colors.success} />
                ) : (
                  <View style={styles.pendingRing} />
                )}
              </View>
            ))}
          </View>

          {setupComplete ? (
            <View style={styles.setupFooter}>
              <Ionicons name="sparkles-outline" size={16} color={colors.primary} />
              <Text style={styles.setupFooterText}>Setup complete — your FreBob profile is ready.</Text>
            </View>
          ) : (
            <Pressable
              style={({ pressed }) => [styles.continueBtn, pressed && { opacity: 0.88 }]}
              onPress={() => router.push('/(app)/settings.business')}>
              <Text style={styles.continueBtnText}>Continue setup</Text>
              <Ionicons name="arrow-forward" size={16} color={colors.primary} />
            </Pressable>
          )}
        </View>
      </Enter>

      <Enter delay={160}>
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
  avatarText: { color: colors.white, fontSize: 22, fontWeight: '700' },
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
  name: { fontSize: 18, fontWeight: '700', color: colors.primary, flexShrink: 1 },
  biz: { ...typography.caption, marginTop: 2 },
  contact: { marginTop: 6, gap: 2 },
  contactItem: { ...typography.caption, color: colors.textMuted },

  setupCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.2)',
    padding: spacing.md,
    gap: spacing.md,
    shadowColor: colors.primary,
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  setupHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  setupTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: -0.2,
  },
  setupProgress: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  setupPct: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },
  completeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(47, 158, 109, 0.12)',
    borderRadius: radii.full,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: 'rgba(47, 158, 109, 0.28)',
  },
  completeBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.success,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(75, 31, 166, 0.1)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
  setupList: {
    gap: 0,
  },
  setupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(75, 31, 166, 0.12)',
  },
  setupRowLast: { borderBottomWidth: 0, paddingBottom: 2 },
  setupRowDone: { opacity: 0.72 },
  setupIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  setupIconPending: {
    backgroundColor: colors.secondary,
    borderColor: 'rgba(75, 31, 166, 0.2)',
  },
  setupIconDone: {
    backgroundColor: 'rgba(47, 158, 109, 0.1)',
    borderColor: 'rgba(47, 158, 109, 0.28)',
  },
  setupBody: { flex: 1, minWidth: 0, gap: 2 },
  setupItemTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
  },
  setupItemTitleDone: {
    color: colors.textMuted,
  },
  setupHint: {
    ...typography.caption,
    color: colors.textSubtle,
  },
  pendingRing: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'rgba(75, 31, 166, 0.28)',
  },
  continueBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: radii.full,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.28)',
    backgroundColor: colors.secondary,
  },
  continueBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  setupFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: radii.md,
    backgroundColor: colors.secondary,
    borderWidth: 1,
    borderColor: 'rgba(75, 31, 166, 0.14)',
  },
  setupFooterText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
});
