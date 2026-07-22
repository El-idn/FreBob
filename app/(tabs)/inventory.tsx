import { StyleSheet, Text } from 'react-native';
import { Card } from '@/src/components/ui/Card';
import { Screen } from '@/src/components/ui/Screen';
import { colors, typography } from '@/src/theme';

export default function InventoryScreen() {
  return (
    <Screen>
      <Text style={typography.title}>Stock</Text>
      <Text style={styles.sub}>
        Available, reserved and low-stock levels — filled when mock inventory seeds land.
      </Text>

      <Card>
        <Text style={typography.subtitle}>Samsung A15 128GB</Text>
        <Text style={typography.body}>Available: — · Reserved: —</Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sub: {
    ...typography.body,
    color: colors.textMuted,
  },
});
