import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Badge } from '@/src/components/ui/Badge';
import { Card } from '@/src/components/ui/Card';
import { Screen } from '@/src/components/ui/Screen';
import { colors, spacing, typography } from '@/src/theme';

const CAPTURE_OPTIONS = [
  {
    id: 'whatsapp',
    title: 'WhatsApp simulation',
    body: 'Paste or pick a prepared customer chat. Not a live WhatsApp API.',
    simulation: true,
  },
  {
    id: 'sms',
    title: 'SMS simulation',
    body: 'Enter an SMS-style sale like “SOLD 2 A15 370000 TRANSFER”.',
    simulation: true,
  },
  {
    id: 'scanner',
    title: 'Scan receipt',
    body: 'Pick a photo. OCR is mocked for this UI scaffold.',
    simulation: false,
  },
  {
    id: 'manual',
    title: 'Quick sale',
    body: 'Enter product, quantity and amount paid manually.',
    simulation: false,
  },
] as const;

export default function CaptureScreen() {
  return (
    <Screen>
      <Text style={typography.title}>Capture</Text>
      <Text style={styles.sub}>
        Choose how today&apos;s business activity enters FreBob. Every path ends in review
        before records change.
      </Text>

      {CAPTURE_OPTIONS.map((option) => (
        <Pressable
          key={option.id}
          onPress={() => router.push('/review')}
          accessibilityRole="button">
          <Card>
            <View style={styles.cardHeader}>
              <Text style={typography.subtitle}>{option.title}</Text>
              {option.simulation ? <Badge label="Simulation" tone="simulation" /> : null}
            </View>
            <Text style={typography.body}>{option.body}</Text>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  sub: {
    ...typography.body,
    color: colors.textMuted,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
});
