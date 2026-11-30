import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Button } from '@/src/components/atoms/Button';
import { Field } from '@/src/components/molecules/Field';
import { BobAvatar } from '@/src/components/organisms/BobAvatar';
import { Screen } from '@/src/components/organisms/Screen';
import { Wordmark } from '@/src/components/organisms/Wordmark';
import { useBreakpoint } from '@/src/hooks/useBreakpoint';
import {
  isSupabaseAuthEnabled,
  requestPasswordReset,
  signInWithEmail,
  signUpWithEmail,
} from '@/src/lib/auth';
import { apiBootstrapProfile, isApiEnabled } from '@/src/lib/api';
import { isUiPreview } from '@/src/lib/preview';
import { useAppStore } from '@/src/store/appStore';
import { AUTH_CARD_MAX, colors, radii, spacing, typography } from '@/src/theme';

type Mode = 'signin' | 'signup';

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const { isLarge } = useBreakpoint();
  const applyAuthSession = useAppStore((s) => s.applyAuthSession);
  const applyAuthProfile = useAppStore((s) => s.applyAuthProfile);
  const enterDemo = useAppStore((s) => s.enterDemo);
  const signInLocal = useAppStore((s) => s.signIn);
  const syncFromApi = useAppStore((s) => s.syncFromApi);
  const uiPreview = isUiPreview();

  const isSignup = mode === 'signup';
  const supabaseOn = isSupabaseAuthEnabled();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [info, setInfo] = useState<string | undefined>();

  function openDemoApp() {
    enterDemo();
    router.replace('/(app)/dashboard');
  }

  function previewOnboarding() {
    // UI preview only — soft auth so onboarding screens are reachable
    signInLocal('preview@frebob.local', 'UI Preview');
    router.replace('/(onboarding)/welcome');
  }

  async function submit() {
    setError(undefined);
    setInfo(undefined);

    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      setError('Enter a valid email');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (isSignup && !name.trim()) {
      setError('Enter your name');
      return;
    }
    if (isSignup && password !== confirm) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      if (!supabaseOn) {
        setError(
          'Supabase is not configured. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY, or use Explore Demo.',
        );
        return;
      }
      if (!isApiEnabled()) {
        setError(
          'FreBob API is not configured. Set EXPO_PUBLIC_API_URL to your Render backend (…/v1), or use Explore Demo.',
        );
        return;
      }

      const session = isSignup
        ? await signUpWithEmail({
            email: email.trim(),
            password,
            name,
          })
        : await signInWithEmail({ email: email.trim(), password });

      applyAuthSession({
        accessToken: session.accessToken,
        authUserId: session.userId,
        email: session.email,
        name: session.name,
      });

      let onboarded = false;
      try {
        const profile = await apiBootstrapProfile({ name: session.name });
        onboarded = profile.businesses.length > 0;
        applyAuthProfile({
          user: profile.user,
          business: profile.businesses[0] ?? null,
          hasOnboarded: onboarded,
        });
        if (onboarded) {
          try {
            await syncFromApi();
          } catch {
            // offline / empty — still proceed; dashboard will retry sync
          }
        }
      } catch (bootErr) {
        applyAuthProfile({
          user: {
            id: session.userId,
            email: session.email,
            name: session.name,
            language: 'en',
          },
          business: null,
          hasOnboarded: false,
        });
        setInfo(
          bootErr instanceof Error
            ? `Signed in. Finish setup when the API is reachable (${bootErr.message}).`
            : 'Signed in. Finish business setup to continue.',
        );
      }

      router.replace(onboarded ? '/(app)/dashboard' : '/(onboarding)/welcome');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Authentication failed';
      if (message.toLowerCase().includes('confirm')) {
        setInfo(message);
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  }

  async function onForgotPassword() {
    setError(undefined);
    setInfo(undefined);
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      setError('Enter your email above, then tap Forgot password');
      return;
    }
    if (!supabaseOn) {
      setError('Supabase is not configured.');
      return;
    }
    setLoading(true);
    try {
      await requestPasswordReset(email.trim());
      setInfo('Password reset link sent. Check your email (and spam folder).');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send reset email');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.wrap, isLarge && styles.wrapLarge]}>
        <View style={[styles.glow, styles.glowPurple]} />
        <View style={[styles.glow, styles.glowOrange]} />

        <View style={styles.brandRow}>
          <BobAvatar size="sm" />
          <View>
            <Wordmark size={22} />
            <Text style={styles.brandSub}>Smart Business Assistant for Every SME</Text>
          </View>
        </View>

        <Animated.View
          entering={FadeInDown.duration(420)}
          style={[styles.card, isLarge && { maxWidth: AUTH_CARD_MAX, width: '100%' }]}>
          <Text style={styles.heading}>
            {isSignup ? 'Create your account' : 'Welcome back'}
          </Text>
          <Text style={styles.sub}>
            {isSignup
              ? 'Sign up with email and password to manage your business securely.'
              : 'Sign in with your FreBob email and password.'}
          </Text>
          {isApiEnabled() &&
          (process.env.EXPO_PUBLIC_API_URL ?? '').includes('onrender.com') ? (
            <Text style={styles.coldHint}>
              Production API may take up to a minute to wake after idle — run{' '}
              <Text style={styles.coldHintStrong}>npm run wake:render</Text> before demos.
            </Text>
          ) : null}

          {uiPreview ? (
            <View style={styles.previewBox}>
              <Text style={styles.previewTitle}>UI Preview mode</Text>
              <Text style={styles.previewHint}>
                Browse screens without a real account. Turn off EXPO_PUBLIC_UI_PREVIEW for normal
                auth.
              </Text>
              <Button title="Open app (demo data)" variant="secondary" onPress={openDemoApp} />
              <Button title="Preview onboarding" variant="ghost" onPress={previewOnboarding} />
            </View>
          ) : null}

          {!supabaseOn ? (
            <Text style={styles.warn}>
              Supabase is not configured. Add EXPO_PUBLIC_SUPABASE_URL and
              EXPO_PUBLIC_SUPABASE_ANON_KEY for real accounts, or use Explore Demo below.
            </Text>
          ) : !isApiEnabled() ? (
            <Text style={styles.warn}>
              FreBob API URL is missing. Set EXPO_PUBLIC_API_URL to your Render backend, or use
              Explore Demo below.
            </Text>
          ) : null}

          {isSignup ? (
            <Field
              label="Your name"
              autoCapitalize="words"
              value={name}
              onChangeText={setName}
              placeholder="e.g. Amaka Okoye"
            />
          ) : null}

          <Field
            label="Email address"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            placeholder="you@business.com"
            error={!info ? error : undefined}
          />

          <Field
            label="Password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            error={error && password.length > 0 ? error : undefined}
          />

          {!isSignup ? (
            <Pressable
              accessibilityRole="link"
              onPress={onForgotPassword}
              disabled={loading}
              hitSlop={8}
              style={({ pressed }) => [
                styles.forgotWrap,
                pressed && { opacity: 0.75 },
              ]}>
              <Text style={styles.forgotLink}>Forgot password?</Text>
            </Pressable>
          ) : null}

          {isSignup ? (
            <Field
              label="Confirm password"
              secureTextEntry
              value={confirm}
              onChangeText={setConfirm}
              placeholder="••••••••"
            />
          ) : null}

          {info ? <Text style={styles.info}>{info}</Text> : null}
          {error && !info ? <Text style={styles.err}>{error}</Text> : null}

          <Button
            title={
              loading
                ? isSignup
                  ? 'Creating…'
                  : 'Signing in…'
                : isSignup
                  ? 'Create account'
                  : 'Sign in'
            }
            disabled={loading}
            onPress={submit}
          />

          <View style={styles.divider}>
            <View style={styles.line} />
            <Text style={styles.or}>or</Text>
            <View style={styles.line} />
          </View>

          <Button
            title="Explore Demo"
            variant="secondary"
            disabled={loading}
            onPress={() => {
              enterDemo();
              router.replace('/(app)/dashboard');
            }}
          />
          <Text style={styles.demoHint}>
            Sample business on this device — good offline rehearsal before a live demo.
          </Text>
        </Animated.View>

        <View style={styles.switchRow}>
          <Text style={styles.switchPrompt}>
            {isSignup ? 'Already have an account?' : 'New to FreBob?'}
          </Text>
          <Pressable
            accessibilityRole="link"
            onPress={() =>
              router.replace(isSignup ? '/(auth)/login' : '/(auth)/signup')
            }
            hitSlop={8}
            style={({ pressed }) => [styles.switchLinkWrap, pressed && { opacity: 0.75 }]}>
            <Text style={styles.switchLink}>
              {isSignup ? 'Sign in' : 'Create account'}
            </Text>
          </Pressable>
        </View>
        <Text style={styles.terms}>By continuing you agree to FreBob&apos;s Terms & Privacy.</Text>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexGrow: 1, justifyContent: 'center', gap: spacing.md, paddingVertical: spacing.lg },
  wrapLarge: { alignItems: 'center' },
  glow: { position: 'absolute', width: 220, height: 220, borderRadius: 110 },
  glowPurple: { backgroundColor: 'rgba(90, 42, 191, 0.14)', top: 0, left: -40 },
  glowOrange: { backgroundColor: 'rgba(247, 147, 30, 0.1)', top: 40, right: -60 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 12, alignSelf: 'center' },
  brandSub: { ...typography.caption, marginTop: 2 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xxl,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.22)',
    padding: spacing.lg,
    gap: spacing.md,
    alignSelf: 'center',
    width: '100%',
    shadowColor: colors.primary,
    shadowOpacity: 0.16,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  heading: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: -0.4,
  },
  sub: { ...typography.body, color: colors.textMuted },
  coldHint: {
    ...typography.caption,
    color: colors.textMuted,
    backgroundColor: 'rgba(75, 31, 166, 0.06)',
    borderRadius: radii.sm,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(75, 31, 166, 0.14)',
    lineHeight: 18,
  },
  coldHintStrong: { fontWeight: '800', color: colors.primary },
  previewBox: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: 'rgba(75,31,166,0.06)',
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.18)',
  },
  previewTitle: { fontSize: 13, fontWeight: '800', color: colors.primary },
  previewHint: { ...typography.caption, color: colors.textMuted, marginBottom: 4 },
  warn: {
    ...typography.caption,
    color: '#8A4B00',
    backgroundColor: colors.accentLight,
    padding: spacing.sm,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: 'rgba(247, 147, 30, 0.35)',
  },
  info: { ...typography.caption, color: colors.success },
  err: { ...typography.caption, color: colors.danger },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  line: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(75, 31, 166, 0.16)' },
  or: { color: colors.textSubtle, fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  demoHint: { ...typography.caption, textAlign: 'center', marginTop: -4 },
  switchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.sm,
  },
  switchPrompt: {
    color: colors.textMuted,
    fontSize: 15,
    fontWeight: '500',
  },
  switchLinkWrap: {
    paddingVertical: 2,
    paddingHorizontal: 2,
  },
  switchLink: {
    color: colors.accent,
    fontSize: 15,
    fontWeight: '800',
    textDecorationLine: 'underline',
  },
  forgotWrap: {
    alignSelf: 'flex-end',
    marginTop: -spacing.sm,
  },
  forgotLink: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  terms: { textAlign: 'center', color: colors.textSubtle, fontSize: 12 },
});
