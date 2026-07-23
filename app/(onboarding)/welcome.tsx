import { router } from 'expo-router';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Wordmark } from '@/src/components/brand/Wordmark';
import { BobAvatar } from '@/src/components/brand/BobAvatar';
import { OnboardingArt } from '@/src/components/onboarding/OnboardingArt';
import { Button } from '@/src/components/ui/Button';
import { BUSINESS_CATEGORIES, LANGUAGES } from '@/src/data/constants';
import { useBreakpoint } from '@/src/hooks/useBreakpoint';
import type { LanguageCode } from '@/src/types';
import { AUTH_CARD_MAX, colors, radii, spacing, typography } from '@/src/theme';

const SLIDES = [
  {
    art: 'chatbubbles-outline' as const,
    eyebrow: 'Meet FreBob',
    title: 'Your smart business assistant',
    body: 'Chat with FreBob in English, Pidgin, Yoruba, Hausa or Igbo. He listens, understands and helps you run your business.',
  },
  {
    art: 'cube-outline' as const,
    accent: true,
    eyebrow: 'Inventory made easy',
    title: 'Track stock without stress',
    body: 'Snap a photo, speak, or type. FreBob keeps your products, prices and stock levels organised for you.',
  },
  {
    art: 'bar-chart-outline' as const,
    eyebrow: 'Clear insights',
    title: 'See how your business is doing',
    body: 'Get simple daily summaries — sales, top products, cash flow and stock alerts — all in one calm dashboard.',
  },
  {
    art: 'heart-outline' as const,
    accent: true,
    eyebrow: 'Built for SMEs',
    title: 'Local, warm and trusted',
    body: 'Designed for Nigerian small businesses. Your data stays yours. FreBob is here to help you grow.',
  },
];

export default function WelcomeScreen() {
  const { isLarge } = useBreakpoint();
  const [index, setIndex] = useState(0);
  const [category, setCategory] = useState('');
  const [language, setLanguage] = useState<LanguageCode>('en');

  const totalSteps = SLIDES.length + 1;
  const isLast = index === totalSteps - 1;
  const slide = SLIDES[index];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={[styles.scroll, isLarge && styles.scrollLarge]}
        keyboardShouldPersistTaps="handled">
        <View style={[styles.shell, isLarge && { maxWidth: AUTH_CARD_MAX + 80 }]}>
          <View style={styles.top}>
            <View style={styles.brand}>
              <BobAvatar size="xs" />
              <Wordmark size={18} />
            </View>
            {!isLast ? (
              <Pressable onPress={() => setIndex(totalSteps - 1)}>
                <Text style={styles.skip}>Skip</Text>
              </Pressable>
            ) : (
              <View style={{ width: 40 }} />
            )}
          </View>

          <View style={styles.card}>
            {isLast ? (
              <View style={styles.personalise}>
                <Text style={styles.eyebrow}>One last step</Text>
                <Text style={styles.title}>Personalise your assistant</Text>
                <Text style={styles.body}>
                  Two quick answers so FreBob speaks your language.
                </Text>

                <Text style={styles.label}>What kind of business do you run?</Text>
                <View style={styles.chips}>
                  {BUSINESS_CATEGORIES.map((c) => {
                    const on = category === c;
                    return (
                      <Pressable
                        key={c}
                        onPress={() => setCategory(c)}
                        style={[styles.chip, on && styles.chipOn]}>
                        <Text style={[styles.chipText, on && styles.chipTextOn]}>{c}</Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Text style={[styles.label, { marginTop: spacing.md }]}>Preferred language</Text>
                <View style={styles.langGrid}>
                  {LANGUAGES.map((l) => {
                    const on = language === l.code;
                    return (
                      <Pressable
                        key={l.code}
                        onPress={() => setLanguage(l.code)}
                        style={[styles.langChip, on && styles.langChipOn]}>
                        <Text style={[styles.langText, on && styles.langTextOn]}>{l.label}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : (
              <View style={styles.slide}>
                <OnboardingArt name={slide!.art} accent={slide!.accent} />
                <Text style={styles.eyebrow}>{slide!.eyebrow}</Text>
                <Text style={styles.title}>{slide!.title}</Text>
                <Text style={styles.body}>{slide!.body}</Text>
              </View>
            )}

            <View style={styles.dots}>
              {Array.from({ length: totalSteps }).map((_, i) => (
                <Pressable
                  key={i}
                  onPress={() => setIndex(i)}
                  style={[styles.dot, i === index && styles.dotActive]}
                />
              ))}
            </View>

            <View style={styles.actions}>
              {index > 0 ? (
                <Button
                  title="Back"
                  variant="secondary"
                  style={{ flex: 1 }}
                  onPress={() => setIndex((i) => Math.max(0, i - 1))}
                />
              ) : null}
              {isLast ? (
                <Button
                  title="Continue"
                  style={{ flex: 1 }}
                  onPress={() =>
                    router.push({
                      pathname: '/(onboarding)/business-setup',
                      params: { language, category },
                    })
                  }
                />
              ) : (
                <Button
                  title={index === SLIDES.length - 1 ? 'Get started' : 'Next'}
                  style={{ flex: 1 }}
                  onPress={() => setIndex((i) => Math.min(totalSteps - 1, i + 1))}
                />
              )}
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, padding: spacing.md, justifyContent: 'center' },
  scrollLarge: { alignItems: 'center' },
  shell: { width: '100%', gap: spacing.md },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  skip: { color: colors.textMuted, fontWeight: '600', fontSize: 14 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xxl,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.22)',
    padding: spacing.lg,
    gap: spacing.md,
    shadowColor: colors.primary,
    shadowOpacity: 0.14,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
  slide: { alignItems: 'center', gap: spacing.sm },
  personalise: { gap: spacing.sm },
  eyebrow: {
    ...typography.eyebrow,
    textAlign: 'center',
    opacity: 1,
    marginTop: spacing.sm,
  },
  title: { ...typography.title, textAlign: 'center', color: colors.primary },
  body: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 22,
  },
  label: { ...typography.label, marginTop: spacing.sm, color: colors.primary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.16)',
    borderRadius: radii.full,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.background,
  },
  chipOn: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(75,31,166,0.08)',
  },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.text },
  chipTextOn: { color: colors.primary },
  langGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  langChip: {
    width: '47%',
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.16)',
    borderRadius: radii.sm,
    padding: 12,
    backgroundColor: colors.background,
  },
  langChipOn: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(75,31,166,0.08)',
  },
  langText: { fontSize: 13, color: colors.text },
  langTextOn: { color: colors.primary, fontWeight: '700' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: spacing.sm },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(75, 31, 166, 0.2)' },
  dotActive: { width: 24, backgroundColor: colors.primary },
  actions: { flexDirection: 'row', gap: spacing.sm },
});
