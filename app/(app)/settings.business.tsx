import { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { Enter, EnterFade, SectionLabel } from '@/src/components/atoms';
import { Field, Panel, SelectField, SurfaceHeader } from '@/src/components/molecules';
import { PageCanvas } from '@/src/components/organisms';
import { Button } from '@/src/components/atoms/Button';
import { BUSINESS_CATEGORIES, CURRENCIES, LANGUAGES } from '@/src/data/constants';
import { showAlert } from '@/src/lib/alert';
import { normalizeName } from '@/src/lib/normalizeName';
import { useAppStore } from '@/src/store/appStore';
import type { LanguageCode } from '@/src/types';
import { useBreakpoint } from '@/src/hooks/useBreakpoint';
import { AUTH_CARD_MAX, colors, radii, spacing, typography } from '@/src/theme';

const CATEGORY_OPTIONS = BUSINESS_CATEGORIES.map((c) => ({ label: c, value: c }));
const CURRENCY_OPTIONS = CURRENCIES.map((c) => ({ label: c.label, value: c.code }));
const LANGUAGE_OPTIONS = LANGUAGES.map((l) => ({ label: l.label, value: l.code }));

export default function BusinessSettingsScreen() {
  const { isLarge } = useBreakpoint();
  const business = useAppStore((s) => s.business);
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const updateBusiness = useAppStore((s) => s.updateBusiness);

  const [name, setName] = useState(business?.name ?? '');
  const [category, setCategory] = useState(business?.category ?? 'Electronics');
  const [location, setLocation] = useState(business?.location ?? '');
  const [phone, setPhone] = useState(business?.phone ?? '');
  const [currency, setCurrency] = useState(business?.currency ?? 'NGN');
  const [lowStockAlerts, setLowStockAlerts] = useState(true);
  const [paymentAlerts, setPaymentAlerts] = useState(true);
  const [aiSuggestions, setAiSuggestions] = useState(true);
  const [saving, setSaving] = useState(false);

  const sheetStyle = isLarge
    ? { maxWidth: AUTH_CARD_MAX, alignSelf: 'center' as const, width: '100%' as const }
    : undefined;

  async function save() {
    setSaving(true);
    try {
      await updateBusiness(
        {
          name: normalizeName(name) || business?.name,
          category,
          location,
          phone: phone.trim() || undefined,
          currency,
        },
        language,
      );
      showAlert('Saved', 'Business settings updated.');
    } catch (err) {
      showAlert(
        'Could not save',
        err instanceof Error ? err.message : 'Update failed',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <PageCanvas>
      <EnterFade>
        <SurfaceHeader
          brand
          title="Business settings"
          subtitle="Info, regional preferences, AI and notifications."
        />
      </EnterFade>

      <View style={[styles.grid, isLarge && styles.gridLarge]}>
        <Enter delay={40} style={isLarge ? styles.half : undefined}>
          <SectionLabel>Business info</SectionLabel>
          <Panel style={styles.panelGap}>
            <Field
              label="Business name"
              autoCapitalize="words"
              value={name}
              onChangeText={setName}
            />
            <SelectField
              label="Category"
              value={category}
              options={CATEGORY_OPTIONS}
              onChange={setCategory}
              modalTitle="Choose category"
              sheetStyle={sheetStyle}
            />
            <Field label="Location" value={location} onChangeText={setLocation} />
            <Field
              label="WhatsApp business phone"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
          </Panel>
        </Enter>

        <Enter delay={80} style={isLarge ? styles.half : undefined}>
          <SectionLabel>Regional</SectionLabel>
          <Panel style={styles.panelGap}>
            <SelectField
              label="Currency"
              value={currency}
              options={CURRENCY_OPTIONS}
              onChange={setCurrency}
              modalTitle="Choose currency"
              sheetStyle={sheetStyle}
            />
            <SelectField
              label="Language"
              value={language}
              options={LANGUAGE_OPTIONS}
              onChange={(v) => setLanguage(v as LanguageCode)}
              modalTitle="Choose language"
              sheetStyle={sheetStyle}
            />
          </Panel>
        </Enter>

        <Enter delay={120} style={isLarge ? styles.half : undefined}>
          <SectionLabel>Notifications</SectionLabel>
          <Panel style={styles.panelGap}>
            <ToggleRow
              label="Low stock alerts"
              value={lowStockAlerts}
              onChange={setLowStockAlerts}
            />
            <ToggleRow
              label="Payment reminders"
              value={paymentAlerts}
              onChange={setPaymentAlerts}
            />
          </Panel>
        </Enter>

        <Enter delay={160} style={isLarge ? styles.half : undefined}>
          <SectionLabel>AI preferences</SectionLabel>
          <Panel style={styles.panelGap}>
            <ToggleRow
              label="Suggested next actions"
              value={aiSuggestions}
              onChange={setAiSuggestions}
            />
            <Text style={typography.caption}>
              Bob only answers from approved business records.
            </Text>
          </Panel>
        </Enter>
      </View>

      <Enter delay={200}>
        <Button title="Save changes" disabled={saving} onPress={save} />
      </Enter>
    </PageCanvas>
  );
}

function ToggleRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <View style={styles.toggleRow}>
      <Text style={typography.label}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: colors.primary, false: colors.border }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { gap: spacing.md },
  gridLarge: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  half: { width: '48.5%' },
  panelGap: { gap: spacing.sm },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
});
