/** Lazy-load expo-audio so Ask Bob can open when the native module is missing. */

export type ExpoAudioModule = typeof import('expo-audio');

let cached: ExpoAudioModule | null | undefined;

export async function loadExpoAudio(): Promise<ExpoAudioModule | null> {
  if (cached !== undefined) return cached;
  try {
    cached = await import('expo-audio');
    return cached;
  } catch {
    cached = null;
    return null;
  }
}

export const EXPO_AUDIO_UNAVAILABLE =
  'Voice needs a runtime with expo-audio (current Expo Go for SDK 57, or a FreBob EAS / development build).';
