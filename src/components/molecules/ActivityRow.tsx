import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii, spacing, typography } from '@/src/theme';

export function ActivityRow({
  icon,
  title,
  time,
  amount,
  amountColor,
  badge,
  last,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  time?: string;
  amount?: string;
  amountColor?: string;
  badge?: ReactNode;
  last?: boolean;
}) {
  return (
    <View style={[styles.activity, last && styles.activityLast]}>
      <View style={styles.activityIcon}>
        <Ionicons name={icon} size={16} color={colors.primary} />
      </View>
      <View style={styles.activityBody}>
        <Text style={styles.activityTitle} numberOfLines={2}>
          {title}
        </Text>
        {time ? <Text style={styles.activityTime}>{time}</Text> : null}
      </View>
      <View style={styles.activityMeta}>
        {amount ? (
          <Text
            style={[styles.activityAmount, amountColor ? { color: amountColor } : null]}
            numberOfLines={1}>
            {amount}
          </Text>
        ) : null}
        {badge}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  activity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(75, 31, 166, 0.12)',
  },
  activityLast: { borderBottomWidth: 0 },
  activityIcon: {
    width: 36,
    height: 36,
    borderRadius: radii.sm,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  activityBody: {
    flex: 1,
    minWidth: 0,
    paddingRight: spacing.sm,
  },
  activityTitle: { fontSize: 13, color: colors.text, fontWeight: '600' },
  activityTime: { ...typography.caption, marginTop: 2 },
  activityMeta: {
    alignItems: 'flex-end',
    gap: 4,
    flexShrink: 0,
    maxWidth: '38%',
  },
  activityAmount: { fontSize: 13, fontWeight: '700', color: colors.text },
});
