import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Screen } from '@/src/components/ui/Screen';
import { colors, radii, spacing, typography } from '@/src/theme';

const LANGUAGES = [
  { id: 'en', label: 'English' },
  { id: 'pcm', label: 'Nigerian Pidgin' },
  { id: 'yo', label: 'Yoruba' },
  { id: 'ha', label: 'Hausa' },
  { id: 'ig', label: 'Igbo' },
] as const;

export default function WelcomeScreen() {
  const [language, setLanguage] = useState<string>('en');

  return (
    <Screen>
      <Text style={typography.title}>Meet FreBob</Text>
      <Text style={styles.sub}>
        Turn WhatsApp-style chats, SMS and receipts into approved business records —
        without changing how you already work.
      </Text>

      <Card>
        <Text style={typography.subtitle}>How it works</Text>
        <Text style={typography.body}>1. Paste or pick a conversation</Text>
        <Text style={typography.body}>2. Review what FreBob extracted</Text>
        <Text style={typography.body}>3. Approve — then stock and balances update</Text>
      </Card>

      <Text style={typography.label}>Preferred language</Text>
      <View style={styles.langRow}>
        {LANGUAGES.map((lang) => {
          const selected = language === lang.id;
          return (
            <Pressable
              key={lang.id}
              onPress={() => setLanguage(lang.id)}
              style={[styles.chip, selected && styles.chipSelected]}>
              <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                {lang.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Button
        title="Set up my business"
        onPress={() => router.push('/(onboarding)/business-setup')}
      />
      <Button
        title="Skip to dashboard"
        variant="outline"
        onPress={() => router.replace('/(tabs)')}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  sub: {
    ...typography.body,
    color: colors.textMuted,
  },
  langRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.white,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 14,
  },
  chipTextSelected: {
    color: colors.white,
  },
});
