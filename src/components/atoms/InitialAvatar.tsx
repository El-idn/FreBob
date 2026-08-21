import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors } from '@/src/theme';

export function InitialAvatar({
  name,
  accent = false,
  style,
}: {
  name: string;
  /** Stronger border/background for owing / alert rows. */
  accent?: boolean;
  style?: ViewStyle;
}) {
  const letter = (name.trim().slice(0, 1) || '?').toUpperCase();
  return (
    <View style={[styles.avatar, accent && styles.avatarAccent, style]}>
      <Text style={styles.avatarText}>{letter}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.18)',
  },
  avatarAccent: {
    borderColor: 'rgba(247, 147, 30, 0.55)',
    backgroundColor: colors.accentLight,
  },
  avatarText: { color: colors.primary, fontWeight: '700', fontSize: 13 },
});
