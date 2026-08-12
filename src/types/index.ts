export type LanguageCode = 'en' | 'pcm' | 'yo' | 'ha' | 'ig';

export type PaymentStatus = 'unpaid' | 'partially_paid' | 'paid';
export type OrderStatus = 'enquiry' | 'reserved' | 'confirmed' | 'cancelled' | 'fulfilled';
export type ExtractionStatus = 'unconfirmed' | 'confirmed' | 'rejected';
export type CaptureSource = 'whatsapp' | 'sms' | 'scanner' | 'manual' | 'voice';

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

export type ExtractedFields = {
  eventType: string;
  customerName: string;
  productName: string;
  variant?: string;
  quantity: number;
  unitPrice: number;
  total: number;
  amountPaid: number;
  balance: number;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  paymentMethod: 'cash' | 'transfer' | 'pos' | 'other';
  uncertainFields: string[];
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
