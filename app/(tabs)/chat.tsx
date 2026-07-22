import { Alert, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Screen } from '@/src/components/ui/Screen';
import { colors, spacing, typography } from '@/src/theme';

const PROMPTS = [
  'How much did I sell today?',
  'Who still owes me?',
  'Wetin I sell pass today?',
];

export default function ChatScreen() {
  return (
    <Screen>
      <Text style={typography.title}>Business chat</Text>
      <Text style={styles.sub}>
        Ask about sales, balances and stock. Answers will use approved records only.
      </Text>

      <Card>
        <View style={styles.bubbleBot}>
          <Text style={typography.body}>
            How far? Ask me about today&apos;s sales, who still dey owe you, or wetin dey low for
            stock.
          </Text>
        </View>
      </Card>

      <Text style={typography.label}>Try asking</Text>
      {PROMPTS.map((prompt) => (
        <Button
          key={prompt}
          title={prompt}
          variant="outline"
          onPress={() =>
            Alert.alert('Coming next', 'Mock chatbot replies land with the data layer.')
          }
        />
      ))}

      <Button
        title="Voice reply"
        variant="ghost"
        onPress={() =>
          Alert.alert('Voice', 'YarnGPT voice is not claimed in this UI scaffold yet.')
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  sub: {
    ...typography.body,
    color: colors.textMuted,
  },
  bubbleBot: {
    backgroundColor: colors.secondary,
    borderRadius: 12,
    padding: spacing.md,
  },
});
