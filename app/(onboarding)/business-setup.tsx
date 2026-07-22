import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Button } from '@/src/components/ui/Button';
import { Screen } from '@/src/components/ui/Screen';
import { colors, radii, spacing, typography } from '@/src/theme';

export default function BusinessSetupScreen() {
  const [businessName, setBusinessName] = useState('Chinedu Gadgets');
  const [category, setCategory] = useState('Electronics retail');
  const [location, setLocation] = useState('Alaba, Lagos');

  return (
    <Screen>
      <Text style={typography.title}>Business setup</Text>
      <Text style={styles.sub}>
        Tell FreBob about your shop. Currency defaults to Nigerian Naira (₦).
      </Text>

      <View style={styles.field}>
        <Text style={typography.label}>Business name</Text>
        <TextInput
          value={businessName}
          onChangeText={setBusinessName}
          style={styles.input}
          placeholderTextColor={colors.textMuted}
        />
      </View>

      <View style={styles.field}>
        <Text style={typography.label}>Category</Text>
        <TextInput
          value={category}
          onChangeText={setCategory}
          style={styles.input}
          placeholderTextColor={colors.textMuted}
        />
      </View>

      <View style={styles.field}>
        <Text style={typography.label}>Location / state</Text>
        <TextInput
          value={location}
          onChangeText={setLocation}
          style={styles.input}
          placeholderTextColor={colors.textMuted}
        />
      </View>

      <Button title="Go to dashboard" onPress={() => router.replace('/(tabs)')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  sub: {
    ...typography.body,
    color: colors.textMuted,
  },
  field: {
    gap: spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.white,
  },
});
