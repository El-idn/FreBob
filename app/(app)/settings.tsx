import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Enter,
  EnterFade,
  ListRow,
  PageCanvas,
  Panel,
  SectionLabel,
  SurfaceHeader,
} from '@/src/components/dash';
import { Button } from '@/src/components/ui/Button';
import { showAlert } from '@/src/lib/alert';
import { useAppStore } from '@/src/store/appStore';
import type { LanguageCode } from '@/src/types';
import { colors, radii, spacing, typography } from '@/src/theme';

const LANGUAGES: { id: LanguageCode; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'pcm', label: 'Pidgin' },
  { id: 'yo', label: 'Yoruba' },
  { id: 'ha', label: 'Hausa' },
  { id: 'ig', label: 'Igbo' },
];

export default function SettingsScreen() {
  const business = useAppStore((s) => s.business);
  const user = useAppStore((s) => s.user);
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const resetDemo = useAppStore((s) => s.resetDemo);
  const signOut = useAppStore((s) => s.signOut);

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
        <Panel>
          <View style={styles.langRow}>
            {LANGUAGES.map((lang) => {
              const on = language === lang.id;
              return (
                <Pressable
                  key={lang.id}
                  onPress={() => setLanguage(lang.id)}
                  style={[styles.chip, on && styles.chipOn]}>
                  <Text style={[styles.chipText, on && styles.chipTextOn]}>{lang.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </Panel>
      </Enter>

      <Enter delay={160}>
        <SectionLabel>Privacy</SectionLabel>
        <Panel>
          <Text style={typography.body}>
            Demo data stays on this device. Approved records are never invented by the chatbot.
          </Text>
        </Panel>
      </Enter>

      <Enter delay={200}>
        <Button
          title="Reset demo data"
          variant="outline"
          onPress={() =>
            showAlert('Reset demo?', 'Restores Chinedu Gadgets seed data.', [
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
  heroTitle: { color: colors.white, fontWeight: '800', fontSize: 16 },
  heroSub: { color: 'rgba(255,255,255,0.8)', marginTop: 2, fontSize: 13 },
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
  langRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.18)',
    borderRadius: radii.full,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.background,
  },
  chipOn: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: { fontWeight: '700', color: colors.text, fontSize: 13 },
  chipTextOn: { color: colors.white },
});
