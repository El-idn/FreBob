import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing } from '@/src/theme';

type Props = {
  label: string;
  tone?: 'simulation' | 'warning' | 'success' | 'neutral';
};

export function Badge({ label, tone = 'neutral' }: Props) {
  return (
    <View style={[styles.base, styles[tone]]}>
      <Text style={[styles.text, tone === 'simulation' && styles.simulationText]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    borderRadius: radii.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  simulation: {
    backgroundColor: colors.accentLight,
  },
  warning: {
    backgroundColor: colors.accentLight,
  },
  success: {
    backgroundColor: '#D8F3E4',
  },
  neutral: {
    backgroundColor: colors.secondary,
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.text,
  },
  simulationText: {
    color: '#8A4B00',
  },
});
