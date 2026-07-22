import { Link, router } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Button } from '@/src/components/ui/Button';
import { Screen } from '@/src/components/ui/Screen';
import { colors, radii, spacing, typography } from '@/src/theme';

export default function LoginScreen() {
  const [email, setEmail] = useState('chinedu@frebob.demo');
  const [password, setPassword] = useState('demo1234');

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.wrap}>
        <Text style={typography.title}>Welcome back</Text>
        <Text style={styles.sub}>
          Sign in to manage sales, stock and customer balances. Demo mode accepts any
          credentials.
        </Text>

        <View style={styles.field}>
          <Text style={typography.label}>Email or phone</Text>
          <TextInput
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            style={styles.input}
            placeholder="you@business.com"
            placeholderTextColor={colors.textMuted}
          />
        </View>

        <View style={styles.field}>
          <Text style={typography.label}>Password</Text>
          <TextInput
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            style={styles.input}
            placeholder="••••••••"
            placeholderTextColor={colors.textMuted}
          />
        </View>

        <Button
          title="Sign in"
          onPress={() => router.replace('/(onboarding)/welcome')}
        />

        <Link href="/(auth)/signup" style={styles.link}>
          New here? Create an account
        </Link>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.md,
    paddingTop: spacing.md,
  },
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
    marginTop: spacing.sm,
  },
});
