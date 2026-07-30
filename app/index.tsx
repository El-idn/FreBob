import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BobAvatar } from '@/src/components/organisms/BobAvatar';
import { Wordmark } from '@/src/components/organisms/Wordmark';
import { useAppStore } from '@/src/store/appStore';
import { colors, radii, spacing, typography } from '@/src/theme';

export default function SplashScreen() {
  const hydrated = useAppStore((s) => s.hydrated);
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const hasOnboarded = useAppStore((s) => s.hasOnboarded);
  const [show, setShow] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const duration = 2800;
    const tick = setInterval(() => {
      const p = Math.min(1, (Date.now() - start) / duration);
      setProgress(p);
      if (p >= 1) clearInterval(tick);
    }, 32);
    const t = setTimeout(() => setShow(false), duration);
    return () => {
      clearInterval(tick);
      clearTimeout(t);
    };
  }, []);

  if (!hydrated || show) {
    return (
      <View style={styles.container}>
        <View style={[styles.glow, styles.glowPurple]} />
        <View style={[styles.glow, styles.glowOrange]} />
        <View style={styles.card}>
          <BobAvatar size="xl" />
          <Wordmark size={36} />
          <Text style={styles.tagline}>Your Smart Business Assistant for Every SME</Text>
          <View style={styles.track}>
            <View style={[styles.bar, { width: `${Math.round(progress * 100)}%` }]} />
          </View>
          <View style={styles.dots}>
            <View style={[styles.dot, styles.dotPrimary]} />
            <View style={[styles.dot, styles.dotAccent]} />
            <View style={[styles.dot, styles.dotPrimary]} />
          </View>
        </View>
      </View>
    );
  }

  if (!isAuthenticated) return <Redirect href="/(auth)/login" />;
  if (!hasOnboarded) return <Redirect href="/(onboarding)/welcome" />;
  return <Redirect href="/(app)/dashboard" />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  glow: { position: 'absolute', width: 280, height: 280, borderRadius: 140 },
  glowPurple: {
    backgroundColor: 'rgba(90, 42, 191, 0.18)',
    top: '8%',
    left: '-10%',
  },
  glowOrange: {
    backgroundColor: 'rgba(247, 147, 30, 0.12)',
    top: '12%',
    right: '-16%',
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.glass,
    borderRadius: radii.xxl,
    borderWidth: 1,
    borderColor: 'rgba(75, 31, 166, 0.12)',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    gap: spacing.md,
  },
  tagline: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
  track: {
    width: 160,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.secondary,
    overflow: 'hidden',
    marginTop: spacing.sm,
  },
  bar: { height: '100%', backgroundColor: colors.primary, borderRadius: 2 },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, opacity: 0.7 },
  dotPrimary: { backgroundColor: colors.primary },
  dotAccent: { backgroundColor: colors.accent },
});
