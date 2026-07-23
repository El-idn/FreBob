import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BobAvatar } from '@/src/components/brand/BobAvatar';
import { Wordmark } from '@/src/components/brand/Wordmark';
import { Button } from '@/src/components/ui/Button';
import { Field } from '@/src/components/ui/Primitives';
import { Screen } from '@/src/components/ui/Screen';
import { BUSINESS_CATEGORIES, CURRENCIES } from '@/src/data/constants';
import { useBreakpoint } from '@/src/hooks/useBreakpoint';
import { useAppStore } from '@/src/store/appStore';
import type { LanguageCode } from '@/src/types';
import { AUTH_CARD_MAX, colors, radii, spacing, typography } from '@/src/theme';

export default function BusinessSetupScreen() {
  const { isLarge } = useBreakpoint();
  const params = useLocalSearchParams<{ language?: string; category?: string }>();
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const [name, setName] = useState('Chinedu Gadgets');
  const initialCategory =
    params.category &&
    (BUSINESS_CATEGORIES as readonly string[]).includes(params.category)
      ? params.category
      : 'Electronics';
  const [category, setCategory] = useState(initialCategory);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [address, setAddress] = useState('Alaba, Lagos');
  const [phone, setPhone] = useState('+234 801 000 0000');
  const [currency, setCurrency] = useState('NGN');
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [whatsappAccess, setWhatsappAccess] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  const language = (params.language as LanguageCode) || 'en';

  async function finish() {
    if (name.trim().length < 2) {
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
    try {
      await completeOnboarding(
        {
          name: name.trim(),
          category,
          location: address.trim() || 'Nigeria',
          phone: phone.trim() || undefined,
          currency,
          whatsappAccessEnabled: true,
        },
        language,
        {
          whatsappAccessEnabled: true,
        },
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not finish setup');
    } finally {
      setLoading(false);
    }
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
            labelStyle={styles.fieldLabelPurple}
            value={name}
            onChangeText={setName}
            error={error?.includes('name') ? error : undefined}
          />

          <Text style={[typography.label, styles.fieldLabelPurple]}>Category</Text>
          <Pressable
            onPress={() => setCategoryOpen(true)}
            style={styles.select}
            accessibilityRole="button"
            accessibilityLabel="Choose business category">
            <Text style={styles.selectValue}>{category || 'Select category'}</Text>
            <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
          </Pressable>

          <Modal
            visible={categoryOpen}
            transparent
            animationType="fade"
            onRequestClose={() => setCategoryOpen(false)}>
            <Pressable style={styles.modalBackdrop} onPress={() => setCategoryOpen(false)}>
              <Pressable style={styles.modalSheet} onPress={(e) => e.stopPropagation()}>
                <Text style={styles.modalTitle}>Choose category</Text>
                <ScrollView style={styles.modalList}>
                  {BUSINESS_CATEGORIES.map((c) => {
                    const on = category === c;
                    return (
                      <Pressable
                        key={c}
                        onPress={() => {
                          setCategory(c);
                          setCategoryOpen(false);
                        }}
                        style={[styles.option, on && styles.optionOn]}>
                        <Text style={[styles.optionText, on && styles.optionTextOn]}>{c}</Text>
                        {on ? (
                          <Ionicons name="checkmark" size={18} color={colors.primary} />
                        ) : null}
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </Pressable>
            </Pressable>
          </Modal>

          <Text style={[typography.label, styles.fieldLabelPurple]}>Currency</Text>
          <Pressable
            onPress={() => setCurrencyOpen(true)}
            style={styles.select}
            accessibilityRole="button"
            accessibilityLabel="Choose currency">
            <Text style={styles.selectValue}>
              {CURRENCIES.find((c) => c.code === currency)?.label ?? currency}
            </Text>
            <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
          </Pressable>

          <Modal
            visible={currencyOpen}
            transparent
            animationType="fade"
            onRequestClose={() => setCurrencyOpen(false)}>
            <Pressable style={styles.modalBackdrop} onPress={() => setCurrencyOpen(false)}>
              <Pressable style={styles.modalSheet} onPress={(e) => e.stopPropagation()}>
                <Text style={styles.modalTitle}>Choose currency</Text>
                <ScrollView style={styles.modalList}>
                  {CURRENCIES.map((c) => {
                    const on = currency === c.code;
                    return (
                      <Pressable
                        key={c.code}
                        onPress={() => {
                          setCurrency(c.code);
                          setCurrencyOpen(false);
                        }}
                        style={[styles.option, on && styles.optionOn]}>
                        <Text style={[styles.optionText, on && styles.optionTextOn]}>
                          {c.label}
                        </Text>
                        {on ? (
                          <Ionicons name="checkmark" size={18} color={colors.primary} />
                        ) : null}
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </Pressable>
            </Pressable>
          </Modal>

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
  select: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderColor: 'rgba(75,31,166,0.28)',
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 14,
    shadowColor: '#2A1060',
    shadowOpacity: 0.16,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
  },
  selectValue: { fontSize: 15, fontWeight: '600', color: colors.text, flex: 1 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(20,12,40,0.5)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalSheet: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 2,
    borderColor: 'rgba(75,31,166,0.25)',
    maxHeight: '70%',
    paddingVertical: spacing.md,
    overflow: 'hidden',
    shadowColor: '#2A1060',
    shadowOpacity: 0.35,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: 16 },
    elevation: 16,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  modalList: { paddingHorizontal: spacing.sm },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    borderRadius: radii.md,
  },
  optionOn: { backgroundColor: 'rgba(75,31,166,0.08)' },
  optionText: { fontSize: 15, fontWeight: '600', color: colors.text },
  optionTextOn: { color: colors.primary },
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
