import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii, spacing, typography } from '@/src/theme';

export function QuickActionCard({
  icon,
  label,
  hint,
  primary,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  hint?: string;
  primary?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.quick, primary && styles.quickPrimary]}>
      <View style={[styles.quickIcon, primary && styles.quickIconPrimary]}>
        <Ionicons name={icon} size={20} color={primary ? colors.white : colors.primary} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.quickLabel} numberOfLines={1}>
          {label}
        </Text>
        {hint ? (
          <Text style={styles.quickHint} numberOfLines={1}>
            {hint}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  quick: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radii.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.2)',
    backgroundColor: colors.surface,
    padding: spacing.md,
    minHeight: 72,
    shadowColor: colors.primary,
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  quickPrimary: {
    borderColor: 'rgba(75, 31, 166, 0.35)',
    backgroundColor: colors.secondary,
  },
  quickIcon: {
    width: 40,
    height: 40,
    borderRadius: radii.sm,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickIconPrimary: { backgroundColor: colors.primary },
  quickLabel: { fontWeight: '700', color: colors.text, fontSize: 15 },
  quickHint: { ...typography.caption, marginTop: 2 },
});
