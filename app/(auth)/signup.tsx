import { Link, router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Button } from '@/src/components/ui/Button';
import { Screen } from '@/src/components/ui/Screen';
import { colors, radii, spacing, typography } from '@/src/theme';

export default function SignupScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  return (
    <Screen>
      <Text style={typography.title}>Create your account</Text>
      <Text style={styles.sub}>Mock sign-up for the FreBob UI scaffold.</Text>

      <View style={styles.field}>
        <Text style={typography.label}>Full name</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          style={styles.input}
          placeholder="Chinedu Okafor"
          placeholderTextColor={colors.textMuted}
        />
      </View>

      <View style={styles.field}>
        <Text style={typography.label}>Email or phone</Text>
        <TextInput
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
          style={styles.input}
          placeholder="you@business.com"
          placeholderTextColor={colors.textMuted}
        />
      </View>

      <Button title="Continue" onPress={() => router.replace('/(onboarding)/welcome')} />

      <Link href="/(auth)/login" style={styles.link}>
        Already have an account? Sign in
      </Link>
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
  link: {
    textAlign: 'center',
    color: colors.primary,
    fontWeight: '600',
  },
});
