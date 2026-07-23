import { Alert, Platform } from 'react-native';

type Button = {
  text: string;
  style?: 'default' | 'cancel' | 'destructive';
  onPress?: () => void;
};

export function showAlert(title: string, message?: string, buttons?: Button[]) {
  if (Platform.OS === 'web') {
    const body = message ? `${title}\n\n${message}` : title;
    if (!buttons || buttons.length === 0) {
      window.alert(body);
      return;
    }
    const confirmBtn = buttons.find((b) => b.style !== 'cancel') ?? buttons[0];
    const cancelBtn = buttons.find((b) => b.style === 'cancel');
    if (cancelBtn && confirmBtn && buttons.length >= 2) {
      const ok = window.confirm(body);
      if (ok) confirmBtn.onPress?.();
      else cancelBtn.onPress?.();
      return;
    }
    window.alert(body);
    confirmBtn?.onPress?.();
    return;
  }
  Alert.alert(title, message, buttons);
}
