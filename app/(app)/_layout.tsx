import { Stack } from 'expo-router';
import { AppShell } from '@/src/components/organisms/AppShell';

export default function AppGroupLayout() {
  return (
    <AppShell>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' } }}>
        <Stack.Screen name="dashboard" />
        <Stack.Screen name="ai-assistant" />
        <Stack.Screen name="add-record" />
        <Stack.Screen name="inventory" />
        <Stack.Screen name="reports" />
        <Stack.Screen name="orders" />
        <Stack.Screen name="order/[id]" />
        <Stack.Screen name="customers" />
        <Stack.Screen name="customers/[id]" />
        <Stack.Screen name="scanner" />
        <Stack.Screen name="business-memory" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="settings.business" />
        <Stack.Screen name="profile" />
      </Stack>
    </AppShell>
  );
}
