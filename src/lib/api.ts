import { getAccessToken } from '@/src/lib/auth';
import type {
  Business,
  CaptureSource,
  Customer,
  ExtractedFields,
  InventoryEvent,
  LanguageCode,
  MemoryNote,
  Order,
  Payment,
  PendingExtraction,
  Product,
  User,
  ApprovedConversation,
} from '@/src/types';

/** Must match server demo seed / docs/API_CONTRACT.md */
export const DEMO_BUSINESS_ID = '00000000-0000-4000-8000-000000000001';

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type ApiSession = {
  demoMode: boolean;
  businessId: string | null;
};

/** Bound from the store after create — avoids appStore ↔ api require cycle. */
let readApiSession: () => ApiSession = () => ({
  demoMode: false,
  businessId: null,
});

export function bindApiSession(getter: () => ApiSession): void {
  readApiSession = getter;
}

export function getApiBaseUrl(): string | null {
  const raw = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (!raw) return null;
  return raw.replace(/\/$/, '');
}

export function isApiEnabled(): boolean {
  return Boolean(getApiBaseUrl());
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function resolveBusinessId(): string {
  const { demoMode, businessId } = readApiSession();
  if (demoMode) return DEMO_BUSINESS_ID;
  if (businessId && UUID_RE.test(businessId)) return businessId;
  throw new ApiError(
    'No business UUID — finish onboarding or use Explore Demo',
    0,
  );
}

async function authHeaders(): Promise<Record<string, string>> {
  const { demoMode } = readApiSession();
  if (demoMode) return { 'X-Demo-Mode': '1' };

  const token = await getAccessToken();
  if (token) return { Authorization: `Bearer ${token}` };

  throw new ApiError(
    'Not signed in — sign in with Supabase or use Explore Demo',
    0,
  );
}

/** Free Render cold start can take ~1 minute; allow headroom + one retry. */
const API_TIMEOUT_MS = 90_000;
const API_RETRY_DELAY_MS = 2_000;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableApiFailure(err: unknown): boolean {
  if (err instanceof ApiError) {
    return err.status === 502 || err.status === 503 || err.status === 504;
  }
  if (err instanceof Error && err.name === 'AbortError') return true;
  if (err instanceof TypeError) return true; // network / failed to fetch
  return false;
}

async function apiFetchOnce<T>(
  base: string,
  path: string,
  auth: Record<string, string>,
  init?: RequestInit,
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  try {
    const res = await fetch(`${base}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...auth,
        ...(init?.headers ?? {}),
      },
    });

    const text = await res.text();
    let body: unknown = null;
    try {
      body = text ? JSON.parse(text) : null;
    } catch {
      body = { error: text };
    }

    if (!res.ok) {
      const err =
        body && typeof body === 'object' && 'error' in body
          ? String((body as { error: unknown }).error)
          : `HTTP ${res.status}`;
      throw new ApiError(err, res.status);
    }

    return body as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof Error && err.name === 'AbortError') {
      throw new ApiError(
        'API timed out — the server may be waking from free-tier sleep. Try again.',
        0,
      );
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const base = getApiBaseUrl();
  if (!base) throw new ApiError('API URL not configured', 0);

  const auth = await authHeaders();
  try {
    return await apiFetchOnce<T>(base, path, auth, init);
  } catch (err) {
    if (!isRetryableApiFailure(err)) throw err;
    await sleep(API_RETRY_DELAY_MS);
    return apiFetchOnce<T>(base, path, auth, init);
  }
}

export type ApiHealth = {
  ok: boolean;
  store?: string;
  supabaseConfigured?: boolean;
  geminiConfigured?: boolean;
  yarnGptConfigured?: boolean;
  yarnGptVoiceLanguages?: string[];
  yarnGptTextOnlyLanguages?: string[];
  time?: string;
};

export async function apiHealth(): Promise<ApiHealth> {
  return apiFetch('/health');
}

type ApiUser = {
  id: string;
  authUserId: string;
  name: string;
  email: string;
  preferredLanguage: string;
};

type ApiBusiness = {
  id: string;
  name: string;
  category: string;
  location: string;
  currency: string;
  preferredLanguage: string;
  phone?: string;
};

function mapUser(u: ApiUser): User {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    language: (u.preferredLanguage as LanguageCode) || 'en',
  };
}

function mapBusiness(b: ApiBusiness): Business {
  return {
    id: b.id,
    name: b.name,
    category: b.category || '',
    location: b.location || '',
    currency: b.currency || 'NGN',
    preferredLanguage: (b.preferredLanguage as LanguageCode) || 'en',
    phone: b.phone,
  };
}

export async function apiBootstrapProfile(input?: {
  name?: string;
  preferredLanguage?: LanguageCode;
}): Promise<{ user: User; businesses: Business[] }> {
  const data = await apiFetch<{ user: ApiUser; businesses: ApiBusiness[] }>(
    '/auth/bootstrap',
    {
      method: 'POST',
      body: JSON.stringify({
        name: input?.name,
        preferredLanguage: input?.preferredLanguage,
      }),
    },
  );
  return {
    user: mapUser(data.user),
    businesses: (data.businesses ?? []).map(mapBusiness),
  };
}

export async function apiAuthMe(): Promise<{ user: User; businesses: Business[] }> {
  const data = await apiFetch<{ user: ApiUser; businesses: ApiBusiness[] }>('/auth/me');
  return {
    user: mapUser(data.user),
    businesses: (data.businesses ?? []).map(mapBusiness),
  };
}

export async function apiCreateBusiness(input: {
  name: string;
  category?: string;
  location?: string;
  phone?: string;
  currency?: string;
  preferredLanguage?: LanguageCode;
  whatsappAccessEnabled?: boolean;
  starterProducts?: Array<{ name: string; unitPrice: number; available: number }>;
  inventoryNotes?: string;
}): Promise<{ user: User; business: Business }> {
  const data = await apiFetch<{ user: ApiUser; business: ApiBusiness }>(
    '/auth/businesses',
    {
      method: 'POST',
      body: JSON.stringify(input),
    },
  );
  return {
    user: mapUser(data.user),
    business: mapBusiness(data.business),
  };
}

export async function apiUpdateBusiness(input: {
  name?: string;
  category?: string;
  location?: string;
  phone?: string;
  currency?: string;
  preferredLanguage?: LanguageCode;
}): Promise<Business> {
  const businessId = resolveBusinessId();
  const data = await apiFetch<{ business: ApiBusiness }>(
    `/businesses/${businessId}`,
    {
      method: 'PATCH',
      body: JSON.stringify(input),
    },
  );
  return mapBusiness(data.business);
}

export async function apiExtract(input: {
  source: CaptureSource;
  text?: string;
  sampleId?: string;
  imageBase64?: string;
  mimeType?: string;
}): Promise<PendingExtraction> {
  const businessId = resolveBusinessId();
  const data = await apiFetch<{
    extractionId: string;
    status: string;
    source: CaptureSource;
    sourceText: string;
    fields: ExtractedFields;
  }>('/extract', {
    method: 'POST',
    body: JSON.stringify({
      businessId,
      source: input.source,
      text: input.text,
      sampleId: input.sampleId,
      imageBase64: input.imageBase64,
      mimeType: input.mimeType,
    }),
  });

  return {
    id: data.extractionId,
    source: data.source,
    sourceLabel: `API · ${data.source}`,
    sourceText: data.sourceText,
    fields: data.fields,
    status: 'unconfirmed',
  };
}

type ApiOrder = Order & { businessId?: string; items: Order['items'] };

function mapApiOrder(o: ApiOrder): Order {
  return {
    id: o.id,
    customerId: o.customerId,
    customerName: o.customerName,
    items: (o.items ?? []).map((i) => ({
      productId: i.productId ?? 'unknown',
      productName: i.productName,
      variant: i.variant,
      quantity: Number(i.quantity),
      unitPrice: Number(i.unitPrice),
      lineTotal: Number(i.lineTotal),
    })),
    total: Number(o.total),
    amountPaid: Number(o.amountPaid),
    balance: Number(o.balance),
    paymentStatus: o.paymentStatus,
    orderStatus: o.orderStatus,
    source: o.source,
    createdAt: o.createdAt,
    notes: o.notes,
  };
}

export async function apiApprove(input: {
  extractionId: string;
  fields: ExtractedFields;
  sourceText?: string;
  sourceLabel?: string;
}): Promise<{ orderId: string; order: Order }> {
  const businessId = resolveBusinessId();
  const data = await apiFetch<{ ok: boolean; orderId: string; order: ApiOrder }>(
    `/extractions/${input.extractionId}/approve`,
    {
      method: 'POST',
      body: JSON.stringify({
        businessId,
        fields: input.fields,
        sourceText: input.sourceText,
        sourceLabel: input.sourceLabel,
      }),
    },
  );
  return { orderId: data.orderId, order: mapApiOrder(data.order) };
}

export async function apiReject(extractionId: string): Promise<void> {
  await apiFetch(`/extractions/${extractionId}/reject`, {
    method: 'POST',
    body: JSON.stringify({ businessId: resolveBusinessId() }),
  });
}

type ApiProduct = Product & { businessId?: string };
type ApiCustomer = Customer & { businessId?: string };
type ApiMemory = {
  id: string;
  kind: string;
  content: string;
  trustLevel: string;
  title?: string;
  orderId?: string;
  createdAt: string;
};

export async function apiFetchBusinessBundle(opts?: { since?: string }): Promise<{
  products: Product[];
  customers: Customer[];
  orders: Order[];
  memories: MemoryNote[];
  conversations: ApprovedConversation[];
  payments: Payment[];
  inventoryEvents: InventoryEvent[];
  syncedAt: string;
  delta: boolean;
}> {
  const bid = resolveBusinessId();
  const qs = opts?.since ? `?since=${encodeURIComponent(opts.since)}` : '';
  const data = await apiFetch<{
    products: ApiProduct[];
    customers: ApiCustomer[];
    orders: ApiOrder[];
    memories: ApiMemory[];
    conversations: Array<{
      id: string;
      sourceLabel: string;
      sourceText: string;
      createdAt: string;
    }>;
    payments: Array<{
      id: string;
      orderId: string;
      amount: number;
      method: Payment['method'];
      createdAt: string;
    }>;
    inventoryEvents: Array<{
      id: string;
      productId?: string;
      productName: string;
      eventType: InventoryEvent['type'];
      quantity: number;
      orderId?: string;
      createdAt: string;
    }>;
    syncedAt?: string;
    delta?: boolean;
  }>(`/businesses/${bid}/bundle${qs}`);

  return {
    products: (data.products ?? []).map((p) => ({
      id: p.id,
      name: p.name,
      variant: p.variant,
      unitPrice: Number(p.unitPrice),
      available: Number(p.available),
      reserved: Number(p.reserved),
      lowStockThreshold: Number(p.lowStockThreshold),
    })),
    customers: (data.customers ?? []).map((c) => ({
      id: c.id,
      name: c.name,
      phone: c.phone,
      balanceOwed: Number(c.balanceOwed),
      createdAt: c.createdAt,
    })),
    orders: (data.orders ?? []).map(mapApiOrder),
    memories: (data.memories ?? []).map((m) => ({
      id: m.id,
      title: m.title ?? m.kind,
      body: m.content,
      trust: m.trustLevel === 'confirmed' ? 'confirmed' : 'suggested',
      source: m.kind,
      createdAt: m.createdAt,
      orderId: m.orderId,
    })),
    conversations: (data.conversations ?? []).map((c) => ({
      id: c.id,
      sourceLabel: c.sourceLabel,
      sourceText: c.sourceText,
      createdAt: c.createdAt,
    })),
    payments: (data.payments ?? []).map((p) => ({
      id: p.id,
      orderId: p.orderId,
      amount: Number(p.amount),
      method: p.method,
      createdAt: p.createdAt,
    })),
    inventoryEvents: (data.inventoryEvents ?? []).map((e) => ({
      id: e.id,
      productId: e.productId ?? 'unknown',
      productName: e.productName,
      type: e.eventType,
      quantity: Number(e.quantity),
      orderId: e.orderId,
      createdAt: e.createdAt,
    })),
    syncedAt: data.syncedAt ?? new Date().toISOString(),
    delta: Boolean(data.delta),
  };
}

export async function apiChat(question: string, language?: string) {
  return apiFetch<{ text: string; evidence: string; intent: string }>(
    `/businesses/${resolveBusinessId()}/chat`,
    {
      method: 'POST',
      body: JSON.stringify({ question, language }),
    },
  );
}

export async function apiRecordPayment(
  orderId: string,
  amount: number,
  method: 'cash' | 'transfer' | 'pos' | 'other' = 'cash',
  paymentId?: string,
) {
  const bid = resolveBusinessId();
  return apiFetch<{ ok: boolean }>(`/businesses/${bid}/orders/${orderId}/payments`, {
    method: 'POST',
    body: JSON.stringify({ amount, method, paymentId }),
  });
}

function pageQuery(opts?: { before?: string; beforeId?: string; limit?: number }) {
  const params = new URLSearchParams();
  if (opts?.before) params.set('before', opts.before);
  if (opts?.beforeId) params.set('beforeId', opts.beforeId);
  if (opts?.limit) params.set('limit', String(opts.limit));
  return params.toString() ? `?${params}` : '';
}

export async function apiFetchOrdersPage(opts?: {
  before?: string;
  beforeId?: string;
  limit?: number;
}): Promise<{
  orders: Order[];
  nextCursor: { before: string; beforeId: string } | null;
}> {
  const bid = resolveBusinessId();
  const data = await apiFetch<{
    orders: ApiOrder[];
    nextCursor?: { before: string; beforeId: string } | null;
  }>(`/businesses/${bid}/orders${pageQuery(opts)}`);
  return {
    orders: (data.orders ?? []).map(mapApiOrder),
    nextCursor: data.nextCursor ?? null,
  };
}

export async function apiFetchCustomersPage(opts?: {
  before?: string;
  beforeId?: string;
  limit?: number;
}): Promise<{
  customers: Customer[];
  nextCursor: { before: string; beforeId: string } | null;
}> {
  const bid = resolveBusinessId();
  const data = await apiFetch<{
    customers: ApiCustomer[];
    nextCursor?: { before: string; beforeId: string } | null;
  }>(`/businesses/${bid}/customers${pageQuery(opts)}`);
  return {
    customers: (data.customers ?? []).map((c) => ({
      id: c.id,
      name: c.name,
      phone: c.phone,
      balanceOwed: Number(c.balanceOwed),
      createdAt: c.createdAt,
    })),
    nextCursor: data.nextCursor ?? null,
  };
}

export async function apiFetchPaymentsPage(opts?: {
  before?: string;
  beforeId?: string;
  limit?: number;
}): Promise<{
  payments: Payment[];
  nextCursor: { before: string; beforeId: string } | null;
}> {
  const bid = resolveBusinessId();
  const data = await apiFetch<{
    payments: Array<{
      id: string;
      orderId: string;
      amount: number;
      method: Payment['method'];
      createdAt: string;
    }>;
    nextCursor?: { before: string; beforeId: string } | null;
  }>(`/businesses/${bid}/payments${pageQuery(opts)}`);
  return {
    payments: (data.payments ?? []).map((p) => ({
      id: p.id,
      orderId: p.orderId,
      amount: Number(p.amount),
      method: p.method,
      createdAt: p.createdAt,
    })),
    nextCursor: data.nextCursor ?? null,
  };
}

export async function apiCancelOrder(orderId: string) {
  const bid = resolveBusinessId();
  return apiFetch<{ ok: boolean }>(`/businesses/${bid}/orders/${orderId}/cancel`, {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

export async function apiAddProduct(input: {
  name: string;
  variant?: string;
  unitPrice: number;
  available: number;
  lowStockThreshold?: number;
}) {
  const bid = resolveBusinessId();
  return apiFetch<{
    product: {
      id: string;
      name: string;
      variant?: string;
      unitPrice: number;
      available: number;
      reserved: number;
      lowStockThreshold: number;
    };
  }>(`/businesses/${bid}/products`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export async function apiUpdateProductStock(productId: string, available: number) {
  const bid = resolveBusinessId();
  return apiFetch<{
    product: {
      id: string;
      name: string;
      variant?: string;
      unitPrice: number;
      available: number;
      reserved: number;
      lowStockThreshold: number;
    };
  }>(`/businesses/${bid}/products/${productId}`, {
    method: 'PATCH',
    body: JSON.stringify({ available }),
  });
}

export async function apiTts(input: {
  text: string;
  language?: string;
  voice?: string;
}): Promise<
  | { supported: true; mimeType: string; audioBase64: string; voice: string }
  | { supported: false; reason: string; audioBase64: null }
> {
  return apiFetch('/tts', {
    method: 'POST',
    body: JSON.stringify({
      businessId: resolveBusinessId(),
      text: input.text,
      language: input.language ?? 'en',
      voice: input.voice,
    }),
  });
}

export async function apiStt(input: {
  audioBase64: string;
  mimeType?: string;
  languageHint?: string;
}): Promise<{
  originalText: string;
  englishText: string;
  language: LanguageCode;
}> {
  return apiFetch('/stt', {
    method: 'POST',
    body: JSON.stringify({
      businessId: resolveBusinessId(),
      audioBase64: input.audioBase64,
      mimeType: input.mimeType,
      language: input.languageHint,
    }),
  });
}
