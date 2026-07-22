import { StyleSheet, Text } from 'react-native';
import { Card } from '@/src/components/ui/Card';
import { Screen } from '@/src/components/ui/Screen';
import { colors, typography } from '@/src/theme';

export default function CustomersScreen() {
  return (
    <Screen>
      <Text style={typography.title}>Customers</Text>
      <Text style={styles.sub}>Balances and order history appear after approvals.</Text>

      <Card>
        <Text style={typography.subtitle}>Ada</Text>
        <Text style={typography.body}>Placeholder customer · Balance: ₦0</Text>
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
