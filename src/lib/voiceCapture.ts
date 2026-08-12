import { Platform } from 'react-native';
import { EncodingType, readAsStringAsync } from 'expo-file-system/legacy';
import { apiStt, isApiEnabled } from '@/src/lib/api';
import { EXPO_AUDIO_UNAVAILABLE, loadExpoAudio } from '@/src/lib/expoAudio';

type VoiceRecorder = {
  uri: string | null;
  prepareToRecordAsync: (options?: object) => Promise<void>;
  record: () => void;
  stop: () => Promise<void>;
};

let current: VoiceRecorder | null = null;

export async function startRecording(): Promise<void> {
  const audio = await loadExpoAudio();
  if (!audio?.AudioModule?.AudioRecorder) {
    throw new Error(EXPO_AUDIO_UNAVAILABLE);
  }

  const permission = await audio.requestRecordingPermissionsAsync();
  if (!permission.granted) {
    throw new Error('Allow microphone access to record a sale.');
  }

  await audio.setAudioModeAsync({
    allowsRecording: true,
    playsInSilentMode: true,
  });

  const rec = new audio.AudioModule.AudioRecorder(audio.RecordingPresets.HIGH_QUALITY);
  await rec.prepareToRecordAsync(audio.RecordingPresets.HIGH_QUALITY);
  rec.record();
  current = rec;
}

export async function stopRecording(): Promise<string> {
  if (!current) throw new Error('No recording in progress.');
  await current.stop();
  const uri = current.uri;
  current = null;

  const audio = await loadExpoAudio();
  if (audio) {
    await audio.setAudioModeAsync({
      allowsRecording: false,
      playsInSilentMode: true,
    });
  }

  if (!uri) throw new Error('Could not save the recording. Try again.');
  return uri;
}

export async function cancelRecording(): Promise<void> {
  if (!current) return;
  try {
    await current.stop();
  } catch {
    /* ignore */
  }
  current = null;
}

export async function readAudioBase64(uri: string): Promise<string> {
  return readAsStringAsync(uri, { encoding: EncodingType.Base64 });
}

export async function transcribeEnglish(uri: string): Promise<string> {
  if (!isApiEnabled()) {
    throw new Error('Connect FreBob API so FreBob can transcribe your voice sale.');
  }
  const audioBase64 = await readAudioBase64(uri);
  const mimeType = Platform.OS === 'ios' ? 'audio/mp4' : 'audio/m4a';
  const stt = await apiStt({
    audioBase64,
    mimeType,
    languageHint: 'en',
  });
  const english = stt.englishText.trim();
  if (!english) {
    throw new Error('No speech detected. Please record again.');
  }
  return english;
}
