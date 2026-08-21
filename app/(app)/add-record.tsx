import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Badge } from '@/src/components/atoms/Badge';
import { Button } from '@/src/components/atoms/Button';
import { ChoiceChip, ChipGroup, Enter, EnterFade } from '@/src/components/atoms';
import { Panel, RecordSourceCard, SurfaceHeader } from '@/src/components/molecules';
import { PageCanvas } from '@/src/components/organisms';
import { LoadingBlock } from '@/src/components/atoms';
import { Field } from '@/src/components/molecules';
import { SEED_PRODUCTS, SMS_SAMPLES } from '@/src/data/seed';
import { getWhatsappSamplesForBusiness } from '@/src/data/whatsappSamples';
import { showAlert } from '@/src/lib/alert';
import { extractRecord } from '@/src/lib/extract';
import { isApiEnabled } from '@/src/lib/api';
import { EXPO_AUDIO_UNAVAILABLE } from '@/src/lib/expoAudio';
import { normalizeName } from '@/src/lib/normalizeName';
import {
  cancelRecording,
  startRecording,
  stopRecording,
  transcribeEnglish,
} from '@/src/lib/voiceCapture';
import { useAppStore } from '@/src/store/appStore';
import { colors, radii, spacing, typography } from '@/src/theme';

type Mode = 'menu' | 'whatsapp' | 'sms' | 'manual' | 'scanner' | 'voice';

export default function AddRecordScreen() {
  const setPending = useAppStore((s) => s.setPendingExtraction);
  const addScan = useAppStore((s) => s.addScan);
  const business = useAppStore((s) => s.business);
  const whatsappAccessEnabled = business?.whatsappAccessEnabled === true;
  const whatsappSamples = whatsappAccessEnabled
    ? getWhatsappSamplesForBusiness(business?.category)
    : [];
  const [mode, setMode] = useState<Mode>('menu');
  const [loading, setLoading] = useState(false);
  const [paste, setPaste] = useState('');
  const [sms, setSms] = useState<string>(SMS_SAMPLES[0]!.text);
  const [productId, setProductId] = useState(SEED_PRODUCTS[0]!.id);
  const [qty, setQty] = useState('1');
  const [paid, setPaid] = useState('185000');
  const [customer, setCustomer] = useState('');
  const [pickedUri, setPickedUri] = useState<string | null>(null);
  const [pickedBase64, setPickedBase64] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [transcript, setTranscript] = useState('');

  useEffect(() => {
    return () => {
      void cancelRecording();
    };
  }, []);

  async function runExtract(
    build: () => Promise<Awaited<ReturnType<typeof extractRecord>>>,
    opts?: { scanTitle?: string; imageUri?: string },
  ) {
    try {
      setLoading(true);
      let extraction = await build();
      if (opts?.scanTitle) {
        const scanId = addScan({
          title: opts.scanTitle,
          status: 'ready',
          imageUri: opts.imageUri,
        });
        extraction = { ...extraction, scanId, imageUri: opts.imageUri ?? extraction.imageUri };
      }
      setPending(extraction);
      router.push('/review');
    } catch (err) {
      showAlert(
        'Could not extract',
        err instanceof Error ? err.message : 'Try a sample conversation instead.',
      );
    } finally {
      setLoading(false);
    }
  }

  async function pickImage(from: 'camera' | 'library') {
    const permission =
      from === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showAlert('Permission needed', 'Allow camera or photos to scan a receipt.');
      return;
    }
    const result =
      from === 'camera'
        ? await ImagePicker.launchCameraAsync({ quality: 0.7, allowsEditing: true, base64: true })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            quality: 0.7,
            base64: true,
          });
    if (result.canceled || !result.assets[0]?.uri) return;
    setPickedUri(result.assets[0].uri);
    setPickedBase64(result.assets[0].base64 ?? null);
  }

  async function toggleVoiceSale() {
    if (transcribing || loading) return;

    if (recording) {
      try {
        setRecording(false);
        setTranscribing(true);
        const uri = await stopRecording();
        const english = await transcribeEnglish(uri);
        setTranscript(english);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Could not transcribe your voice sale.';
        showAlert(
          'Voice sale',
          /ExpoAudio|ExponentAV|native module/i.test(msg) ? EXPO_AUDIO_UNAVAILABLE : msg,
        );
      } finally {
        setTranscribing(false);
      }
      return;
    }

    try {
      if (!isApiEnabled()) {
        showAlert('Voice sale', 'Connect FreBob API so FreBob can transcribe your voice sale.');
        return;
      }
      await startRecording();
      setRecording(true);
    } catch (err) {
      setRecording(false);
      const msg = err instanceof Error ? err.message : 'Could not start recording.';
      showAlert(
        'Voice sale',
        /ExpoAudio|ExponentAV|native module/i.test(msg) ? EXPO_AUDIO_UNAVAILABLE : msg,
      );
    }
  }

  if (loading) {
    return (
      <PageCanvas scroll={false}>
        <LoadingBlock
          label={
            mode === 'scanner'
              ? 'Reading receipt…'
              : mode === 'voice'
                ? 'Reading your sale…'
                : 'Reading business details…'
          }
        />
      </PageCanvas>
    );
  }

  if (mode !== 'menu') {
    return (
      <PageCanvas>
        <Button
          title="← Back"
          variant="ghost"
          onPress={() => {
            setPickedUri(null);
            setPickedBase64(null);
            setRecording(false);
            setTranscribing(false);
            void cancelRecording();
            setMode('menu');
          }}
        />
        {mode === 'whatsapp' ? (
          <>
            <EnterFade>
              <Badge label="WhatsApp simulation" tone="simulation" />
              <SurfaceHeader
                brand
                eyebrow="Business Conversation"
                title={whatsappAccessEnabled ? 'Paste or pick a chat' : 'Paste a chat'}
                subtitle={
                  whatsappAccessEnabled
                    ? `Sample chats for ${business?.category ?? 'your business'}. FreBob extracts items, payment and status for review.`
                    : 'WhatsApp access was not enabled at setup. Paste a conversation to extract, or update access in Settings.'
                }
              />
            </EnterFade>
            <Enter delay={60}>
              {whatsappAccessEnabled ? (
                <View style={styles.sampleStack}>
                  {whatsappSamples.map((sample) => (
                    <Pressable
                      key={sample.id}
                      onPress={() =>
                        runExtract(() =>
                          extractRecord({
                            source: 'whatsapp',
                            sampleId: sample.id,
                            text: sample.messages.join('\n'),
                          }),
                        )
                      }>
                      <Panel
                        style={
                          sample.id === 'sample_flagship' ? styles.flagshipPanel : undefined
                        }>
                        <Text style={typography.subtitle}>{sample.title}</Text>
                        <Text style={typography.caption}>{sample.preview}</Text>
                      </Panel>
                    </Pressable>
                  ))}
                </View>
              ) : (
                <Text style={[typography.caption, { marginBottom: spacing.sm }]}>
                  Sample conversations are hidden until WhatsApp access is allowed.
                </Text>
              )}
            </Enter>
            <TextInput
              multiline
              value={paste}
              onChangeText={setPaste}
              style={styles.area}
              placeholder="Customer: Oga, you get Samsung A15…"
              placeholderTextColor={colors.textMuted}
            />
            <Button
              title="Extract from paste"
              disabled={!paste.trim()}
              onPress={() =>
                runExtract(() => extractRecord({ source: 'whatsapp', text: paste }))
              }
            />
          </>
        ) : null}

        {mode === 'sms' ? (
          <>
            <EnterFade>
              <Badge label="SMS simulation" tone="simulation" />
              <SurfaceHeader
                brand
                title="SMS-style entry"
                subtitle="Process a short business message."
              />
            </EnterFade>
            <Enter delay={60}>
              <View style={styles.sampleStack}>
                {SMS_SAMPLES.map((sample) => (
                  <Pressable key={sample.id} onPress={() => setSms(sample.text)}>
                    <Panel>
                      <Text style={typography.label}>{sample.label}</Text>
                      <Text style={typography.caption}>{sample.text}</Text>
                    </Panel>
                  </Pressable>
                ))}
              </View>
            </Enter>
            <TextInput multiline value={sms} onChangeText={setSms} style={styles.area} />
            <Button
              title="Extract SMS"
              onPress={() => runExtract(() => extractRecord({ source: 'sms', text: sms }))}
            />
          </>
        ) : null}

        {mode === 'scanner' ? (
          <>
            <EnterFade>
              <SurfaceHeader
                brand
                title="Scan receipt"
                subtitle="Camera or gallery — OCR is mocked for this build."
              />
            </EnterFade>
            <Enter delay={60}>
              <View style={styles.rowActions}>
                <Button title="Camera" style={{ flex: 1 }} onPress={() => pickImage('camera')} />
                <Button
                  title="Gallery"
                  variant="outline"
                  style={{ flex: 1 }}
                  onPress={() => pickImage('library')}
                />
              </View>
            </Enter>
            {pickedUri ? (
              <Panel>
                <Image source={{ uri: pickedUri }} style={styles.preview} resizeMode="cover" />
                <Button
                  title="Extract from image"
                  onPress={() =>
                    runExtract(
                      () =>
                        extractRecord({
                          source: 'scanner',
                          imageUri: pickedUri,
                          imageBase64: pickedBase64 ?? undefined,
                          mimeType: 'image/jpeg',
                          text: 'Receipt image capture',
                        }),
                      {
                        scanTitle: 'Receipt scan',
                        imageUri: pickedUri,
                      },
                    )
                  }
                />
              </Panel>
            ) : (
              <Button
                title="Use demo without photo"
                variant="secondary"
                onPress={() =>
                  runExtract(() => extractRecord({ source: 'scanner' }), {
                    scanTitle: 'Demo receipt scan',
                  })
                }
              />
            )}
          </>
        ) : null}

        {mode === 'voice' ? (
          <>
            <EnterFade>
              <SurfaceHeader
                brand
                title="Voice sale"
                subtitle="Speak a sale in English. FreBob turns it into text for review."
              />
            </EnterFade>
            <Enter delay={60}>
              <Panel>
                <Pressable
                  onPress={() => void toggleVoiceSale()}
                  disabled={transcribing || loading}
                  style={[
                    styles.micBtn,
                    recording && styles.micBtnRecording,
                    (transcribing || loading) && { opacity: 0.5 },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={recording ? 'Stop recording' : 'Record voice sale'}>
                  <Ionicons
                    name={recording ? 'stop' : 'mic-outline'}
                    size={28}
                    color={recording ? colors.white : colors.primary}
                  />
                </Pressable>
                <Text style={styles.voiceStatus}>
                  {transcribing
                    ? 'Transcribing…'
                    : recording
                      ? 'Recording… tap to stop'
                      : 'Tap the mic and describe the sale in English'}
                </Text>
                <TextInput
                  multiline
                  value={transcript}
                  onChangeText={setTranscript}
                  style={styles.area}
                  editable={!recording && !transcribing}
                  placeholder="Ada paid 20,000 for two 25W chargers in cash…"
                  placeholderTextColor={colors.textMuted}
                />
                <Button
                  title="Extract sale"
                  disabled={!transcript.trim() || recording || transcribing}
                  onPress={() =>
                    runExtract(() =>
                      extractRecord({ source: 'voice', text: transcript.trim() }),
                    )
                  }
                />
              </Panel>
            </Enter>
          </>
        ) : null}

        {mode === 'manual' ? (
          <>
            <EnterFade>
              <SurfaceHeader
                brand
                title="Quick sale"
                subtitle="Enter the sale, then review before save."
              />
            </EnterFade>
            <Enter delay={60}>
              <Panel>
                <ChipGroup>
                  {SEED_PRODUCTS.map((p) => (
                    <ChoiceChip
                      key={p.id}
                      label={p.name}
                      selected={productId === p.id}
                      onPress={() => {
                        setProductId(p.id);
                        setPaid(String(p.unitPrice));
                      }}
                    />
                  ))}
                </ChipGroup>
                <Field
                  label="Customer name"
                  autoCapitalize="words"
                  value={customer}
                  onChangeText={setCustomer}
                />
                <Field label="Quantity" value={qty} onChangeText={setQty} keyboardType="number-pad" />
                <Field
                  label="Amount paid"
                  value={paid}
                  onChangeText={setPaid}
                  keyboardType="number-pad"
                />
                <Button
                  title="Review sale"
                  onPress={() => {
                    const product = SEED_PRODUCTS.find((p) => p.id === productId);
                    const customerName = normalizeName(customer) || 'Walk-in';
                    runExtract(() =>
                      extractRecord({
                        source: 'manual',
                        text: `Manual entry: ${qty}x ${product?.name ?? productId} paid ${paid} for ${customerName}`,
                        manual: {
                          productId,
                          quantity: Number(qty) || 1,
                          amountPaid: Number(paid) || 0,
                          customerName,
                          paymentMethod: 'cash',
                        },
                      }),
                    );
                  }}
                />
              </Panel>
            </Enter>
          </>
        ) : null}
      </PageCanvas>
    );
  }

  return (
    <PageCanvas>
      <EnterFade>
        <SurfaceHeader
          brand
          title="Add a record"
          subtitle={
            isApiEnabled()
              ? 'Connected to FreBob API — capture still needs your Approval.'
              : 'Pick a source — FreBob will organise the details for your review.'
          }
        />
      </EnterFade>
      <Enter delay={60}>
        <View style={styles.grid}>
          <RecordSourceCard
            title="Business Conversation"
            description="Paste or upload a customer conversation. FreBob will extract items, payment and order status."
            status="Available"
            icon="chatbubbles-outline"
            onPress={() => setMode('whatsapp')}
          />
          <RecordSourceCard
            title="Manual Record"
            description="Enter a sale or payment yourself when there is no conversation to import."
            status="Available"
            icon="create-outline"
            onPress={() => setMode('manual')}
          />
          <RecordSourceCard
            title="Scanner"
            description="Upload a receipt, invoice or notebook page."
            status="Available"
            icon="scan-outline"
            onPress={() => {
              setPickedUri(null);
              setPickedBase64(null);
              setMode('scanner');
            }}
          />
          <RecordSourceCard
            title="Voice sale"
            description="Speak a sale in English. FreBob turns it into text for review."
            status="Available"
            icon="mic-outline"
            onPress={() => {
              setTranscript('');
              setRecording(false);
              setTranscribing(false);
              setMode('voice');
            }}
          />
          <RecordSourceCard
            title="SMS Record"
            description="Process an SMS-style business message."
            status="Available"
            icon="chatbox-ellipses-outline"
            onPress={() => setMode('sms')}
          />
        </View>
      </Enter>
      <Text style={styles.tip}>
        Tip: avoid pasting passwords, PINs, card details, BVN or NIN. FreBob treats the conversation
        as untrusted text.
      </Text>
    </PageCanvas>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  tip: { ...typography.caption, color: colors.textMuted, maxWidth: 520, marginTop: spacing.sm },
  sampleStack: { gap: spacing.sm },
  flagshipPanel: {
    borderColor: 'rgba(75, 31, 166, 0.35)',
    backgroundColor: colors.secondary,
  },
  area: {
    minHeight: 120,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.2)',
    borderRadius: radii.lg,
    padding: spacing.md,
    textAlignVertical: 'top',
    fontSize: 15,
    color: colors.text,
    backgroundColor: colors.surface,
    shadowColor: colors.primary,
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  rowActions: { flexDirection: 'row', gap: spacing.sm },
  micBtn: {
    alignSelf: 'center',
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondary,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.28)',
    marginBottom: spacing.sm,
  },
  micBtnRecording: {
    backgroundColor: colors.primary,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  voiceStatus: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  preview: {
    width: '100%',
    height: 220,
    borderRadius: radii.md,
    backgroundColor: colors.border,
    marginBottom: spacing.sm,
  },
});
