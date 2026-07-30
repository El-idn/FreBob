import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { BobAvatar } from '@/src/components/organisms/BobAvatar';
import { Wordmark } from '@/src/components/organisms/Wordmark';
import { Button } from '@/src/components/atoms/Button';
import { Screen } from '@/src/components/organisms/Screen';
import { useAppStore } from '@/src/store/appStore';
import { AUTH_CARD_MAX, colors, radii, spacing, typography } from '@/src/theme';

const STAGES = [
  { id: 'connect', label: 'Connecting to WhatsApp conversations…' },
  { id: 'read', label: 'Reading today’s chats…' },
  { id: 'extract', label: 'Extracting sales, customers & stock…' },
  { id: 'done', label: 'Aggregation complete' },
] as const;

const STAGE_MS = [900, 1000, 1100, 900];

export default function AggregatingScreen() {
  const router = useRouter();
  const draft = useAppStore((s) => s.pendingOnboardingDraft);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const clearPendingOnboardingDraft = useAppStore((s) => s.clearPendingOnboardingDraft);

  const [activeStage, setActiveStage] = useState(0);
  const [error, setError] = useState<string | undefined>();
  const [retryToken, setRetryToken] = useState(0);
  const apiDoneRef = useRef(false);
  const animDoneRef = useRef(false);
  const finishingRef = useRef(false);

  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.08, { duration: 700, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 700, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
  }, [pulse]);

  const avatarStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  useEffect(() => {
    if (!draft) {
      router.replace('/(onboarding)/business-setup');
      return;
    }

    let cancelled = false;
    apiDoneRef.current = false;
    animDoneRef.current = false;
    finishingRef.current = false;
    setError(undefined);
    setActiveStage(0);

    async function goDashboard() {
      if (cancelled || finishingRef.current) return;
      if (!apiDoneRef.current || !animDoneRef.current) return;
      finishingRef.current = true;
      clearPendingOnboardingDraft();
      router.replace('/(app)/dashboard');
    }

    async function runApi() {
      try {
        await completeOnboarding(
          {
            name: draft!.name,
            category: draft!.category,
            location: draft!.location,
            phone: draft!.phone,
            currency: draft!.currency,
            whatsappAccessEnabled: draft!.whatsappAccessEnabled,
          },
          draft!.language,
          { whatsappAccessEnabled: draft!.whatsappAccessEnabled },
        );
        if (cancelled) return;
        apiDoneRef.current = true;
        await goDashboard();
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Could not finish setup');
      }
    }

    async function runAnimation() {
      for (let i = 0; i < STAGES.length; i++) {
        if (cancelled) return;
        setActiveStage(i);
        await new Promise((r) => setTimeout(r, STAGE_MS[i]));
      }
      if (cancelled) return;
      animDoneRef.current = true;
      await goDashboard();
    }

    void runApi();
    void runAnimation();

    return () => {
      cancelled = true;
    };
  }, [
    draft,
    retryToken,
    completeOnboarding,
    clearPendingOnboardingDraft,
    router,
  ]);

  function retry() {
    setRetryToken((n) => n + 1);
  }

  function goBack() {
    clearPendingOnboardingDraft();
    router.replace('/(onboarding)/business-setup');
  }

  const complete = activeStage >= STAGES.length - 1 && !error;

  return (
    <Screen>
      <View style={styles.wrap}>
        <Animated.View entering={FadeIn.duration(400)} style={styles.brand}>
          <Animated.View style={avatarStyle}>
            <BobAvatar size="lg" />
          </Animated.View>
          <Wordmark size={22} />
          <Text style={styles.subtitle}>
            FreBob is organising the WhatsApp conversations you allowed access to.
          </Text>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(120).duration(420)}
          style={styles.card}>
          {STAGES.map((stage, index) => {
            const done = index < activeStage || (complete && index <= activeStage);
            const current = index === activeStage && !complete;
            const upcoming = index > activeStage;
            return (
              <View key={stage.id} style={styles.row}>
                <View
                  style={[
                    styles.tick,
                    done && styles.tickDone,
                    current && styles.tickCurrent,
                    upcoming && styles.tickUpcoming,
                  ]}>
                  {done ? (
                    <Ionicons name="checkmark" size={16} color={colors.white} />
                  ) : current ? (
                    <View style={styles.dot} />
                  ) : null}
                </View>
                <Text
                  style={[
                    styles.stageLabel,
                    done && styles.stageDone,
                    current && styles.stageCurrent,
                    upcoming && styles.stageUpcoming,
                  ]}>
                  {stage.label}
                </Text>
              </View>
            );
          })}

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
              <Button title="Try again" onPress={retry} />
              <Button title="Back to setup" variant="ghost" onPress={goBack} />
            </View>
          ) : null}
        </Animated.View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.xl,
  },
  brand: {
    alignItems: 'center',
    gap: spacing.sm,
    maxWidth: AUTH_CARD_MAX,
  },
  subtitle: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  card: {
    width: '100%',
    maxWidth: AUTH_CARD_MAX,
    backgroundColor: colors.surface,
    borderRadius: radii.xxl,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.22)',
    padding: spacing.lg,
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  tick: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  tickDone: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tickCurrent: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  tickUpcoming: {
    backgroundColor: colors.secondary,
    borderColor: 'rgba(75, 31, 166, 0.2)',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.white,
  },
  stageLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  stageDone: {
    color: colors.primary,
    fontWeight: '700',
  },
  stageCurrent: {
    color: colors.text,
    fontWeight: '800',
  },
  stageUpcoming: {
    color: colors.textSubtle,
    fontWeight: '500',
  },
  errorBox: {
    gap: spacing.sm,
    marginTop: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(75, 31, 166, 0.16)',
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
  },
});
