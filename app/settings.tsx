import { router } from 'expo-router';
import { Text } from 'react-native';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Screen } from '@/src/components/ui/Screen';
import { typography } from '@/src/theme';

export default function SettingsScreen() {
  return (
    <Screen>
      <Text style={typography.title}>Settings</Text>

      <Card>
        <Text style={typography.subtitle}>Language</Text>
        <Text style={typography.body}>English (switcher comes with mock layer)</Text>
      </Card>

      <Card>
        <Text style={typography.subtitle}>Currency</Text>
        <Text style={typography.body}>NGN (₦)</Text>
      </Card>

      <Card>
        <Text style={typography.subtitle}>Business profile</Text>
        <Text style={typography.body}>Chinedu Gadgets · Alaba, Lagos</Text>
      </Card>

      <Button title="Reset demo data" variant="outline" onPress={() => {}} />
      <Button title="Log out" variant="ghost" onPress={() => router.replace('/(auth)/login')} />
    </Screen>
  );
}
