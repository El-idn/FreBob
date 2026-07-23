import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppStore } from '@/src/store/appStore';
import { colors, radii, spacing } from '@/src/theme';

const STEPS = [
  {
    title: 'Welcome to FreBob',
    body: 'This quick tour shows how to capture activity, ask Bob, and track stock.',
    href: '/(app)/dashboard' as const,
  },
  {
    title: 'Ask Bob',
    body: 'Chat in English or local languages. Answers come only from approved records.',
    href: '/(app)/ai-assistant' as const,
  },
  {
    title: 'Add a record',
    body: 'Paste a chat, scan a receipt, or enter a quick sale — then review before it saves.',
    href: '/(app)/add-record' as const,
  },
  {
    title: 'Watch your stock',
    body: 'See low-stock alerts and add products so FreBob can track availability.',
    href: '/(app)/inventory' as const,
  },
  {
    title: 'Read the numbers',
    body: 'Reports summarise sales, payments and customers from your live demo data.',
    href: '/(app)/reports' as const,
  },
];

export function GuidedTour() {
  const tourStep = useAppStore((s) => s.tourStep);
  const nextTourStep = useAppStore((s) => s.nextTourStep);
  const dismissTour = useAppStore((s) => s.dismissTour);
  const router = useRouter();

  if (tourStep === null) return null;
  const step = STEPS[tourStep];
  if (!step) return null;

  const isLast = tourStep >= STEPS.length - 1;

  return (
    <Modal visible transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.kicker}>
            Step {tourStep + 1} of {STEPS.length}
          </Text>
          <Text style={styles.title}>{step.title}</Text>
          <Text style={styles.body}>{step.body}</Text>
          <View style={styles.actions}>
            <Pressable onPress={dismissTour}>
              <Text style={styles.skip}>Skip tour</Text>
            </Pressable>
            <Pressable
              style={styles.next}
              onPress={() => {
                router.push(step.href as never);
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
