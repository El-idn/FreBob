import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Enter, EnterFade } from '@/src/components/atoms';
import { DashEmptyState, Panel, PeriodTabs, SurfaceHeader } from '@/src/components/molecules';
import { PageCanvas } from '@/src/components/organisms';
import { Button } from '@/src/components/atoms/Button';
import { useAppStore } from '@/src/store/appStore';
import type { NotificationKind } from '@/src/types';
import { colors, radii, typography } from '@/src/theme';

type Filter = 'all' | 'unread';

const iconFor: Record<NotificationKind, keyof typeof Ionicons.glyphMap> = {
  inventory: 'alert-circle-outline',
  payment: 'card-outline',
  order: 'cart-outline',
  system: 'notifications-outline',
};

export default function NotificationsScreen() {
  const items = useAppStore((s) => s.notifications);
  const refreshNotifications = useAppStore((s) => s.refreshNotifications);
  const markNotificationRead = useAppStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useAppStore((s) => s.markAllNotificationsRead);
  const dismissNotification = useAppStore((s) => s.dismissNotification);
  const [filter, setFilter] = useState<Filter>('all');

  useEffect(() => {
    refreshNotifications();
  }, [refreshNotifications]);

  const visible = items.filter((n) => (filter === 'unread' ? !n.read : true));

  return (
    <PageCanvas>
      <EnterFade>
        <SurfaceHeader
          brand
          title="Alerts"
          subtitle="Sales recorded, stock, payments and order alerts from your live records."
          right={
            items.some((n) => !n.read) ? (
              <Button
                title="Mark all read"
                variant="outline"
                size="md"
                onPress={markAllNotificationsRead}
              />
            ) : undefined
          }
        />
      </EnterFade>

      <PeriodTabs
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'all', label: 'All' },
          { value: 'unread', label: 'Unread' },
        ]}
      />

      {visible.length === 0 ? (
        <DashEmptyState
          icon="notifications-outline"
          title="You're all caught up"
          description={
            filter === 'unread'
              ? 'No unread alerts. Switch to All to see recent history.'
              : 'No notifications yet. Approved sales, stock and payment alerts will appear here.'
          }
        />
      ) : (
        visible.map((n, i) => (
          <Enter key={n.id} delay={Math.min(40 + i * 35, 200)}>
            <Panel style={!n.read ? styles.unreadPanel : undefined}>
              <View style={styles.row}>
                <View style={[styles.icon, !n.read && styles.iconUnread]}>
                  <Ionicons
                    name={iconFor[n.kind]}
                    size={16}
                    color={!n.read ? colors.primary : colors.textMuted}
                  />
                </View>
                <Pressable
                  style={{ flex: 1 }}
                  onPress={() => {
                    markNotificationRead(n.id);
                    if (n.href) router.push(n.href as never);
                  }}>
                  <Text style={styles.title}>
                    {!n.read ? '● ' : ''}
                    {n.title}
                  </Text>
                  <Text style={styles.body}>{n.body}</Text>
                  <Text style={typography.caption}>
                    {new Date(n.createdAt).toLocaleString()}
                  </Text>
                </Pressable>
                <Pressable onPress={() => dismissNotification(n.id)} hitSlop={8}>
                  <Text style={styles.dismiss}>Dismiss</Text>
                </Pressable>
              </View>
            </Panel>
          </Enter>
        ))
      )}
    </PageCanvas>
  );
}

const styles = StyleSheet.create({
  unreadPanel: {
    backgroundColor: 'rgba(245, 241, 252, 0.95)',
    borderColor: 'rgba(75, 31, 166, 0.28)',
  },
  row: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  icon: {
    width: 36,
    height: 36,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(75, 31, 166, 0.12)',
  },
  iconUnread: {
    backgroundColor: colors.secondary,
    borderColor: 'rgba(75, 31, 166, 0.18)',
  },
  title: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 4 },
  body: { ...typography.caption, color: colors.textMuted, marginBottom: 4 },
  dismiss: { color: colors.textSubtle, fontSize: 11, fontWeight: '600' },
});
