import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  DashEmptyState,
  Enter,
  EnterFade,
  KpiPill,
  KpiPillRow,
  ListRow,
  PageCanvas,
  Panel,
  QuickActionCard,
  SectionLabel,
  StatusBadge,
  SurfaceHeader,
} from '@/src/components/dash';
import { Button } from '@/src/components/ui/Button';
import { extractRecord } from '@/src/lib/extract';
import { showAlert } from '@/src/lib/alert';
import { useAppStore } from '@/src/store/appStore';
import type { ScanRecord } from '@/src/types';
import { colors, radii, spacing, typography } from '@/src/theme';

export default function ScannerScreen() {
  const scans = useAppStore((s) => s.scans);
  const pending = useAppStore((s) => s.pendingExtraction);
  const addScan = useAppStore((s) => s.addScan);
  const setPending = useAppStore((s) => s.setPendingExtraction);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const ready = scans.filter((s) => s.status === 'ready').length;
  const converted = scans.filter((s) => s.status === 'converted').length;

  async function startExtract(title: string, imageUri?: string) {
    try {
      setLoading(true);
      const id = addScan({ title, status: 'ready', imageUri });
      const extraction = await extractRecord({
        source: 'scanner',
        imageUri,
        text: title,
      });
      setPending({ ...extraction, scanId: id, imageUri: imageUri ?? extraction.imageUri });
      router.push('/review');
    } catch (err) {
      showAlert(
        'Scan failed',
        err instanceof Error ? err.message : 'Could not extract fields from this image.',
      );
    } finally {
      setLoading(false);
    }
  }

  function openScan(scan: ScanRecord) {
    if (scan.status === 'ready' && pending?.scanId === scan.id) {
      setHistoryOpen(false);
      router.push('/review');
      return;
    }
    showAlert(
      scan.title,
      `Status: ${scan.status}\nCaptured ${new Date(scan.createdAt).toLocaleString()}\n\n${
        scan.status === 'ready'
          ? 'Use Demo extract or Capture to create a new review for this receipt.'
          : scan.status === 'converted'
            ? 'This scan was approved into a business record.'
            : 'This scan was rejected or failed extraction.'
      }`,
    );
  }

  function statusTone(status: ScanRecord['status']) {
    if (status === 'converted') return 'success' as const;
    if (status === 'failed') return 'danger' as const;
    return 'info' as const;
  }

  return (
    <PageCanvas>
      <EnterFade>
        <SurfaceHeader
          brand
          title="Receipt scanner"
          subtitle="Capture a receipt, invoice or notebook page for review."
          right={
            <Button
              title="History"
              variant="outline"
              size="md"
              onPress={() => setHistoryOpen(true)}
            />
          }
        />
      </EnterFade>

      <Enter delay={40}>
        <SectionLabel>Quick scan</SectionLabel>
        <View style={styles.actions}>
          <QuickActionCard
            icon="camera-outline"
            label="Take photo"
            hint="Use the camera"
            primary
            onPress={() => router.push('/(app)/add-record')}
          />
          <QuickActionCard
            icon="image-outline"
            label="Choose gallery"
            hint="Upload an existing image"
            onPress={() => router.push('/(app)/add-record')}
          />
          <QuickActionCard
            icon="document-text-outline"
            label="Demo extract"
            hint={loading ? 'Working…' : 'Skip photo — use mock OCR'}
            onPress={() => {
              if (!loading) void startExtract('Demo receipt scan');
            }}
          />
        </View>
      </Enter>

      <Enter delay={80}>
        <KpiPillRow>
          <KpiPill label="Scans" value={String(scans.length)} />
          <KpiPill label="Ready" value={String(ready)} />
          <KpiPill label="Converted" value={String(converted)} accent />
        </KpiPillRow>
      </Enter>

      <Enter delay={120}>
        <SectionLabel>Recent scans</SectionLabel>
        {scans.length === 0 ? (
          <DashEmptyState
            title="No scans yet"
            description="Capture a receipt to start."
            icon="scan-outline"
          />
        ) : (
          <Panel padded={false}>
            {scans.map((s, i) => (
              <ListRow
                key={s.id}
                title={s.title}
                subtitle={new Date(s.createdAt).toLocaleString()}
                onPress={() => openScan(s)}
                right={<StatusBadge tone={statusTone(s.status)}>{s.status}</StatusBadge>}
                last={i === scans.length - 1}
              />
            ))}
          </Panel>
        )}
      </Enter>

      <Enter delay={160}>
        <Text style={styles.tip}>
          Scans stay untrusted until you approve the extraction. Never photograph PINs, BVN or NIN.
        </Text>
      </Enter>

      <Modal
        visible={historyOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setHistoryOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHead}>
              <Text style={typography.subtitle}>Scan history</Text>
              <Pressable onPress={() => setHistoryOpen(false)}>
                <Ionicons name="close" size={22} color={colors.textMuted} />
              </Pressable>
            </View>
            {scans.map((s) => (
              <Pressable
                key={s.id}
                style={styles.historyRow}
                onPress={() => {
                  setHistoryOpen(false);
                  openScan(s);
                }}>
                <View style={{ flex: 1 }}>
                  <Text style={typography.label}>{s.title}</Text>
                  <Text style={typography.caption}>
                    {new Date(s.createdAt).toLocaleString()}
                  </Text>
                </View>
                <StatusBadge tone={statusTone(s.status)}>{s.status}</StatusBadge>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>
    </PageCanvas>
  );
}

const styles = StyleSheet.create({
  actions: { gap: spacing.sm },
  tip: { ...typography.caption, color: colors.textMuted, maxWidth: 520 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.xxl,
    borderTopRightRadius: radii.xxl,
    borderWidth: 1.5,
    borderColor: 'rgba(75, 31, 166, 0.2)',
    padding: spacing.lg,
    maxHeight: '70%',
    gap: spacing.sm,
    shadowColor: colors.primary,
    shadowOpacity: 0.18,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: -4 },
    elevation: 8,
  },
  modalHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(75, 31, 166, 0.12)',
  },
});
