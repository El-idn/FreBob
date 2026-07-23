import { ReactNode, useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { apiBootstrapProfile, isApiEnabled } from '@/src/lib/api';
import { getSessionInfo, isSupabaseAuthEnabled } from '@/src/lib/auth';
import { isUiPreview } from '@/src/lib/preview';
import { getSupabase } from '@/src/lib/supabase';
import { useAppStore } from '@/src/store/appStore';
import { colors } from '@/src/theme';

export { ErrorBoundary } from 'expo-router';

SplashScreen.preventAutoHideAsync();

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
    return unsub;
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
      // Stale persisted demo from older builds — clear so Supabase can restore.
      if (useAppStore.getState().demoMode) {
        clearAuthLocal();
      }

      const info = await getSessionInfo();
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
    SplashScreen.hideAsync();

    const root = segments[0];
    const inAuth = root === '(auth)';
    const inOnboarding = root === '(onboarding)';
    const atSplash = !root;

    // UI preview: allow free navigation to auth/onboarding; only leave splash into app
    if (uiPreview) {
      if (atSplash) router.replace('/(app)/dashboard');
      return;
    }

    if (!isAuthenticated) {
      if (!inAuth && !atSplash) router.replace('/(auth)/login');
      return;
    }
    if (!hasOnboarded) {
      if (!inOnboarding) router.replace('/(onboarding)/welcome');
      return;
    }
    if (inAuth || inOnboarding || atSplash) {
      router.replace('/(app)/dashboard');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, uiPreview, isAuthenticated, hasOnboarded, segments[0], router]);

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
  );
}
