import { Stack } from 'expo-router';
import { colors } from '@/src/theme';

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.white,
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: colors.background },
      }}>
      <Stack.Screen name="welcome" options={{ title: 'Welcome' }} />
      <Stack.Screen name="business-setup" options={{ title: 'Business setup' }} />
      <Stack.Screen
        name="aggregating"
        options={{ title: 'Aggregating', headerShown: false, gestureEnabled: false }}
      />
    </Stack>
  );
}
