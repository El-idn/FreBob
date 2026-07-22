import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors, typography } from '@/src/theme';

/**
 * Splash entry — routes into auth for the UI scaffold.
 * Session persistence lands with the mock data layer next.
 */
export default function SplashScreen() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 1200);
    return () => clearTimeout(timer);
  }, []);

  if (ready) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.brand}>FreBob</Text>
      <Text style={styles.tagline}>Run your business normally. FreBob remembers.</Text>
      <ActivityIndicator color={colors.accent} size="large" style={styles.loader} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  brand: {
    ...typography.hero,
    color: colors.white,
    fontSize: 44,
  },
  tagline: {
    ...typography.body,
    color: colors.secondary,
    textAlign: 'center',
    marginTop: 12,
  },
  loader: {
    marginTop: 40,
  },
});
