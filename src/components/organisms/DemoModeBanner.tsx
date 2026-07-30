import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppStore } from '@/src/store/appStore';
import { useBreakpoint } from '@/src/hooks/useBreakpoint';
import { colors, radii, spacing } from '@/src/theme';

export function DemoModeBanner() {
  const demoMode = useAppStore((s) => s.demoMode);
  const business = useAppStore((s) => s.business);
  const resetDemo = useAppStore((s) => s.resetDemo);
  const exitDemo = useAppStore((s) => s.exitDemo);
  const startTour = useAppStore((s) => s.startTour);
  const router = useRouter();
  const { isLarge } = useBreakpoint();
  const [confirm, setConfirm] = useState<'exit' | 'reset' | null>(null);
  const [collapsed, setCollapsed] = useState(false);

  if (!demoMode) return null;

  return (
    <>
      <View style={styles.banner}>
        <View style={styles.badge}>
          <Ionicons name="sparkles-outline" size={12} color={colors.white} />
          <Text style={styles.badgeText}>Demo</Text>
        </View>
        {!collapsed ? (
          <Text style={styles.copy} numberOfLines={1}>
            Exploring <Text style={styles.strong}>{business?.name ?? 'demo business'}</Text> — changes
            won't affect real data.
          </Text>
        ) : null}
        <View style={styles.actions}>
          <Pressable style={styles.chip} onPress={startTour}>
            <Ionicons name="play-circle-outline" size={14} color={colors.primary} />
            <Text style={styles.chipText}>Tour</Text>
          </Pressable>
          {isLarge ? (
            <Pressable style={styles.chip} onPress={() => setConfirm('reset')}>
              <Ionicons name="refresh-outline" size={14} color={colors.primary} />
              <Text style={styles.chipText}>Reset</Text>
            </Pressable>
          ) : null}
          <Pressable style={styles.exit} onPress={() => setConfirm('exit')}>
            <Text style={styles.exitText}>Exit</Text>
          </Pressable>
          {!isLarge ? (
            <Pressable onPress={() => setCollapsed((c) => !c)} hitSlop={8}>
              <Ionicons name={collapsed ? 'chevron-down' : 'close'} size={16} color={colors.primary} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <Modal visible={!!confirm} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {confirm === 'exit' ? 'Exit demo mode?' : 'Reset demo business?'}
            </Text>
            <Text style={styles.modalBody}>
              {confirm === 'exit'
                ? "You'll leave the sample business. Demo changes stay on this device until reset."
                : 'Demo records will be restored to the original Chinedu Gadgets seed.'}
            </Text>
            <View style={styles.modalActions}>
              <Pressable style={styles.modalGhost} onPress={() => setConfirm(null)}>
                <Text style={styles.modalGhostText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={styles.modalPrimary}
                onPress={() => {
                  if (confirm === 'reset') resetDemo();
                  else {
                    exitDemo();
                    router.replace('/(auth)/login');
                  }
                  setConfirm(null);
                }}>
                <Text style={styles.modalPrimaryText}>
                  {confirm === 'exit' ? 'Exit demo' : 'Reset'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    backgroundColor: 'rgba(75, 31, 166, 0.1)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(75, 31, 166, 0.15)',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  copy: { flex: 1, color: colors.primary, fontSize: 12 },
  strong: { fontWeight: '800' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.white,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: 'rgba(75, 31, 166, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  chipText: { color: colors.primary, fontSize: 11, fontWeight: '700' },
  exit: {
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  exitText: { color: colors.white, fontSize: 11, fontWeight: '700' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  modalTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
  modalBody: { fontSize: 14, color: colors.textMuted, lineHeight: 20 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  modalGhost: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalGhostText: { fontWeight: '600', color: colors.text },
  modalPrimary: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
  },
  modalPrimaryText: { fontWeight: '700', color: colors.white },
});
