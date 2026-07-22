import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Badge } from '@/src/components/ui/Badge';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Screen } from '@/src/components/ui/Screen';
import { colors, spacing, typography } from '@/src/theme';

const FIELDS = [
  { label: 'Event', value: 'Reservation / sale' },
  { label: 'Product', value: 'Samsung A15' },
  { label: 'Variant', value: '128GB' },
  { label: 'Quantity', value: '2' },
  { label: 'Unit price', value: '₦185,000' },
  { label: 'Total', value: '₦370,000' },
  { label: 'Paid', value: '₦200,000' },
  { label: 'Balance', value: '₦170,000' },
  { label: 'Payment status', value: 'Partially paid' },
  { label: 'Order status', value: 'Reserved' },
];

export default function ReviewScreen() {
  return (
    <Screen>
      <Badge label="Simulation source" tone="simulation" />
      <Text style={typography.title}>Review extraction</Text>
      <Text style={styles.sub}>
        Check FreBob&apos;s reading before anything updates. Placeholder shows the flagship Alaba
        demo conversation.
      </Text>

      <Card>
        <Text style={typography.subtitle}>Source chat</Text>
        <Text style={typography.body}>Customer: Oga, you get Samsung A15 128GB?</Text>
        <Text style={typography.body}>Seller: Yes, na ₦185,000.</Text>
        <Text style={typography.body}>
          Customer: Keep two for me. I don transfer ₦200,000. I go balance you this evening.
        </Text>
      </Card>

      <Card>
        <Text style={typography.subtitle}>Extracted fields</Text>
        {FIELDS.map((field) => (
          <View key={field.label} style={styles.row}>
            <Text style={typography.caption}>{field.label}</Text>
            <Text style={typography.label}>{field.value}</Text>
          </View>
        ))}
      </Card>

      <Button
        title="Approve"
        onPress={() => router.replace('/(tabs)/orders')}
      />
      <Button title="Reject" variant="outline" onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  sub: {
    ...typography.body,
    color: colors.textMuted,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: 4,
  },
});
