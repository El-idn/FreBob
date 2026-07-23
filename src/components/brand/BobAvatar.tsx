import { Image, StyleSheet, View } from 'react-native';
import { colors } from '@/src/theme';

const SIZES = { xs: 28, sm: 36, md: 48, lg: 72, xl: 110 } as const;

type Props = {
  size?: keyof typeof SIZES;
};

/** Circular FreBob F+Bob mark (official brand icon). */
export function BobAvatar({ size = 'md' }: Props) {
  const dim = SIZES[size];
  const inset = Math.max(2, Math.round(dim * 0.06));
  return (
    <View
      style={[
        styles.frame,
        {
          width: dim,
          height: dim,
          borderRadius: dim / 2,
        },
      ]}>
      <Image
        source={require('../../../assets/brand/bob-avatar.png')}
        style={{ width: dim - inset * 2, height: dim - inset * 2 }}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(75, 31, 166, 0.12)',
    overflow: 'hidden',
  },
});
