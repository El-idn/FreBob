import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Screen } from '@/src/components/ui/Screen';
import { colors, spacing, typography } from '@/src/theme';

const METRICS = [
  { label: 'Sales today', value: '₦0' },
  { label: 'Money in', value: '₦0' },
  { label: 'Balances owed', value: '₦0' },
  { label: 'Orders', value: '0' },
];

export default function DashboardScreen() {
  return (
    <Screen>
      <View style={styles.headerRow}>
        <View>
          <Text style={typography.caption}>Chinedu Gadgets</Text>
          <Text style={typography.title}>Dashboard</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/settings')}
          style={styles.iconBtn}>
          <Ionicons name="settings-outline" size={22} color={colors.primary} />
        </Pressable>
      </View>

      <Text style={styles.sub}>
        Placeholder metrics — wired to mock store in the next step.
      </Text>

      <View style={styles.grid}>
        {METRICS.map((metric) => (
          <Card key={metric.label} style={styles.metricCard}>
            <Text style={typography.caption}>{metric.label}</Text>
            <Text style={styles.metricValue}>{metric.value}</Text>
          </Card>
        ))}
      </View>

      <Card>
        <Text style={typography.subtitle}>Quick actions</Text>
        <Button title="Paste WhatsApp chat" onPress={() => router.push('/(tabs)/capture')} />
        <Button
          title="Scan receipt"
          variant="outline"
          onPress={() => router.push('/(tabs)/capture')}
        />
        <Button
          title="View customers"
          variant="ghost"
          onPress={() => router.push('/customers')}
        />
      </Card>

      <Card>
        <Text style={typography.subtitle}>Low stock</Text>
        <Text style={typography.body}>No low-stock items yet. Seed data comes next.</Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sub: {
    ...typography.body,
    color: colors.textMuted,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metricCard: {
    width: '48%',
    flexGrow: 1,
  },
  metricValue: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.primary,
  },
});
