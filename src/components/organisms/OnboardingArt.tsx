import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@/src/theme';

type Props = { name: keyof typeof Ionicons.glyphMap; accent?: boolean };

/** Simple branded illustration tiles for onboarding (RN-friendly stand-in for web SVGs). */
export function OnboardingArt({ name, accent }: Props) {
  return (
    <View style={styles.frame}>
      <View style={[styles.orb, accent && styles.orbAccent]} />
      <View style={styles.iconWrap}>
        <Ionicons name={name} size={72} color={accent ? colors.accent : colors.primary} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    maxWidth: 280,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  orb: {
    position: 'absolute',
    width: '78%',
    height: '78%',
    borderRadius: 999,
    backgroundColor: 'rgba(75, 31, 166, 0.12)',
  },
  orbAccent: { backgroundColor: 'rgba(247, 147, 30, 0.14)' },
  iconWrap: {
    width: 140,
    height: 140,
    borderRadius: radii.xxl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
