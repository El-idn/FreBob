import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Enter, EnterFade, SectionLabel } from '@/src/components/atoms';
import { ListRow, Panel, SelectField, SurfaceHeader } from '@/src/components/molecules';
import { PageCanvas } from '@/src/components/organisms';
import { Button } from '@/src/components/atoms/Button';
import { showAlert } from '@/src/lib/alert';
import { apiHealth, isApiEnabled, type ApiHealth } from '@/src/lib/api';
import { useAppStore } from '@/src/store/appStore';
import type { LanguageCode } from '@/src/types';
import { useBreakpoint } from '@/src/hooks/useBreakpoint';
import { AUTH_CARD_MAX, colors, radii, spacing, typography } from '@/src/theme';

const LANGUAGE_OPTIONS = [
  { value: 'en', label: 'English' },
  { value: 'pcm', label: 'Nigerian Pidgin' },
  { value: 'yo', label: 'Yoruba' },
  { value: 'ha', label: 'Hausa' },
  { value: 'ig', label: 'Igbo' },
];

export default function SettingsScreen() {
  const { isLarge } = useBreakpoint();
  const business = useAppStore((s) => s.business);
  const user = useAppStore((s) => s.user);
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const resetDemo = useAppStore((s) => s.resetDemo);
  const signOut = useAppStore((s) => s.signOut);
  const [health, setHealth] = useState<ApiHealth | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const sheetStyle = isLarge
    ? { maxWidth: AUTH_CARD_MAX, alignSelf: 'center' as const, width: '100%' as const }
    : undefined;

  const refreshHealth = useCallback(async () => {
    if (!isApiEnabled()) {
      setHealth(null);
      setHealthError('API URL not configured');
      return;
    }
    setChecking(true);
    setHealthError(null);
    try {
      const next = await apiHealth();
      setHealth(next);
    } catch (err) {
      setHealth(null);
      setHealthError(err instanceof Error ? err.message : 'Could not reach API');
    } finally {
      setChecking(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void refreshHealth();
    }, [refreshHealth]),
  );

  return (
    <PageCanvas>
      <EnterFade>
        <SurfaceHeader
          brand
          title="Settings"
          subtitle="Profile, business and preferences."
        />
      </EnterFade>

      <Enter delay={40}>
        <Pressable style={styles.hero} onPress={() => router.push('/(app)/settings.business')}>
          <View style={styles.heroIcon}>
            <Ionicons name="business-outline" size={22} color={colors.white} />
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.heroTitle}>{business?.name ?? 'Business settings'}</Text>
            <Text style={styles.heroSub}>
              {business?.category} · {business?.location} · NGN
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.white} />
        </Pressable>
      </Enter>

      <Enter delay={80}>
        <SectionLabel>Account</SectionLabel>
        <Panel padded={false}>
          <ListRow
            title={user?.name ?? 'Profile'}
            subtitle={user?.email}
            left={
              <View style={styles.rowIcon}>
                <Ionicons name="person-outline" size={18} color={colors.primary} />
              </View>
            }
            onPress={() => router.push('/(app)/profile')}
          />
          <ListRow
            title="Help & support"
            subtitle="support@frebob.app"
            left={
              <View style={styles.rowIcon}>
                <Ionicons name="help-circle-outline" size={18} color={colors.primary} />
              </View>
            }
            last
          />
        </Panel>
      </Enter>

      <Enter delay={120}>
        <SectionLabel>Language</SectionLabel>
        <Panel style={styles.panelGap}>
          <SelectField
            value={language}
            options={LANGUAGE_OPTIONS}
            onChange={(v) => setLanguage(v as LanguageCode)}
            modalTitle="Choose language"
            sheetStyle={sheetStyle}
          />
        </Panel>
      </Enter>

      <Enter delay={140}>
        <SectionLabel>Connection</SectionLabel>
        <Panel padded={false}>
          <ListRow
            title={checking ? 'Checking API…' : health?.ok ? 'API reachable' : 'API status'}
            subtitle={
              healthError
                ? healthError
                : health
                  ? `Store ${health.store ?? '?'} · Gemini ${
                      health.geminiConfigured ? 'on' : 'off'
                    } · YarnGPT ${health.yarnGptConfigured ? 'on' : 'off'}`
                  : isApiEnabled()
                    ? 'Tap refresh before a live demo'
                    : 'Set EXPO_PUBLIC_API_URL'
            }
            left={
              <View style={styles.rowIcon}>
                <Ionicons
                  name={health?.ok ? 'cloud-done-outline' : 'cloud-offline-outline'}
                  size={18}
                  color={health?.ok ? colors.success : colors.primary}
                />
              </View>
            }
            right={
              <Pressable onPress={() => void refreshHealth()} hitSlop={8} disabled={checking}>
                <Text style={styles.refresh}>{checking ? '…' : 'Refresh'}</Text>
              </Pressable>
            }
            last
          />
        </Panel>
      </Enter>

      <Enter delay={160}>
        <SectionLabel>Privacy</SectionLabel>
        <Panel>
          <Text style={typography.body}>
            Demo data stays on this device. Approved records are never invented by the chatbot.
            Live WhatsApp Business API is not connected yet — Capture WhatsApp stays a simulation.
          </Text>
        </Panel>
      </Enter>

      <Enter delay={200}>
        <Button
          title="Reset demo data"
          variant="outline"
          onPress={() =>
            showAlert('Reset demo?', 'Restores seed data for your business category.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Reset', style: 'destructive', onPress: resetDemo },
            ])
          }
        />
        <View style={{ height: spacing.sm }} />
        <Button title="Log out" variant="ghost" onPress={signOut} />
      </Enter>
    </PageCanvas>
  );
}

const styles = StyleSheet.create({
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: radii.xl,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.45)',
    shadowColor: colors.primary,
    shadowOpacity: 0.28,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  heroIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: { color: colors.white, fontWeight: '700', fontSize: 16 },
  heroSub: { color: 'rgba(255,255,255,0.8)', marginTop: 2, fontSize: 12, fontWeight: '400' },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: radii.sm,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(75, 31, 166, 0.14)',
  },
  panelGap: { gap: spacing.sm },
  refresh: { color: colors.primary, fontSize: 12, fontWeight: '700' },
});
