import { router } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Card } from '@/src/components/ui/Card';
import { Screen } from '@/src/components/ui/Screen';
import { colors, typography } from '@/src/theme';

export default function OrdersScreen() {
  return (
    <Screen>
      <Text style={typography.title}>Orders</Text>
      <Text style={styles.sub}>Approved sales, reservations and payments will list here.</Text>

      <Card>
        <Text style={typography.body}>No orders yet. Capture and approve a conversation to see one.</Text>
      </Card>

      <Pressable onPress={() => router.push('/order/demo-1')}>
        <Card>
          <Text style={typography.subtitle}>Sample order shell</Text>
          <Text style={typography.caption}>Tap to open detail placeholder</Text>
        </Card>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sub: {
    ...typography.body,
    color: colors.textMuted,
  },
});
