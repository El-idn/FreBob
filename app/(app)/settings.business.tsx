import { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { ChoiceChip, ChipGroup, Enter, EnterFade, SectionLabel } from '@/src/components/atoms';
import { Panel, SurfaceHeader } from '@/src/components/molecules';
import { PageCanvas } from '@/src/components/organisms';
import { Button } from '@/src/components/atoms/Button';
import { Field } from '@/src/components/molecules';
import { BUSINESS_CATEGORIES, CURRENCIES, LANGUAGES } from '@/src/data/constants';
import { showAlert } from '@/src/lib/alert';
import { useAppStore } from '@/src/store/appStore';
import type { LanguageCode } from '@/src/types';
import { useBreakpoint } from '@/src/hooks/useBreakpoint';
import { colors, radii, spacing, typography } from '@/src/theme';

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

  async function save() {
    setSaving(true);
    try {
      await updateBusiness(
        {
          name: name.trim() || business?.name,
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
            <Field label="Business name" value={name} onChangeText={setName} />
            <Text style={typography.label}>Category</Text>
            <ChipGroup>
              {BUSINESS_CATEGORIES.slice(0, 6).map((c) => (
                <ChoiceChip
                  key={c}
                  label={c}
                  selected={category === c}
                  tone="soft"
                  onPress={() => setCategory(c)}
                />
              ))}
            </ChipGroup>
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
            <Text style={typography.label}>Currency</Text>
            <ChipGroup>
              {CURRENCIES.map((c) => (
                <ChoiceChip
                  key={c.code}
                  label={c.label}
                  selected={currency === c.code}
                  tone="soft"
                  onPress={() => setCurrency(c.code)}
                />
              ))}
            </ChipGroup>
            <Text style={[typography.label, { marginTop: 4 }]}>Language</Text>
            <ChipGroup>
              {LANGUAGES.map((l) => (
                <ChoiceChip
                  key={l.code}
                  label={l.label}
                  selected={language === l.code}
                  tone="soft"
                  onPress={() => setLanguage(l.code as LanguageCode)}
                />
              ))}
            </ChipGroup>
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
