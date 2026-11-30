import type { z } from 'zod';
import type {
  captureSourceSchema,
  extractedFieldsSchema,
  languageSchema,
  orderStatusSchema,
  paymentMethodSchema,
  paymentStatusSchema,
} from '@/src/contract/wire';

export type LanguageCode = z.infer<typeof languageSchema>;
export type PaymentStatus = z.infer<typeof paymentStatusSchema>;
export type OrderStatus = z.infer<typeof orderStatusSchema>;
export type PaymentMethod = z.infer<typeof paymentMethodSchema>;
export type CaptureSource = z.infer<typeof captureSourceSchema>;
export type ExtractedFields = z.infer<typeof extractedFieldsSchema>;
export type ExtractionStatus = 'unconfirmed' | 'confirmed' | 'rejected';

export type User = {
  id: string;
  name: string;
  email: string;
  language: LanguageCode;
};

export type Business = {
  id: string;
  name: string;
  category: string;
  location: string;
  currency: string;
  preferredLanguage: LanguageCode;
  phone?: string;
  whatsappAccessEnabled?: boolean;
};

export type MemoryTrust = 'confirmed' | 'suggested';

export type MemoryNote = {
  id: string;
  title: string;
  body: string;
  trust: MemoryTrust;
  source: string;
  createdAt: string;
  orderId?: string;
};

export type NotificationKind = 'inventory' | 'payment' | 'order' | 'system';

export type AppNotification = {
  id: string;
  title: string;
  body: string;
  kind: NotificationKind;
  read: boolean;
  href?: string;
  createdAt: string;
};

export type Customer = {
  id: string;
  name: string;
  phone?: string;
  balanceOwed: number;
  createdAt?: string;
};

export type Product = {
  id: string;
  name: string;
  variant?: string;
  unitPrice: number;
  available: number;
  reserved: number;
  lowStockThreshold: number;
};

export type OrderItem = {
  productId: string;
  productName: string;
  variant?: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export type Order = {
  id: string;
  customerId: string;
  customerName: string;
  items: OrderItem[];
  total: number;
  amountPaid: number;
  balance: number;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  source: CaptureSource;
  createdAt: string;
  notes?: string;
};

export type Payment = {
  id: string;
  orderId: string;
  amount: number;
  method: 'cash' | 'transfer' | 'pos' | 'other';
  createdAt: string;
};

export type InventoryEvent = {
  id: string;
  productId: string;
  productName: string;
  type: 'reserve' | 'release' | 'sale' | 'restock';
  quantity: number;
  orderId?: string;
  createdAt: string;
};

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  /** Primary bubble text — English for voice notes, typed text otherwise. */
  text: string;
  language: LanguageCode;
  /** Original spoken text when source is voice and not English. */
  originalText?: string;
  source?: 'text' | 'voice';
  evidence?: string;
  createdAt: string;
};

export type ChatThread = {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
};

export type TourStep = {
  id: string;
  title: string;
  body: string;
};

export type PendingExtraction = {
  id: string;
  source: CaptureSource;
  sourceLabel: string;
  sourceText: string;
  imageUri?: string;
  scanId?: string;
  fields: ExtractedFields;
  status: ExtractionStatus;
};

/** Approved business chat / SMS / receipt transcript for Bob’s context. */
export type ApprovedConversation = {
  id: string;
  sourceLabel: string;
  sourceText: string;
  createdAt: string;
  orderId?: string;
};

export type ScanRecord = {
  id: string;
  title: string;
  status: 'ready' | 'converted' | 'failed';
  createdAt: string;
  imageUri?: string;
};

export type SampleConversation = {
  id: string;
  title: string;
  language: LanguageCode;
  preview: string;
  messages: string[];
  extraction: ExtractedFields;
  /** Onboarding business categories this chat belongs to */
  categories?: string[];
};
