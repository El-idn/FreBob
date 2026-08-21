import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useBreakpoint } from '@/src/hooks/useBreakpoint';
import { colors, typography } from '@/src/theme';

export function ScreenActionHeader({
  eyebrow,
  title,
  onAdd,
  addAccessibilityLabel = 'Add',
  addIcon = 'add',
}: {
  eyebrow: string;
  title: string;
  onAdd: () => void;
  addAccessibilityLabel?: string;
  addIcon?: keyof typeof Ionicons.glyphMap;
}) {
  const { isLarge } = useBreakpoint();

  return (
    <View style={styles.top}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.eyebrow}>{eyebrow}</Text>
        <Text style={[styles.title, isLarge && styles.titleLarge]} numberOfLines={2}>
          {title}
        </Text>
      </View>
      <Pressable
        style={styles.addBtn}
        onPress={onAdd}
        accessibilityRole="button"
        accessibilityLabel={addAccessibilityLabel}>
        <Ionicons name={addIcon} size={addIcon === 'add' ? 22 : 20} color={colors.white} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 4,
    gap: 12,
  },
  eyebrow: { ...typography.eyebrow, opacity: 0.55 },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.3,
    lineHeight: 24,
  },
  titleLarge: { fontSize: 20, lineHeight: 26 },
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
});
