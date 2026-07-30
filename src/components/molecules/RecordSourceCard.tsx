import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBadge } from '@/src/components/atoms/StatusBadge';
import { useBreakpoint } from '@/src/hooks/useBreakpoint';
import { colors, radii, spacing, typography } from '@/src/theme';

export function RecordSourceCard({
  title,
  description,
  status,
  icon,
  onPress,
  disabled,
}: {
  title: string;
  description: string;
  status?: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  disabled?: boolean;
}) {
  const { isLarge } = useBreakpoint();
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.sourceCard,
        { width: isLarge ? '48.5%' : '100%' },
        disabled && { opacity: 0.55 },
      ]}>
      <View style={styles.sourceIcon}>
        <Ionicons name={icon} size={22} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <View style={styles.sourceTitleRow}>
          <Text style={styles.sourceTitle}>{title}</Text>
          {status ? (
            <StatusBadge tone={status === 'Available' ? 'success' : 'neutral'}>{status}</StatusBadge>
          ) : null}
        </View>
        <Text style={styles.sourceDesc}>{description}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  sourceCard: {
    flexDirection: 'row',
    gap: spacing.md,
    borderRadius: radii.xl,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.2)',
    backgroundColor: colors.surface,
    padding: spacing.md,
    marginBottom: spacing.sm,
    shadowColor: colors.primary,
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  sourceIcon: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(75, 31, 166, 0.14)',
  },
  sourceTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 4,
  },
  sourceTitle: { fontWeight: '700', fontSize: 16, color: colors.text, flex: 1 },
  sourceDesc: { ...typography.caption, color: colors.textMuted },
});
