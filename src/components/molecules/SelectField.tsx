import { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii, spacing, typography } from '@/src/theme';

export type SelectOption = { label: string; value: string };

type Props = {
  label?: string;
  labelStyle?: StyleProp<TextStyle>;
  placeholder?: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  modalTitle?: string;
  /** Constrain trigger width on large screens */
  triggerStyle?: StyleProp<ViewStyle>;
  /** Constrain modal sheet width on large screens */
  sheetStyle?: StyleProp<ViewStyle>;
};

/**
 * A labelled trigger + full-screen modal picker.
 * Drop-in replacement for ChipGroup / ChoiceChip category/currency/language selectors.
 */
export function SelectField({
  label,
  labelStyle,
  placeholder = 'Select…',
  value,
  options,
  onChange,
  modalTitle,
  triggerStyle,
  sheetStyle,
}: Props) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);

  return (
    <View style={styles.wrapper}>
      {label ? <Text style={[typography.label, labelStyle]}>{label}</Text> : null}

      <Pressable
        onPress={() => setOpen(true)}
        style={[styles.trigger, triggerStyle]}
        accessibilityRole="button"
        accessibilityLabel={label ?? modalTitle ?? placeholder}>
        <Text style={[styles.triggerText, !selected && styles.placeholder]}>
          {selected?.label ?? placeholder}
        </Text>
        <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable
            style={[styles.sheet, sheetStyle]}
            onPress={(e) => e.stopPropagation()}>
            {modalTitle ? (
              <Text style={styles.sheetTitle}>{modalTitle}</Text>
            ) : null}
            <ScrollView style={styles.list} keyboardShouldPersistTaps="handled">
              {options.map((opt) => {
                const on = value === opt.value;
                return (
                  <Pressable
                    key={opt.value}
                    onPress={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    style={[styles.option, on && styles.optionOn]}>
                    <Text style={[styles.optionText, on && styles.optionTextOn]}>
                      {opt.label}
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
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 13,
    backgroundColor: colors.surface,
  },
  triggerText: { fontSize: 15, fontWeight: '600', color: colors.text, flex: 1 },
  placeholder: { color: colors.textMuted, fontWeight: '400' },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(20,12,40,0.5)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  sheet: {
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
  sheetTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  list: { paddingHorizontal: spacing.sm },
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
});
