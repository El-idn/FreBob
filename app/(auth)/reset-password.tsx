import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/src/components/atoms/Button';
import { Field } from '@/src/components/molecules';
import { Screen } from '@/src/components/organisms/Screen';
import { updatePassword } from '@/src/lib/auth';
import { AUTH_CARD_MAX, colors, radii, spacing, typography } from '@/src/theme';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [info, setInfo] = useState<string | undefined>();

  async function submit() {
    setError(undefined);
    setInfo(undefined);
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await updatePassword(password);
      setInfo('Password updated. You can sign in now.');
      setTimeout(() => router.replace('/(auth)/login'), 900);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not update password. Open the link from your email again.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <View style={styles.wrap}>
        <View style={styles.card}>
          <Text style={styles.heading}>Set a new password</Text>
          <Text style={styles.sub}>
            Choose a new password for your FreBob account.
          </Text>
          <Field
            label="New password"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
          />
          <Field
            label="Confirm password"
            secureTextEntry
            value={confirm}
            onChangeText={setConfirm}
            placeholder="••••••••"
          />
          {info ? <Text style={styles.info}>{info}</Text> : null}
          {error && !info ? <Text style={styles.err}>{error}</Text> : null}
          <Button title="Update password" disabled={loading} onPress={submit} />
          <Button
            title="Back to sign in"
            variant="ghost"
            onPress={() => router.replace('/(auth)/login')}
          />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xxl,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.22)',
    padding: spacing.lg,
    gap: spacing.md,
    width: '100%',
    maxWidth: AUTH_CARD_MAX,
  },
  heading: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: -0.4,
  },
  sub: { ...typography.body, color: colors.textMuted },
  info: { ...typography.caption, color: colors.success },
  err: { ...typography.caption, color: colors.danger },
});
