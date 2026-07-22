import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { Card } from '@/src/components/ui/Card';
import { Screen } from '@/src/components/ui/Screen';
import { colors, typography } from '@/src/theme';

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <Screen>
      <Text style={typography.title}>Order</Text>
      <Text style={styles.sub}>ID: {id}</Text>

      <Card>
        <Text style={typography.body}>
          Order detail shell. Real items, payments and inventory events will hydrate from mock
          data.
        </Text>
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
