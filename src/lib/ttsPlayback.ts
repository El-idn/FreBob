import { Platform } from 'react-native';
import { EXPO_AUDIO_UNAVAILABLE, loadExpoAudio } from '@/src/lib/expoAudio';

export type TtsPlaybackHandle = {
  stop: () => void;
};

/**
 * Play YarnGPT MP3. Uses HTMLAudioElement on web; expo-audio on native.
 */
export async function playTtsMp3(input: {
  mimeType: string;
  audioBase64: string;
  onEnded: () => void;
}): Promise<TtsPlaybackHandle> {
  const uri = `data:${input.mimeType};base64,${input.audioBase64}`;

  if (Platform.OS === 'web' && typeof Audio !== 'undefined') {
    const el = new Audio(uri);
    el.onended = () => input.onEnded();
    el.onerror = () => input.onEnded();
    await el.play();
    return {
      stop: () => {
        el.pause();
        el.src = '';
        input.onEnded();
      },
    };
  }

  const audio = await loadExpoAudio();
  if (!audio?.createAudioPlayer) {
    throw new Error(EXPO_AUDIO_UNAVAILABLE);
  }

  await audio.setAudioModeAsync({
    playsInSilentMode: true,
    shouldPlayInBackground: false,
  });

  const player = audio.createAudioPlayer({ uri });
  const sub = player.addListener('playbackStatusUpdate', (status: { didJustFinish?: boolean }) => {
    if (status.didJustFinish) {
      sub.remove();
      player.remove();
      input.onEnded();
    }
  });

  player.play();
  return {
    stop: () => {
      sub.remove();
      player.remove();
      input.onEnded();
    },
  };
}

export const VOICE_NOTE_WEB =
  'Voice notes need the FreBob mobile app (microphone). On web, type your question or play YarnGPT replies with the speaker button.';

export const PIDGIN_VOICE_TEXT_ONLY =
  'Nigerian Pidgin stays text-only for YarnGPT. Switch to English, Yoruba, Hausa, or Igbo to hear Bob speak.';
