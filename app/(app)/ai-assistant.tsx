import { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeInRight,
  FadeInUp,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { BobAvatar } from '@/src/components/organisms/BobAvatar';
import { useBreakpoint } from '@/src/hooks/useBreakpoint';
import { showAlert } from '@/src/lib/alert';
import { apiStt, apiTts, isApiEnabled } from '@/src/lib/api';
import { EXPO_AUDIO_UNAVAILABLE, loadExpoAudio } from '@/src/lib/expoAudio';
import {
  PIDGIN_VOICE_TEXT_ONLY,
  playTtsMp3,
  type TtsPlaybackHandle,
  VOICE_NOTE_WEB,
} from '@/src/lib/ttsPlayback';
import { readAudioBase64 } from '@/src/lib/voiceCapture';
import { colors, CHAT_PANEL_MAX, radii, spacing, typography } from '@/src/theme';
import { useAppStore } from '@/src/store/appStore';
import { useChatStore } from '@/src/store/chatStore';
import { LANGUAGES } from '@/src/data/constants';
import type { ChatMessage, LanguageCode } from '@/src/types';

/** Matches AppShell bottomNav height (safe-area handled separately). */
const TAB_BAR_HEIGHT = 64;

type AudioRecorderHandle = {
  uri: string | null;
  prepareToRecordAsync: (options?: object) => Promise<void>;
  record: () => void;
  stop: () => Promise<void>;
};

const PROMPTS = [
  'What is FreBob?',
  'How much did I sell today?',
  'How much money entered today?',
  'Who still owes me?',
  'Wetin I sell pass today?',
  'What is almost out of stock?',
  'Ta ni o tun je mi lowo?',
];

export default function AiAssistantScreen() {
  const { isLarge } = useBreakpoint();
  const insets = useSafeAreaInsets();
  const messages = useChatStore((s) => s.chatMessages);
  const threads = useChatStore((s) => s.chatThreads);
  const activeThreadId = useChatStore((s) => s.activeThreadId);
  const askChatbot = useChatStore((s) => s.askChatbot);
  const newChatThread = useChatStore((s) => s.newChatThread);
  const selectChatThread = useChatStore((s) => s.selectChatThread);
  const deleteChatThread = useChatStore((s) => s.deleteChatThread);
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const [text, setText] = useState('');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const listRef = useRef<FlatList>(null);
  const ttsPlaybackRef = useRef<TtsPlaybackHandle | null>(null);
  const recordingRef = useRef<AudioRecorderHandle | null>(null);
  const voiceSupported = language !== 'pcm';

  const busy = thinking || recording || transcribing;
  const hasUserMsgs = messages.some((m) => m.role === 'user');
  // Mobile: clear absolute bottom tab. Large: keep composer off the screen edge.
  // When the keyboard is open, lift by keyboard height instead (tab bar is covered).
  const bottomClearance = isLarge
    ? insets.bottom + spacing.xl + spacing.md
    : TAB_BAR_HEIGHT + insets.bottom + spacing.sm;
  const keyboardLift = keyboardHeight > 0 ? keyboardHeight : 0;
  const contentBottomPad = keyboardLift > 0 ? keyboardLift : bottomClearance;
  const languageLabel =
    LANGUAGES.find((l) => l.code === language)?.label ?? 'English';

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const onShow = Keyboard.addListener(showEvent, (e) => {
      setKeyboardHeight(e.endCoordinates.height);
      requestAnimationFrame(() => {
        listRef.current?.scrollToEnd({ animated: true });
      });
    });
    const onHide = Keyboard.addListener(hideEvent, () => setKeyboardHeight(0));
    return () => {
      onShow.remove();
      onHide.remove();
    };
  }, []);

  useEffect(() => {
    return () => {
      ttsPlaybackRef.current?.stop();
      ttsPlaybackRef.current = null;
      if (recordingRef.current) {
        void recordingRef.current.stop().catch(() => undefined);
        recordingRef.current = null;
      }
    };
  }, []);

  function stopSpeaking() {
    ttsPlaybackRef.current?.stop();
    ttsPlaybackRef.current = null;
    setSpeaking(false);
  }

  async function send(q: string) {
    const question = q.trim();
    if (!question || busy) return;
    setText('');
    setThinking(true);
    try {
      await askChatbot(question);
    } finally {
      setThinking(false);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80);
    }
  }

  async function toggleVoiceNote() {
    if (thinking || transcribing || speaking) return;

    if (Platform.OS === 'web') {
      showAlert('Voice note', VOICE_NOTE_WEB);
      return;
    }

    if (recording && recordingRef.current) {
      try {
        setRecording(false);
        setTranscribing(true);
        await recordingRef.current.stop();
        const uri = recordingRef.current.uri;
        recordingRef.current = null;

        const audio = await loadExpoAudio();
        if (audio) {
          await audio.setAudioModeAsync({
            allowsRecording: false,
            playsInSilentMode: true,
          });
        }

        if (!uri) {
          showAlert('Voice note', 'Could not save the recording. Try again.');
          return;
        }
        if (!isApiEnabled()) {
          showAlert('Voice note', 'Connect FreBob API so Bob can transcribe your voice note.');
          return;
        }

        const audioBase64 = await readAudioBase64(uri);
        const mimeType = Platform.OS === 'ios' ? 'audio/mp4' : 'audio/m4a';
        const stt = await apiStt({
          audioBase64,
          mimeType,
          languageHint: language,
        });

        const english = stt.englishText.trim();
        if (!english) {
          showAlert('Voice note', 'No speech detected. Please record again.');
          return;
        }

        setThinking(true);
        try {
          await askChatbot(english, {
            replyLanguage: stt.language,
            originalText: stt.originalText,
            source: 'voice',
          });
        } finally {
          setThinking(false);
          setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80);
        }
      } catch (err) {
        showAlert(
          'Voice note',
          err instanceof Error ? err.message : 'Could not process your voice note.',
        );
      } finally {
        setTranscribing(false);
      }
      return;
    }

    try {
      const audio = await loadExpoAudio();
      if (!audio?.AudioModule?.AudioRecorder) {
        showAlert('Voice note', EXPO_AUDIO_UNAVAILABLE);
        return;
      }

      const permission = await audio.requestRecordingPermissionsAsync();
      if (!permission.granted) {
        showAlert('Microphone', 'Allow microphone access to send voice notes to Bob.');
        return;
      }
      if (!isApiEnabled()) {
        showAlert('Voice note', 'Connect FreBob API so Bob can transcribe your voice note.');
        return;
      }

      if (speaking) stopSpeaking();

      await audio.setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });

      const rec = new audio.AudioModule.AudioRecorder(audio.RecordingPresets.HIGH_QUALITY);
      await rec.prepareToRecordAsync(audio.RecordingPresets.HIGH_QUALITY);
      rec.record();
      recordingRef.current = rec;
      setRecording(true);
    } catch (err) {
      recordingRef.current = null;
      setRecording(false);
      const msg = err instanceof Error ? err.message : 'Could not start recording.';
      showAlert(
        'Voice note',
        /ExpoAudio|ExponentAV|native module/i.test(msg) ? EXPO_AUDIO_UNAVAILABLE : msg,
      );
    }
  }

  async function speakLatestReply() {
    if (speaking) {
      stopSpeaking();
      return;
    }

    const latest = [...messages].reverse().find((m) => m.role === 'assistant' && m.text.trim());
    if (!latest) {
      showAlert('Voice', 'Ask Bob a question first, then tap the speaker to hear the answer.');
      return;
    }
    if (!isApiEnabled()) {
      showAlert('Voice', 'Connect FreBob API to use YarnGPT voice.');
      return;
    }
    if (!voiceSupported) {
      showAlert('Voice', PIDGIN_VOICE_TEXT_ONLY);
      return;
    }

    try {
      ttsPlaybackRef.current?.stop();
      ttsPlaybackRef.current = null;
      setSpeaking(true);

      const result = await apiTts({ text: latest.text, language });
      if (!result.supported || !result.audioBase64) {
        showAlert('Voice', !result.supported ? result.reason : 'No audio returned.');
        setSpeaking(false);
        return;
      }

      ttsPlaybackRef.current = await playTtsMp3({
        mimeType: result.mimeType,
        audioBase64: result.audioBase64,
        onEnded: () => {
          ttsPlaybackRef.current = null;
          setSpeaking(false);
        },
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not play YarnGPT audio.';
      showAlert(
        'Voice',
        /ExpoAudio|ExponentAV|native module/i.test(msg) ? EXPO_AUDIO_UNAVAILABLE : msg,
      );
      setSpeaking(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View
        style={[
          styles.outer,
          isLarge && styles.outerLarge,
          { paddingBottom: contentBottomPad },
        ]}>
        <View style={[styles.shell, isLarge && { maxWidth: CHAT_PANEL_MAX }]}>
          <Atmosphere />

          <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
            <PulseAvatar speaking={speaking || thinking} />
            <View style={{ flex: 1 }}>
              <Text style={styles.headerTitle}>Ask Bob</Text>
              <View style={styles.onlineRow}>
                <PulseDot active={!thinking} busy={thinking} />
                <Text style={styles.online}>
                  {thinking
                    ? 'Bob is reading your FreBob data…'
                    : transcribing
                      ? 'Transcribing your voice note…'
                      : speaking
                        ? 'Speaking with YarnGPT…'
                        : voiceSupported
                          ? 'Online · FreBob + YarnGPT voice'
                          : 'Online · Pidgin is text-only (voice off)'}
                </Text>
              </View>
            </View>
            <Pressable style={styles.iconBtn} onPress={() => setHistoryOpen(true)}>
              <Ionicons name="time-outline" size={18} color={colors.primary} />
            </Pressable>
            <Pressable
              style={styles.iconBtn}
              onPress={() => {
                newChatThread();
                setText('');
              }}>
              <Ionicons name="create-outline" size={18} color={colors.primary} />
            </Pressable>
          </Animated.View>

          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={(m) => m.id}
            style={styles.flex}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            contentContainerStyle={[styles.list, { paddingBottom: spacing.lg }]}
            onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
            ListHeaderComponent={
              !hasUserMsgs ? (
                <EmptyHero onPrompt={send} disabled={busy} />
              ) : (
                <Animated.View entering={FadeInDown.duration(350)} style={styles.prompts}>
                  {PROMPTS.slice(0, 3).map((p, i) => (
                    <Animated.View
                      key={p}
                      entering={FadeInUp.delay(40 * i).duration(280)}>
                      <Pressable
                        disabled={busy}
                        onPress={() => void send(p)}
                        style={({ pressed }) => [
                          styles.prompt,
                          pressed && styles.promptPressed,
                          busy && styles.promptDisabled,
                        ]}>
                        <Text style={styles.promptText}>{p}</Text>
                      </Pressable>
                    </Animated.View>
                  ))}
                </Animated.View>
              )
            }
            ListFooterComponent={
              thinking || transcribing ? (
                <ThinkingBubble label={transcribing ? 'Transcribing…' : undefined} />
              ) : null
            }
            renderItem={({ item, index }) => <MessageBubble item={item} index={index} />}
          />

          <View style={styles.composer}>
            <View style={[styles.composerShell, inputFocused && styles.composerShellFocused]}>
              <TextInput
                value={text}
                onChangeText={setText}
                placeholder={
                  recording
                    ? 'Recording… tap mic to send'
                    : transcribing
                      ? 'Translating to English…'
                      : 'Ask about FreBob, sales, balances…'
                }
                placeholderTextColor={colors.textSubtle}
                style={styles.input}
                onSubmitEditing={() => void send(text)}
                onFocus={() => {
                  setInputFocused(true);
                  setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
                }}
                onBlur={() => setInputFocused(false)}
                returnKeyType="send"
                editable={!busy}
                multiline
                textAlignVertical="top"
                blurOnSubmit={false}
              />

              <View style={styles.composerToolbar}>
                <Pressable
                  onPress={() => setLanguageOpen(true)}
                  style={styles.langSelect}
                  accessibilityRole="button"
                  accessibilityLabel={`Reply language: ${languageLabel}`}>
                  <Ionicons name="globe-outline" size={14} color={colors.primary} />
                  <Text style={styles.langSelectValue} numberOfLines={1}>
                    {languageLabel}
                  </Text>
                  <Ionicons name="chevron-down" size={12} color={colors.textMuted} />
                </Pressable>

                <View style={styles.composerToolbarRight}>
                  <RecordButton
                    recording={recording}
                    disabled={thinking || transcribing || speaking}
                    onPress={() => void toggleVoiceNote()}
                  />
                  <SpeakButton
                    speaking={speaking}
                    disabled={busy && !speaking}
                    voiceSupported={voiceSupported}
                    onPress={() => void speakLatestReply()}
                  />
                  <Pressable
                    style={[styles.send, (!text.trim() || busy) && styles.sendDisabled]}
                    disabled={!text.trim() || busy}
                    onPress={() => void send(text)}
                    accessibilityRole="button"
                    accessibilityLabel="Send message">
                    <Ionicons name="arrow-up" size={18} color={colors.white} />
                  </Pressable>
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>

      <Modal
        visible={languageOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setLanguageOpen(false)}>
        <Pressable
          style={[styles.langModalBackdrop, isLarge && styles.langModalBackdropLarge]}
          onPress={() => setLanguageOpen(false)}>
          <Pressable
            style={[styles.langModalSheet, isLarge && styles.langModalSheetLarge]}
            onPress={(e) => e.stopPropagation()}>
            <Text style={styles.langModalTitle}>Choose language</Text>
            <ScrollView style={[styles.langModalList, isLarge && styles.langModalListLarge]}>
              {LANGUAGES.map((l) => {
                const on = language === l.code;
                return (
                  <Pressable
                    key={l.code}
                    onPress={() => {
                      setLanguage(l.code as LanguageCode);
                      setLanguageOpen(false);
                    }}
                    style={[styles.langOption, on && styles.langOptionOn]}>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={[styles.langOptionText, on && styles.langOptionTextOn]}>
                        {l.label}
                      </Text>
                      <Text style={styles.langVoiceHint}>
                        {l.voice ? 'YarnGPT voice' : 'Text only · no YarnGPT voice'}
                      </Text>
                    </View>
                    {on ? (
                      <Ionicons name="checkmark" size={18} color={colors.primary} />
                    ) : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal visible={historyOpen} animationType="slide" transparent onRequestClose={() => setHistoryOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHead}>
              <Text style={typography.subtitle}>Chat history</Text>
              <Pressable onPress={() => setHistoryOpen(false)}>
                <Ionicons name="close" size={22} color={colors.textMuted} />
              </Pressable>
            </View>
            <Pressable
              style={styles.newChat}
              onPress={() => {
                newChatThread();
                setHistoryOpen(false);
              }}>
              <Ionicons name="add-circle-outline" size={18} color={colors.primary} />
              <Text style={styles.newChatText}>New chat</Text>
            </Pressable>
            <FlatList
              data={threads}
              keyExtractor={(t) => t.id}
              renderItem={({ item }) => {
                const active = item.id === activeThreadId;
                return (
                  <View style={[styles.threadRow, active && styles.threadActive]}>
                    <Pressable
                      style={{ flex: 1 }}
                      onPress={() => {
                        selectChatThread(item.id);
                        setHistoryOpen(false);
                      }}>
                      <Text style={typography.label} numberOfLines={1}>
                        {item.title}
                      </Text>
                      <Text style={typography.caption}>
                        {new Date(item.updatedAt).toLocaleString()}
                      </Text>
                    </Pressable>
                    {active ? <View style={styles.activeDot} /> : null}
                    <Pressable
                      hitSlop={8}
                      onPress={() => deleteChatThread(item.id)}
                      accessibilityLabel="Delete chat">
                      <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
                    </Pressable>
                  </View>
                );
              }}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function Atmosphere() {
  const drift = useSharedValue(0);
  useEffect(() => {
    drift.value = withRepeat(
      withTiming(1, { duration: 9000, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [drift]);

  const orbA = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(drift.value, [0, 1], [0, 18]) },
      { translateY: interpolate(drift.value, [0, 1], [0, -12]) },
    ],
    opacity: interpolate(drift.value, [0, 1], [0.35, 0.55]),
  }));
  const orbB = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(drift.value, [0, 1], [0, -14]) },
      { translateY: interpolate(drift.value, [0, 1], [0, 16]) },
    ],
    opacity: interpolate(drift.value, [0, 1], [0.28, 0.45]),
  }));

  return (
    <View pointerEvents="none" style={styles.atmosphere}>
      <LinearGradient
        colors={['#F8F4FF', '#FFFFFF', '#FFF6EC']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Animated.View style={[styles.orbPurple, orbA]} />
      <Animated.View style={[styles.orbOrange, orbB]} />
    </View>
  );
}

function PulseAvatar({ speaking }: { speaking: boolean }) {
  const pulse = useSharedValue(1);
  useEffect(() => {
    pulse.value = speaking
      ? withRepeat(
          withSequence(
            withTiming(1.08, { duration: 520 }),
            withTiming(1, { duration: 520 }),
          ),
          -1,
          false,
        )
      : withTiming(1, { duration: 220 });
  }, [speaking, pulse]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  return (
    <Animated.View style={style}>
      <BobAvatar size="sm" />
    </Animated.View>
  );
}

function PulseDot({ active, busy }: { active: boolean; busy: boolean }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withRepeat(withTiming(1, { duration: busy ? 500 : 1400 }), -1, true);
  }, [busy, t]);

  const style = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [0, 1], [0.45, 1]),
    transform: [{ scale: interpolate(t.value, [0, 1], [0.85, 1.15]) }],
    backgroundColor: busy ? colors.accent : colors.success,
  }));

  return <Animated.View style={[styles.onlineDot, style, !active && !busy && { opacity: 0.5 }]} />;
}

function EmptyHero({
  onPrompt,
  disabled,
}: {
  onPrompt: (q: string) => void;
  disabled: boolean;
}) {
  const float = useSharedValue(0);
  useEffect(() => {
    float.value = withRepeat(
      withTiming(1, { duration: 2800, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [float]);
  const avatarStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(float.value, [0, 1], [0, -8]) }],
  }));

  return (
    <Animated.View entering={FadeIn.duration(450)} style={styles.empty}>
      <Animated.View style={avatarStyle}>
        <View style={styles.heroRing}>
          <BobAvatar size="lg" />
        </View>
      </Animated.View>
      <Animated.Text entering={FadeInUp.delay(80).duration(400)} style={styles.emptyTitle}>
        What do you want to know?
      </Animated.Text>
      <Animated.Text entering={FadeInUp.delay(140).duration(400)} style={styles.emptyBody}>
        Ask about FreBob itself, or about your approved chats, sales, stock, and customers — Bob
        answers for your business, not the open internet.
      </Animated.Text>
      <View style={styles.prompts}>
        {PROMPTS.map((p, i) => (
          <Animated.View key={p} entering={FadeInUp.delay(180 + i * 55).duration(320)}>
            <Pressable
              disabled={disabled}
              onPress={() => onPrompt(p)}
              style={({ pressed }) => [
                styles.prompt,
                pressed && styles.promptPressed,
                disabled && styles.promptDisabled,
              ]}>
              <Text style={styles.promptText}>{p}</Text>
            </Pressable>
          </Animated.View>
        ))}
      </View>
    </Animated.View>
  );
}

function MessageBubble({ item, index }: { item: ChatMessage; index: number }) {
  const entering =
    item.role === 'user'
      ? FadeInRight.delay(Math.min(index * 20, 120)).duration(280)
      : FadeInDown.delay(Math.min(index * 20, 120)).duration(320);

  const displayText = unescapeChatDisplay(item.text);

  if (item.role === 'user') {
    return (
      <Animated.View entering={entering} style={[styles.bubble, styles.bubbleUser]}>
        <Text style={styles.bubbleTextUser}>{displayText}</Text>
        {item.originalText ? (
          <Text style={styles.bubbleOriginal}>{item.originalText}</Text>
        ) : null}
        {item.source === 'voice' ? (
          <View style={styles.voiceTag}>
            <Ionicons name="mic" size={11} color="rgba(255,255,255,0.85)" />
            <Text style={styles.voiceTagText}>Voice note</Text>
          </View>
        ) : null}
      </Animated.View>
    );
  }

  return (
    <Animated.View entering={entering} style={styles.botRow}>
      <BobAvatar size="xs" />
      <View style={[styles.bubble, styles.bubbleBot]}>
        <Text style={styles.bubbleText}>{displayText}</Text>
        {item.evidence ? (
          <View style={styles.evidence}>
            <Ionicons name="sparkles-outline" size={12} color={colors.primary} />
            <Text style={styles.evidenceText}>Based on: {item.evidence}</Text>
          </View>
        ) : null}
      </View>
    </Animated.View>
  );
}

/** Show real paragraphs when a reply still contains literal \\n from JSON. */
function unescapeChatDisplay(text: string): string {
  if (!text.includes('\\n') && !text.includes('\\t')) return text;
  return text.replace(/\\n/g, '\n').replace(/\\t/g, '\t');
}

function ThinkingBubble({ label }: { label?: string }) {
  const a = useSharedValue(0);
  const b = useSharedValue(0);
  const c = useSharedValue(0);
  useEffect(() => {
    const bounce = (v: SharedValue<number>, delay: number) => {
      v.value = withDelay(
        delay,
        withRepeat(
          withSequence(
            withTiming(1, { duration: 320 }),
            withTiming(0, { duration: 320 }),
          ),
          -1,
          false,
        ),
      );
    };
    bounce(a, 0);
    bounce(b, 120);
    bounce(c, 240);
  }, [a, b, c]);

  const sA = useAnimatedStyle(() => ({
    opacity: interpolate(a.value, [0, 1], [0.35, 1]),
    transform: [{ translateY: interpolate(a.value, [0, 1], [0, -4]) }],
  }));
  const sB = useAnimatedStyle(() => ({
    opacity: interpolate(b.value, [0, 1], [0.35, 1]),
    transform: [{ translateY: interpolate(b.value, [0, 1], [0, -4]) }],
  }));
  const sC = useAnimatedStyle(() => ({
    opacity: interpolate(c.value, [0, 1], [0.35, 1]),
    transform: [{ translateY: interpolate(c.value, [0, 1], [0, -4]) }],
  }));

  return (
    <Animated.View entering={FadeIn.duration(200)} style={styles.botRow}>
      <BobAvatar size="xs" />
      <View style={[styles.bubble, styles.bubbleBot, styles.thinkingBubble]}>
        {label ? <Text style={styles.thinkingLabel}>{label}</Text> : null}
        <Animated.View style={[styles.dot, sA]} />
        <Animated.View style={[styles.dot, sB]} />
        <Animated.View style={[styles.dot, sC]} />
      </View>
    </Animated.View>
  );
}

function RecordButton({
  recording,
  disabled,
  onPress,
}: {
  recording: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  const pulse = useSharedValue(1);
  useEffect(() => {
    pulse.value = recording
      ? withRepeat(
          withSequence(withTiming(1.14, { duration: 420 }), withTiming(1, { duration: 420 })),
          -1,
          false,
        )
      : withTiming(1, { duration: 200 });
  }, [recording, pulse]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));

  return (
    <Animated.View style={style}>
      <Pressable
        style={[
          styles.toolBtn,
          recording && styles.toolBtnRecording,
          disabled && styles.toolBtnDisabled,
        ]}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={recording ? 'Stop and send voice note' : 'Record voice note'}
        onPress={onPress}>
        <Ionicons
          name={recording ? 'stop' : 'mic-outline'}
          size={18}
          color={recording ? colors.white : colors.primary}
        />
      </Pressable>
    </Animated.View>
  );
}

function SpeakButton({
  speaking,
  disabled,
  voiceSupported,
  onPress,
}: {
  speaking: boolean;
  disabled: boolean;
  voiceSupported: boolean;
  onPress: () => void;
}) {
  const pulse = useSharedValue(1);
  useEffect(() => {
    pulse.value = speaking
      ? withRepeat(
          withSequence(withTiming(1.12, { duration: 450 }), withTiming(1, { duration: 450 })),
          -1,
          false,
        )
      : withTiming(1, { duration: 200 });
  }, [speaking, pulse]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));

  return (
    <Animated.View style={style}>
      <Pressable
        style={[
          styles.toolBtn,
          speaking && styles.toolBtnSpeaking,
          !voiceSupported && styles.toolBtnMuted,
          disabled && !speaking && styles.toolBtnDisabled,
        ]}
        disabled={disabled && !speaking}
        accessibilityRole="button"
        accessibilityLabel={
          speaking
            ? 'Stop YarnGPT voice'
            : voiceSupported
              ? 'Play Bob reply with YarnGPT'
              : 'Pidgin is text-only; switch language for YarnGPT'
        }
        onPress={onPress}>
        <Ionicons
          name={speaking ? 'stop' : voiceSupported ? 'volume-medium-outline' : 'volume-mute-outline'}
          size={18}
          color={
            speaking
              ? colors.accentDark
              : voiceSupported
                ? colors.primary
                : colors.textMuted
          }
        />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  outer: { flex: 1, paddingHorizontal: spacing.md },
  outerLarge: { alignItems: 'center', paddingHorizontal: spacing.xl },
  shell: {
    flex: 1,
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.28)',
    overflow: 'visible',
    shadowColor: '#4B1FA6',
    shadowOpacity: 0.22,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  atmosphere: {
    ...StyleSheet.absoluteFill,
    borderRadius: radii.xl,
    overflow: 'hidden',
  },
  orbPurple: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    top: -40,
    right: -50,
    backgroundColor: 'rgba(75, 31, 166, 0.14)',
  },
  orbOrange: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    bottom: 120,
    left: -40,
    backgroundColor: 'rgba(247, 147, 30, 0.16)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(75, 31, 166, 0.16)',
    backgroundColor: 'rgba(255,255,255,0.88)',
    zIndex: 2,
    shadowColor: colors.primary,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  headerTitle: { ...typography.subtitle, color: colors.primary },
  onlineRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  onlineDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.success },
  online: { ...typography.caption, color: colors.textMuted, flexShrink: 1 },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(75, 31, 166, 0.22)',
    shadowColor: colors.primary,
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  list: { padding: spacing.md, gap: spacing.sm, zIndex: 1 },
  empty: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.lg },
  heroRing: {
    padding: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderWidth: 2,
    borderColor: 'rgba(247, 147, 30, 0.55)',
    shadowColor: colors.accent,
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  emptyTitle: { ...typography.subtitle, color: colors.primary, textAlign: 'center' },
  emptyBody: { ...typography.body, color: colors.textMuted, textAlign: 'center', paddingHorizontal: 8 },
  prompts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: spacing.md,
    justifyContent: 'center',
  },
  prompt: {
    backgroundColor: 'rgba(245, 241, 252, 0.98)',
    borderRadius: radii.full,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.28)',
    shadowColor: colors.primary,
    shadowOpacity: 0.14,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  promptPressed: {
    backgroundColor: colors.accentLight,
    borderColor: 'rgba(247, 147, 30, 0.65)',
    shadowColor: colors.accent,
    shadowOpacity: 0.28,
  },
  promptDisabled: { opacity: 0.5 },
  promptText: { color: colors.secondaryForeground, fontWeight: '600', fontSize: 12 },
  botRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    marginBottom: 8,
    maxWidth: '92%',
  },
  bubble: { maxWidth: '88%', borderRadius: 20, padding: 12, marginBottom: 8 },
  bubbleUser: {
    alignSelf: 'flex-end',
    backgroundColor: colors.primary,
    borderBottomRightRadius: 6,
    borderWidth: 1.5,
    borderColor: 'rgba(90, 42, 191, 0.9)',
    shadowColor: colors.primary,
    shadowOpacity: 0.32,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
  },
  bubbleBot: {
    backgroundColor: 'rgba(255,255,255,0.98)',
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.22)',
    borderBottomLeftRadius: 6,
    maxWidth: '100%',
    marginBottom: 0,
    shadowColor: colors.primary,
    shadowOpacity: 0.14,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  thinkingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 14,
    paddingHorizontal: 16,
    minWidth: 72,
  },
  thinkingLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
    marginRight: 4,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  bubbleText: { ...typography.body, color: colors.text },
  bubbleTextUser: { ...typography.body, color: colors.white },
  bubbleOriginal: {
    marginTop: 6,
    fontSize: 12,
    lineHeight: 17,
    color: 'rgba(255,255,255,0.72)',
  },
  voiceTag: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
  },
  voiceTagText: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.85)',
  },
  evidence: {
    marginTop: 8,
    padding: 8,
    borderRadius: radii.sm,
    backgroundColor: colors.secondary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(75, 31, 166, 0.14)',
  },
  evidenceText: { fontSize: 12, color: colors.textMuted, flex: 1 },
  langSelect: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 32,
    paddingHorizontal: 10,
    borderRadius: radii.full,
    backgroundColor: 'rgba(75, 31, 166, 0.08)',
  },
  langSelectValue: {
    flexShrink: 1,
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
    maxWidth: 88,
  },
  langModalBackdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  langModalBackdropLarge: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  langModalSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    maxHeight: '45%',
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.22)',
    borderBottomWidth: 0,
  },
  langModalSheetLarge: {
    width: 280,
    maxWidth: '90%',
    maxHeight: undefined,
    borderRadius: radii.xl,
    borderBottomWidth: 1.5,
    shadowColor: colors.primary,
    shadowOpacity: 0.18,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  langModalTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  langModalList: { maxHeight: 240 },
  langModalListLarge: { maxHeight: undefined },
  langOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: 'transparent',
    marginBottom: 2,
  },
  langOptionOn: {
    backgroundColor: colors.secondary,
    borderColor: 'rgba(75, 31, 166, 0.28)',
  },
  langOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  langOptionTextOn: {
    color: colors.primary,
    fontWeight: '700',
  },
  langVoiceHint: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
    fontWeight: '500',
  },
  composer: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(75, 31, 166, 0.14)',
    backgroundColor: 'rgba(255,255,255,0.96)',
    zIndex: 2,
  },
  composerShell: {
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.18)',
    borderRadius: 20,
    backgroundColor: colors.surface,
    paddingTop: 12,
    paddingHorizontal: 12,
    paddingBottom: 8,
    gap: 6,
    shadowColor: colors.primary,
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  composerShellFocused: {
    borderColor: 'rgba(75, 31, 166, 0.42)',
    shadowOpacity: 0.12,
    shadowRadius: 16,
  },
  composerToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 40,
  },
  composerToolbarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  input: {
    width: '100%',
    minHeight: 44,
    maxHeight: 120,
    paddingHorizontal: 4,
    paddingVertical: 4,
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
  send: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 2,
  },
  sendDisabled: { opacity: 0.35 },
  toolBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolBtnDisabled: { opacity: 0.4 },
  toolBtnMuted: { opacity: 0.55 },
  toolBtnRecording: {
    backgroundColor: colors.primary,
  },
  toolBtnSpeaking: {
    backgroundColor: colors.accentLight,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.xxl,
    borderTopRightRadius: radii.xxl,
    padding: spacing.lg,
    maxHeight: '70%',
    gap: spacing.sm,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.22)',
    borderBottomWidth: 0,
    shadowColor: colors.primary,
    shadowOpacity: 0.25,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: -8 },
    elevation: 12,
  },
  modalHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  newChat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
  },
  newChatText: { color: colors.primary, fontWeight: '600', fontSize: 13 },
  threadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  threadActive: {
    backgroundColor: colors.secondary,
    marginHorizontal: -8,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(75, 31, 166, 0.2)',
  },
  activeDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary },
});
