import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import {
  Enter,
  EnterFade,
  PageCanvas,
  Panel,
  SectionLabel,
  SurfaceHeader,
} from '@/src/components/dash';
import { Button } from '@/src/components/ui/Button';
import { Field } from '@/src/components/ui/Primitives';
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
            <View style={styles.chips}>
              {BUSINESS_CATEGORIES.slice(0, 6).map((c) => (
                <Pressable
                  key={c}
                  onPress={() => setCategory(c)}
                  style={[styles.chip, category === c && styles.chipOn]}>
                  <Text style={[styles.chipText, category === c && styles.chipTextOn]}>{c}</Text>
                </Pressable>
              ))}
            </View>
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
            <View style={styles.chips}>
              {CURRENCIES.map((c) => (
                <Pressable
                  key={c.code}
                  onPress={() => setCurrency(c.code)}
                  style={[styles.chip, currency === c.code && styles.chipOn]}>
                  <Text style={[styles.chipText, currency === c.code && styles.chipTextOn]}>
                    {c.label}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Text style={[typography.label, { marginTop: 4 }]}>Language</Text>
            <View style={styles.chips}>
              {LANGUAGES.map((l) => (
                <Pressable
                  key={l.code}
                  onPress={() => setLanguage(l.code as LanguageCode)}
                  style={[styles.chip, language === l.code && styles.chipOn]}>
                  <Text style={[styles.chipText, language === l.code && styles.chipTextOn]}>
                    {l.label}
                  </Text>
                </Pressable>
              ))}
            </View>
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
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: 'rgba(75, 31, 166, 0.12)',
    borderRadius: radii.full,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: 'rgba(75, 31, 166, 0.04)',
  },
  chipOn: {
    borderColor: 'rgba(75, 31, 166, 0.28)',
    backgroundColor: 'rgba(75, 31, 166, 0.1)',
  },
  chipText: { fontSize: 12, fontWeight: '600', color: colors.textMuted },
  chipTextOn: { color: colors.primary, fontWeight: '700' },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
});
