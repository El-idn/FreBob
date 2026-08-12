import { SMS_SAMPLES, SEED_PRODUCTS } from '@/src/data/seed';
import { findWhatsappSample, WHATSAPP_SAMPLES } from '@/src/data/whatsappSamples';
import { assertBusinessRelevantText } from '@/src/lib/businessRelevance';
import { calcBalance, paymentStatusFromAmounts, uid } from '@/src/lib/money';
import type { CaptureSource, PendingExtraction } from '@/src/types';

function delay(ms = 900): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function mockExtractFromSample(
  sampleId: string,
): Promise<PendingExtraction> {
  await delay();
  const sample = findWhatsappSample(sampleId);
  if (!sample) {
    throw new Error('Unknown sample');
  }
  return {
    id: uid('ext'),
    source: 'whatsapp',
    sourceLabel: sample.title,
    sourceText: sample.messages.join('\n'),
    fields: { ...sample.extraction },
    status: 'unconfirmed',
  };
}

export async function mockExtractFromPaste(text: string): Promise<PendingExtraction> {
  await delay();
  assertBusinessRelevantText(text, { source: 'whatsapp' });
  const lower = text.toLowerCase();
  const matched = WHATSAPP_SAMPLES.find((s) =>
    s.messages.some((m) => lower.includes(m.toLowerCase().slice(0, 40))),
  );

  if (matched) {
    return {
      id: uid('ext'),
      source: 'whatsapp',
      sourceLabel: 'Pasted WhatsApp chat',
      sourceText: text.trim(),
      fields: { ...matched.extraction },
      status: 'unconfirmed',
    };
  }

  const product =
    SEED_PRODUCTS.find((p) => lower.includes(p.name.toLowerCase().split(' ')[0]!)) ??
    SEED_PRODUCTS[0]!;

  const quantityMatch = lower.match(/(\d+)\s*(pcs|pieces|for me|keep)?/);
  const quantity = quantityMatch ? Number(quantityMatch[1]) : 1;
  const paidMatch = text.replace(/,/g, '').match(/₦?\s?(\d{4,7})/);
  const amountPaid = paidMatch ? Number(paidMatch[1]) : 0;
  const total = product.unitPrice * quantity;
  const balance = calcBalance(total, amountPaid);

  return {
    id: uid('ext'),
    source: 'whatsapp',
    sourceLabel: 'Pasted WhatsApp chat',
    sourceText: text.trim(),
    fields: {
      eventType: amountPaid > 0 ? 'Reservation / sale order' : 'Enquiry',
      customerName: 'Unknown customer',
      productName: product.name,
      variant: product.variant,
      quantity,
      unitPrice: product.unitPrice,
      total,
      amountPaid,
      balance,
      paymentStatus: paymentStatusFromAmounts(total, amountPaid),
      orderStatus: amountPaid > 0 ? 'reserved' : 'enquiry',
      paymentMethod: 'transfer',
      uncertainFields: ['customerName', ...(amountPaid ? [] : ['amountPaid'])],
    },
    status: 'unconfirmed',
  };
}

export async function mockExtractFromSms(text: string): Promise<PendingExtraction> {
  await delay(700);
  assertBusinessRelevantText(text, { source: 'sms' });
  const upper = text.toUpperCase();
  const known = SMS_SAMPLES.find((s) => s.text === upper.trim() || s.id === text);

  let product = SEED_PRODUCTS[0]!;
  let quantity = 1;
  let amountPaid = product.unitPrice;
  let method: 'cash' | 'transfer' | 'pos' | 'other' = 'cash';

  if (known?.id === 'sms_charger' || upper.includes('CHARGER')) {
    product = SEED_PRODUCTS.find((p) => p.id === 'prod_charger')!;
    quantity = 3;
    amountPaid = 36000;
    method = 'cash';
  } else if (upper.includes('A15')) {
    product = SEED_PRODUCTS.find((p) => p.id === 'prod_a15')!;
    quantity = 1;
    amountPaid = 185000;
    method = 'transfer';
  }

  const total = product.unitPrice * quantity;
  return {
    id: uid('ext'),
    source: 'sms',
    sourceLabel: 'SMS simulation',
    sourceText: known?.text ?? text.trim(),
    fields: {
      eventType: 'Sale',
      customerName: 'SMS customer',
      productName: product.name,
      variant: product.variant,
      quantity,
      unitPrice: product.unitPrice,
      total,
      amountPaid,
      balance: calcBalance(total, amountPaid),
      paymentStatus: paymentStatusFromAmounts(total, amountPaid),
      orderStatus: 'confirmed',
      paymentMethod: method,
      uncertainFields: ['customerName'],
    },
    status: 'unconfirmed',
  };
}

export async function mockExtractFromScanner(
  imageUri?: string,
): Promise<PendingExtraction> {
  await delay(1100);
  const product = SEED_PRODUCTS.find((p) => p.id === 'prod_charger')!;
  return {
    id: uid('ext'),
    source: 'scanner',
    sourceLabel: 'Receipt scan (mock OCR)',
    sourceText:
      'RECEIPT\nChinedu Gadgets\n25W Fast Charger x2\nTotal ₦24,000\nPAID CASH\n\n(OCR is mocked — real Gemini Vision comes next.)',
    imageUri,
    fields: {
      eventType: 'Sale',
      customerName: 'Receipt customer',
      productName: product.name,
      quantity: 2,
      unitPrice: product.unitPrice,
      total: 24000,
      amountPaid: 24000,
      balance: 0,
      paymentStatus: 'paid',
      orderStatus: 'confirmed',
      paymentMethod: 'cash',
      uncertainFields: ['customerName'],
    },
    status: 'unconfirmed',
  };
}

export async function mockExtractFromVoice(text: string): Promise<PendingExtraction> {
  const pending = await mockExtractFromPaste(text);
  return {
    ...pending,
    source: 'voice',
    sourceLabel: 'Voice sale',
  };
}

export async function mockExtractManual(input: {
  productId: string;
  quantity: number;
  amountPaid: number;
  customerName: string;
  paymentMethod: 'cash' | 'transfer' | 'pos' | 'other';
}): Promise<PendingExtraction> {
  await delay(500);
  const product = SEED_PRODUCTS.find((p) => p.id === input.productId) ?? SEED_PRODUCTS[0]!;
  const total = product.unitPrice * input.quantity;
  const amountPaid = input.amountPaid;
  return {
    id: uid('ext'),
    source: 'manual' satisfies CaptureSource,
    sourceLabel: 'Quick sale',
    sourceText: `Manual entry: ${input.quantity}x ${product.name}`,
    fields: {
      eventType: 'Sale',
      customerName: input.customerName || 'Walk-in customer',
      productName: product.name,
      variant: product.variant,
      quantity: input.quantity,
      unitPrice: product.unitPrice,
      total,
      amountPaid,
      balance: calcBalance(total, amountPaid),
      paymentStatus: paymentStatusFromAmounts(total, amountPaid),
      orderStatus: amountPaid >= total ? 'confirmed' : 'reserved',
      paymentMethod: input.paymentMethod,
      uncertainFields: input.customerName ? [] : ['customerName'],
    },
    status: 'unconfirmed',
  };
}
