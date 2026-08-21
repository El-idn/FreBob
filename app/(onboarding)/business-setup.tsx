import { useRouter, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { BobAvatar } from '@/src/components/organisms/BobAvatar';
import { Wordmark } from '@/src/components/organisms/Wordmark';
import { Button } from '@/src/components/atoms/Button';
import { Field, SelectField } from '@/src/components/molecules';
import { Screen } from '@/src/components/organisms/Screen';
import { BUSINESS_CATEGORIES, CURRENCIES } from '@/src/data/constants';
import { useBreakpoint } from '@/src/hooks/useBreakpoint';
import { normalizeName } from '@/src/lib/normalizeName';
import { useAppStore } from '@/src/store/appStore';
import type { LanguageCode } from '@/src/types';
import { AUTH_CARD_MAX, colors, radii, spacing, typography } from '@/src/theme';

const CATEGORY_OPTIONS = BUSINESS_CATEGORIES.map((c) => ({ label: c, value: c }));
const CURRENCY_OPTIONS = CURRENCIES.map((c) => ({ label: c.label, value: c.code }));

export default function BusinessSetupScreen() {
  const router = useRouter();
  const { isLarge } = useBreakpoint();
  const params = useLocalSearchParams<{ language?: string; category?: string }>();
  const setPendingOnboardingDraft = useAppStore((s) => s.setPendingOnboardingDraft);
  const [name, setName] = useState('');
  const initialCategory =
    params.category &&
    (BUSINESS_CATEGORIES as readonly string[]).includes(params.category)
      ? params.category
      : '';
  const [category, setCategory] = useState(initialCategory);
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [currency, setCurrency] = useState('NGN');
  const [whatsappAccess, setWhatsappAccess] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  const language = (params.language as LanguageCode) || 'en';

  const sheetStyle = isLarge
    ? { maxWidth: AUTH_CARD_MAX, alignSelf: 'center' as const, width: '100%' as const }
    : undefined;

  function finish() {
    const businessName = normalizeName(name);
    if (businessName.length < 2) {
      setError('Business name must be at least 2 characters');
      return;
    }
    if (!category) {
      setError('Please choose a business category');
      return;
    }
    if (!whatsappAccess) {
      setError('Allow FreBob to access WhatsApp business conversations to continue');
      return;
    }
    setError(undefined);
    setLoading(true);
    setPendingOnboardingDraft({
      name: businessName,
      category,
      location: address.trim() || 'Nigeria',
      phone: phone.trim() || undefined,
      currency,
      language,
      whatsappAccessEnabled: true,
    });
    router.replace('/(onboarding)/aggregating');
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={[styles.wrap, isLarge && styles.wrapLarge]}>
        <View style={styles.brand}>
          <BobAvatar size="xs" />
          <Wordmark size={18} />
          <Text style={styles.step}>Step 2 of 2</Text>
        </View>

        <View style={[styles.card, isLarge && { maxWidth: AUTH_CARD_MAX + 40, width: '100%' }]}>
          <Text style={styles.title}>Set up your business</Text>
          <Text style={styles.sub}>
            Enter your business details so FreBob can organise your operations.
          </Text>

          <Field
            label="Business name"
            autoCapitalize="words"
            labelStyle={styles.fieldLabelPurple}
            value={name}
            onChangeText={setName}
            error={error?.includes('name') ? error : undefined}
          />

          <SelectField
            label="Category"
            labelStyle={styles.fieldLabelPurple}
            placeholder="Select category"
            value={category}
            options={CATEGORY_OPTIONS}
            onChange={setCategory}
            modalTitle="Choose category"
            sheetStyle={sheetStyle}
          />

          <SelectField
            label="Currency"
            labelStyle={styles.fieldLabelPurple}
            value={currency}
            options={CURRENCY_OPTIONS}
            onChange={setCurrency}
            modalTitle="Choose currency"
            sheetStyle={sheetStyle}
          />

          <Field label="Address / location" value={address} onChangeText={setAddress} />
          <Field
            label="WhatsApp business phone"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />

          <View style={styles.consent}>
            <View style={styles.consentText}>
              <Text style={styles.consentTitle}>
                Allow FreBob to access WhatsApp business conversations
              </Text>
              <Text style={styles.consentHelper}>
                FreBob can use pasted or uploaded WhatsApp chats to extract sales. This is a
                simulation for MVP — not a live WhatsApp connection.
              </Text>
            </View>
            <Switch
              value={whatsappAccess}
              onValueChange={setWhatsappAccess}
              trackColor={{ false: colors.border, true: 'rgba(75,31,166,0.45)' }}
              thumbColor={whatsappAccess ? colors.primary : colors.surface}
            />
          </View>

          {error && !error.includes('name') ? <Text style={styles.err}>{error}</Text> : null}

          <Button title="Finish setup" disabled={loading} onPress={finish} />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingVertical: spacing.md, gap: spacing.md },
  wrapLarge: { alignItems: 'center' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  step: { marginLeft: 'auto', ...typography.caption, color: colors.primary, fontWeight: '700' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xxl,
    borderWidth: 2,
    borderColor: 'rgba(75,31,166,0.22)',
    padding: spacing.lg,
    gap: spacing.md,
    alignSelf: 'center',
    width: '100%',
    shadowColor: '#2A1060',
    shadowOpacity: 0.28,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 14 },
    elevation: 12,
  },
  title: { fontSize: 24, fontWeight: '800', color: colors.primary },
  sub: { ...typography.body, color: colors.textMuted },
  fieldLabelPurple: { color: colors.primary },
  consent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: spacing.md,
    borderRadius: radii.lg,
    backgroundColor: colors.secondary,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.2)',
  },
  consentText: { flex: 1, gap: 4 },
  consentTitle: { fontSize: 14, fontWeight: '700', color: colors.text },
  consentHelper: { ...typography.caption, color: colors.textMuted },
  err: { color: colors.danger, fontSize: 13 },
});
