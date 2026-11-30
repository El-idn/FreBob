import 'react-native-gesture-handler';

import { ReactNode, useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { apiBootstrapProfile, isApiEnabled } from '@/src/lib/api';
import { getSessionInfo, isSupabaseAuthEnabled } from '@/src/lib/auth';
import { isUiPreview } from '@/src/lib/preview';
import { getSupabase } from '@/src/lib/supabase';
import { useAppStore } from '@/src/store/appStore';
import { colors } from '@/src/theme';

export { ErrorBoundary } from 'expo-router';

SplashScreen.preventAutoHideAsync().catch(() => {
  /* native splash may already be hidden */
});

function AuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const segments = useSegments();
  const hydrated = useAppStore((s) => s.hydrated);
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const hasOnboarded = useAppStore((s) => s.hasOnboarded);
  const setHydrated = useAppStore((s) => s.setHydrated);
  const applyAuthSession = useAppStore((s) => s.applyAuthSession);
  const applyAuthProfile = useAppStore((s) => s.applyAuthProfile);
  const clearAuthLocal = useAppStore((s) => s.clearAuthLocal);
  const enterDemo = useAppStore((s) => s.enterDemo);
  const syncFromApi = useAppStore((s) => s.syncFromApi);
  const uiPreview = isUiPreview();

  useEffect(() => {
    const unsub = useAppStore.persist.onFinishHydration(() => setHydrated(true));
    if (useAppStore.persist.hasHydrated()) setHydrated(true);
    // Never leave the native splash / spinner forever on a stuck hydrate
    const failSafe = setTimeout(() => setHydrated(true), 2500);
    return () => {
      unsub();
      clearTimeout(failSafe);
    };
  }, [setHydrated]);

  useEffect(() => {
    if (!hydrated || !uiPreview) return;
    const state = useAppStore.getState();
    if (!state.isAuthenticated || !state.demoMode) {
      enterDemo();
    }
  }, [hydrated, uiPreview, enterDemo]);

  useEffect(() => {
    if (!hydrated || !isSupabaseAuthEnabled() || uiPreview) return;

    let cancelled = false;

    async function restoreSession() {
      try {
        if (useAppStore.getState().demoMode) {
          clearAuthLocal();
        }

        const info = await Promise.race([
          getSessionInfo(),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 8000)),
        ]);
        if (cancelled) return;

        if (!info) {
          if (useAppStore.getState().isAuthenticated && !useAppStore.getState().demoMode) {
            clearAuthLocal();
          }
          return;
        }

        applyAuthSession({
          accessToken: info.accessToken,
          authUserId: info.userId,
          email: info.email,
          name: info.name,
        });

        if (!isApiEnabled()) return;

        try {
          const profile = await apiBootstrapProfile({ name: info.name });
          if (cancelled) return;
          applyAuthProfile({
            user: profile.user,
            business: profile.businesses[0] ?? null,
            hasOnboarded: profile.businesses.length > 0,
          });
          if (profile.businesses.length > 0) {
            try {
              await syncFromApi();
            } catch {
              // ignore
            }
          }
        } catch {
          // keep session; onboarding may still be needed
        }
      } catch {
        // Supabase / network failure must not block reaching login
      }
    }

    void restoreSession();

    const supabase = getSupabase();
    if (!supabase) return;

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (useAppStore.getState().demoMode) return;
      if (event === 'SIGNED_OUT') {
        clearAuthLocal();
        return;
      }
      if (session?.user) {
        applyAuthSession({
          accessToken: session.access_token,
          authUserId: session.user.id,
          email: session.user.email ?? '',
          name:
            typeof session.user.user_metadata?.name === 'string'
              ? session.user.user_metadata.name
              : session.user.email?.split('@')[0] || 'FreBob user',
        });
      }
    });

    return () => {
      cancelled = true;
      data.subscription.unsubscribe();
    };
  }, [
    hydrated,
    uiPreview,
    applyAuthSession,
    applyAuthProfile,
    clearAuthLocal,
    syncFromApi,
  ]);

  useEffect(() => {
    if (!hydrated) return;
    void SplashScreen.hideAsync().catch(() => undefined);

    const root = segments[0];
    const inAuth = root === '(auth)';
    const inOnboarding = root === '(onboarding)';
    const atSplash = !root || String(root) === 'index';
    const authScreen = segments[1];
    const onboardingScreen = segments[1];
    const onResetPassword = inAuth && authScreen === 'reset-password';
    const onAggregating = inOnboarding && onboardingScreen === 'aggregating';

    if (uiPreview) {
      if (atSplash) router.replace('/(app)/dashboard');
      return;
    }

    if (!isAuthenticated) {
      if (!inAuth) router.replace('/(auth)/login');
      return;
    }
    // Recovery link lands here with a session — let them set a new password
    if (onResetPassword) return;
    // WhatsApp aggregation ceremony owns the handoff to dashboard
    if (onAggregating) return;
    if (!hasOnboarded) {
      if (!inOnboarding) router.replace('/(onboarding)/welcome');
      return;
    }
    if (inAuth || inOnboarding || atSplash) {
      router.replace('/(app)/dashboard');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, uiPreview, isAuthenticated, hasOnboarded, segments[0], segments[1], router]);

  if (!hydrated) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.background,
        }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthGate>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.primary },
            headerTintColor: colors.white,
            headerTitleStyle: { fontWeight: '700' },
            contentStyle: { backgroundColor: colors.background },
            headerShadowVisible: false,
          }}>
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="(onboarding)" options={{ headerShown: false }} />
          <Stack.Screen name="(app)" options={{ headerShown: false }} />
          <Stack.Screen name="review" options={{ title: 'Review extraction' }} />
        </Stack>
      </AuthGate>
    </GestureHandlerRootView>
  );
}
