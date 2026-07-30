import { useEffect } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { TOUR_STEPS } from '@/src/data/tour';
import { useAppStore } from '@/src/store/appStore';
import { colors, radii, spacing } from '@/src/theme';

export function GuidedTour() {
  const tourStep = useAppStore((s) => s.tourStep);
  const nextTourStep = useAppStore((s) => s.nextTourStep);
  const dismissTour = useAppStore((s) => s.dismissTour);
  const router = useRouter();

  const step = tourStep !== null ? TOUR_STEPS[tourStep] : undefined;

  // Keep the open screen aligned with the step being explained.
  useEffect(() => {
    if (tourStep === null || !step) return;
    router.push(step.href as never);
  }, [tourStep, step, router]);

  if (tourStep === null || !step) return null;

  const isLast = tourStep >= TOUR_STEPS.length - 1;

  return (
    <Modal visible transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.kicker}>
            Step {tourStep + 1} of {TOUR_STEPS.length}
          </Text>
          <Text style={styles.title}>{step.title}</Text>
          <Text style={styles.body}>{step.body}</Text>
          <View style={styles.actions}>
            <Pressable onPress={dismissTour} hitSlop={8}>
              <Text style={styles.skip}>Skip tour</Text>
            </Pressable>
            <Pressable
              style={styles.next}
              onPress={() => {
                if (isLast) dismissTour();
                else nextTourStep();
              }}>
              <Text style={styles.nextText}>{isLast ? 'Done' : 'Next'}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(29, 29, 31, 0.45)',
    justifyContent: 'flex-end',
    padding: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xxl,
    padding: spacing.lg,
    gap: spacing.sm,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.2)',
  },
  kicker: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.primary,
    opacity: 0.6,
  },
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  body: { fontSize: 15, color: colors.textMuted, lineHeight: 22 },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  skip: { color: colors.textMuted, fontWeight: '600' },
  next: {
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  nextText: { color: colors.white, fontWeight: '700' },
});
