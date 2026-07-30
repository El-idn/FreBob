import { StyleSheet, Text, TextStyle, View } from 'react-native';
import { colors } from '@/src/theme';

type Props = {
  size?: number;
  style?: TextStyle;
  light?: boolean;
};

/** Fre + bob wordmark — orange “bob” matches web Logo treatment. */
export function Wordmark({ size = 28, style, light }: Props) {
  return (
    <View style={styles.row}>
      <Text style={[{ fontSize: size, fontWeight: '800', letterSpacing: -0.6 }, style]}>
        <Text style={{ color: light ? colors.white : colors.text }}>Fre</Text>
        <Text style={{ color: colors.accent }}>bob</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
});
