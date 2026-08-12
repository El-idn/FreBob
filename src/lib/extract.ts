import {
  apiExtract,
  isApiEnabled,
} from '@/src/lib/api';
import { SERVER_SAMPLE_IDS } from '@/src/data/whatsappSamples';
import {
  mockExtractFromPaste,
  mockExtractFromSample,
  mockExtractFromScanner,
  mockExtractFromSms,
  mockExtractFromVoice,
  mockExtractManual,
} from '@/src/lib/mockExtract';
import type { CaptureSource, PendingExtraction } from '@/src/types';

/** Prefer FreBob API when EXPO_PUBLIC_API_URL is set; otherwise local mock. */
export async function extractRecord(input: {
  source: CaptureSource;
  text?: string;
  sampleId?: string;
  imageUri?: string;
  imageBase64?: string;
  mimeType?: string;
  manual?: {
    productId: string;
    quantity: number;
    amountPaid: number;
    customerName: string;
    paymentMethod: 'cash' | 'transfer' | 'pos' | 'other';
  };
}): Promise<PendingExtraction> {
  if (isApiEnabled()) {
    const useServerSample =
      input.source === 'whatsapp' &&
      !!input.sampleId &&
      SERVER_SAMPLE_IDS.has(input.sampleId);
    const pending = await apiExtract({
      source: input.source,
      text: input.text,
      // Only known server fixtures; new category samples send chat text for Gemini.
      sampleId: useServerSample ? input.sampleId : undefined,
      imageBase64: input.imageBase64,
      mimeType: input.mimeType,
    });
    if (input.imageUri) {
      return { ...pending, imageUri: input.imageUri };
    }
    return pending;
  }

  switch (input.source) {
    case 'whatsapp':
      if (input.sampleId) return mockExtractFromSample(input.sampleId);
      return mockExtractFromPaste(input.text ?? '');
    case 'sms':
      return mockExtractFromSms(input.text ?? '');
    case 'scanner':
      return mockExtractFromScanner(input.imageUri);
    case 'voice':
      return mockExtractFromVoice(input.text ?? '');
    case 'manual':
      if (!input.manual) throw new Error('Manual fields required');
      return mockExtractManual(input.manual);
    default:
      throw new Error('Unknown capture source');
  }
}
