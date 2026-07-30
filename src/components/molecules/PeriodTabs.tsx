import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii } from '@/src/theme';

export function PeriodTabs<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <View style={styles.tabs}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            style={[styles.tab, active && styles.tabActive]}>
            <Text style={[styles.tabText, active && styles.tabTextActive]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: 'rgba(75, 31, 166, 0.06)',
    borderRadius: radii.full,
    padding: 4,
    gap: 4,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: 'rgba(75, 31, 166, 0.12)',
  },
  tab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radii.full },
  tabActive: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(75, 31, 166, 0.2)',
    shadowColor: colors.primary,
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  tabText: { fontSize: 13, fontWeight: '600', color: colors.textMuted },
  tabTextActive: { color: colors.primary, fontWeight: '700' },
});
