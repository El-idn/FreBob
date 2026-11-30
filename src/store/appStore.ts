import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { getDemoMemoriesForCategory } from '@/src/data/demoUi';
import { DEMO_BUSINESS, DEMO_USER, getSeedForCategory } from '@/src/data/seed';
import { TOUR_STEP_COUNT } from '@/src/data/tour';
import { apiAddProduct, apiApprove, apiCancelOrder, apiCreateBusiness, apiFetchBusinessBundle, apiFetchCustomersPage, apiFetchOrdersPage, apiFetchPaymentsPage, apiRecordPayment, apiReject, apiUpdateBusiness, apiUpdateProductStock, bindApiSession, isApiEnabled } from '@/src/lib/api';
import { getAccessToken, signOutRemote } from '@/src/lib/auth';
import { isToday, newUuid, uid } from '@/src/lib/money';
import { findLocalProductMatch } from '@/src/lib/productMatch';
import type {
  AppNotification,
  ApprovedConversation,
  Business,
  Customer,
  InventoryEvent,
  LanguageCode,
  MemoryNote,
  Order,
  Payment,
  PendingExtraction,
  Product,
  ScanRecord,
  User,
} from '@/src/types';
import {
  authInitialState,
  authPartialize,
  type PendingOnboardingDraft,
} from './authSlice';
import { bindChatSession, useChatStore } from './chatStore';
import {
  cursorFromOldest,
  mergeDatedKeepingHistory,
  opsPartialize,
  upsertById,
} from './opsSlice';
import { persistStorage } from './persistStorage';
import {
  buildDerivedNotifications,
  emptyOperationalState,
  seedOperationalState,
} from './storeHelpers';

export type { PendingOnboardingDraft };

type OnboardingExtras = {
  starterProducts?: string;
  inventoryNotes?: string;
  whatsappAccessEnabled?: boolean;
};

type SessionState = {
  hydrated: boolean;
  isAuthenticated: boolean;
  hasOnboarded: boolean;
  demoMode: boolean;
  tourStep: number | null;
  user: User | null;
  business: Business | null;
  products: Product[];
  customers: Customer[];
  orders: Order[];
  payments: Payment[];
  inventoryEvents: InventoryEvent[];
  pendingExtraction: PendingExtraction | null;
  scans: ScanRecord[];
  memories: MemoryNote[];
  conversations: ApprovedConversation[];
  notifications: AppNotification[];
  dismissedNotificationIds: string[];
  language: LanguageCode;
  pendingOnboardingDraft: PendingOnboardingDraft | null;

  setHydrated: (value: boolean) => void;
  setPendingOnboardingDraft: (draft: PendingOnboardingDraft | null) => void;
  clearPendingOnboardingDraft: () => void;
  applyAuthSession: (input: {
    accessToken: string;
    authUserId: string;
    email: string;
    name: string;
  }) => void;
  applyAuthProfile: (input: {
    user: User;
    business?: Business | null;
    hasOnboarded?: boolean;
  }) => void;
  clearAuthLocal: () => void;
  signIn: (email: string, name?: string, opts?: { demo?: boolean }) => void;
  signOut: () => void;
  enterDemo: () => void;
  exitDemo: () => void;
  startTour: () => void;
  nextTourStep: () => void;
  dismissTour: () => void;
  completeOnboarding: (
    business: Partial<Business>,
    language: LanguageCode,
    extras?: OnboardingExtras,
  ) => Promise<void>;
  updateBusiness: (
    patch: Partial<Business>,
    language?: LanguageCode,
  ) => Promise<void>;
  setLanguage: (language: LanguageCode) => void;
  setPendingExtraction: (extraction: PendingExtraction | null) => void;
  updatePendingFields: (fields: Partial<PendingExtraction['fields']>) => void;
  approvePending: () => { ok: true; orderId: string } | { ok: false; reason: string };
  commitPending: () => Promise<{ ok: true; orderId: string } | { ok: false; reason: string }>;
  rejectPending: () => void;
  rejectPendingAsync: () => Promise<void>;
  lastSyncAt: string | null;
  ordersNextCursor: { before: string; beforeId: string } | null;
  customersNextCursor: { before: string; beforeId: string } | null;
  paymentsNextCursor: { before: string; beforeId: string } | null;
  syncFromApi: (opts?: { mode?: 'full' | 'delta' }) => Promise<void>;
  loadOlderOrders: () => Promise<{ ok: true; added: number } | { ok: false; reason: string }>;
  loadOlderCustomers: () => Promise<{ ok: true; added: number } | { ok: false; reason: string }>;
  loadOlderPayments: () => Promise<{ ok: true; added: number } | { ok: false; reason: string }>;
  recordPayment: (
    orderId: string,
    amount: number,
    method?: Payment['method'],
    paymentId?: string,
  ) => Promise<{ ok: true } | { ok: false; reason: string }>;
  cancelOrder: (
    orderId: string,
  ) => Promise<{ ok: true } | { ok: false; reason: string }>;
  addScan: (scan: Omit<ScanRecord, 'id' | 'createdAt'>) => string;
  markScanConverted: (scanId: string) => void;
  markScanFailed: (scanId: string) => void;
  addProduct: (input: {
    name: string;
    variant?: string;
    unitPrice: number;
    available: number;
    lowStockThreshold?: number;
  }) => Promise<{ ok: true; id: string } | { ok: false; reason: string }>;
  updateProductStock: (
    productId: string,
    available: number,
  ) => Promise<{ ok: true } | { ok: false; reason: string }>;
  addMemory: (note: Omit<MemoryNote, 'id' | 'createdAt'>) => string;
  confirmMemory: (id: string) => void;
  dismissMemory: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  dismissNotification: (id: string) => void;
  refreshNotifications: () => void;
  resetDemo: () => void;

  metrics: () => {
    salesToday: number;
    moneyInToday: number;
    balancesOwed: number;
    ordersToday: number;
    bestSeller: string;
    lowStock: Product[];
  };
};

function parseStarterProducts(text: string): Array<{ name: string; unitPrice: number; available: number }> {
  return text
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2)
    .map((name) => ({ name, unitPrice: 10_000, available: 10 }));
}

function captureSourceLabel(source: Order['source']): string {
  switch (source) {
    case 'voice':
      return 'Voice sale';
    case 'whatsapp':
      return 'WhatsApp';
    case 'sms':
      return 'SMS';
    case 'scanner':
      return 'Scanner';
    case 'manual':
      return 'Quick sale';
    default:
      return source;
  }
}


function syncNotifications(
  set: (partial: Partial<SessionState> | ((s: SessionState) => Partial<SessionState>)) => void,
  get: () => SessionState,
) {
  const state = get();
  set({
    notifications: buildDerivedNotifications({
      products: state.products ?? [],
      customers: state.customers ?? [],
      orders: state.orders ?? [],
      inventoryEvents: state.inventoryEvents ?? [],
      dismissed: state.dismissedNotificationIds ?? [],
      previous: state.notifications ?? [],
    }),
  });
}

export const useAppStore = create<SessionState>()(
  persist(
    (set, get) => ({
      ...authInitialState,
      lastSyncAt: null,
      ordersNextCursor: null,
      customersNextCursor: null,
      paymentsNextCursor: null,
      ...emptyOperationalState(),
            // chat reset via useChatStore below

      setHydrated: (value) => set({ hydrated: value }),
      setPendingOnboardingDraft: (draft) => set({ pendingOnboardingDraft: draft }),
      clearPendingOnboardingDraft: () => set({ pendingOnboardingDraft: null }),

      applyAuthSession: ({ authUserId, email, name }) =>
        set({
          isAuthenticated: true,
          demoMode: false,
          user: {
            id: authUserId,
            email,
            name,
            language: get().language || 'en',
          },
        }),

      applyAuthProfile: ({ user, business, hasOnboarded }) => {
        const onboarded =
          hasOnboarded ?? Boolean(business?.id);
        if (onboarded && business) {
          set({
            isAuthenticated: true,
            demoMode: false,
            hasOnboarded: true,
            user,
            business,
            ...emptyOperationalState(),
            ordersNextCursor: null,
            customersNextCursor: null,
            paymentsNextCursor: null,
            lastSyncAt: null,
          });
          useChatStore.getState().resetChat('empty');
          return;
        }
        set({
          isAuthenticated: true,
          demoMode: false,
          hasOnboarded: false,
          user,
          business: null,
          ...emptyOperationalState(),
          ordersNextCursor: null,
          customersNextCursor: null,
          paymentsNextCursor: null,
          lastSyncAt: null,
        });
        useChatStore.getState().resetChat('empty');
      },

      clearAuthLocal: () => {
        useChatStore.getState().resetChat('empty');
        set({
          isAuthenticated: false,
          hasOnboarded: false,
          demoMode: false,
          tourStep: null,
          user: null,
          business: null,
          pendingExtraction: null,
          pendingOnboardingDraft: null,
        });
      },

      signIn: (email, name, opts) =>
        set({
          isAuthenticated: true,
          demoMode: opts?.demo ?? false,
          user: {
            ...DEMO_USER,
            email: email || DEMO_USER.email,
            name: name || DEMO_USER.name,
          },
        }),

      enterDemo: () => {
        const seeded = seedOperationalState();
        set({
          isAuthenticated: true,
          hasOnboarded: true,
          demoMode: true,
          user: { ...DEMO_USER },
          business: { ...DEMO_BUSINESS },
          language: 'en',
          ...seeded,
        });
        useChatStore.getState().resetChat('seeded');
        if (isApiEnabled()) {
          void get()
            .syncFromApi()
            .catch(() => {
              /* keep local demo seed if API unreachable */
            });
        }
      },

      exitDemo: () => {
        useChatStore.getState().resetChat('empty');
        set({
          demoMode: false,
          isAuthenticated: false,
          hasOnboarded: false,
          user: null,
          business: null,
          pendingExtraction: null,
          tourStep: null,
        });
      },

      startTour: () => set({ tourStep: 0 }),
      nextTourStep: () =>
        set((state) => {
          if (state.tourStep === null) return state;
          const next = state.tourStep + 1;
          return { tourStep: next >= TOUR_STEP_COUNT ? null : next };
        }),
      dismissTour: () => set({ tourStep: null }),

      signOut: () => {
        void signOutRemote();
        useChatStore.getState().resetChat('empty');
        set({
          isAuthenticated: false,
          hasOnboarded: false,
          demoMode: false,
          tourStep: null,
          user: null,
          business: null,
          pendingExtraction: null,
        });
      },

      completeOnboarding: async (business, language, extras) => {
        const state = get();
        const token = await getAccessToken();
        const useRemote =
          isApiEnabled() && Boolean(token) && !state.demoMode;

        if (!state.demoMode && (!isApiEnabled() || !token)) {
          throw new Error(
            'Sign in with Supabase and set EXPO_PUBLIC_API_URL to create a real business. Or use Explore Demo from the login screen.',
          );
        }

        if (useRemote) {
          const starter = extras?.starterProducts?.trim();
          const parsed = starter ? parseStarterProducts(starter) : [];
          const created = await apiCreateBusiness({
            name: (business.name || 'My business').trim(),
            category: business.category,
            location: business.location,
            phone: business.phone,
            currency: business.currency || 'NGN',
            preferredLanguage: language,
            whatsappAccessEnabled: extras?.whatsappAccessEnabled ?? true,
            starterProducts: parsed.length ? parsed : undefined,
            inventoryNotes: extras?.inventoryNotes,
          });
          const businessId = created.business?.id?.trim() ?? '';
          const uuidOk =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
              businessId,
            );
          if (!uuidOk) {
            throw new Error(
              'Business was created without a valid id. Please try again or contact support.',
            );
          }
          set({
            hasOnboarded: true,
            language,
            demoMode: false,
            user: created.user,
            business: {
              ...created.business,
              whatsappAccessEnabled: extras?.whatsappAccessEnabled ?? true,
            },
            products: [],
            customers: [],
            orders: [],
            payments: [],
            inventoryEvents: [],
            memories: [],
            conversations: [],
            notifications: [],
          });

          let lastSyncError: unknown;
          for (let attempt = 0; attempt < 3; attempt++) {
            try {
              if (attempt > 0) {
                await new Promise((r) => setTimeout(r, 400 * attempt));
              }
              await get().syncFromApi();
              lastSyncError = undefined;
              break;
            } catch (err) {
              lastSyncError = err;
            }
          }
          if (lastSyncError) {
            throw lastSyncError instanceof Error
              ? lastSyncError
              : new Error('Could not load business data after setup');
          }
          syncNotifications(set, get);
          return;
        }

        // Demo / offline onboarding only (Explore Demo + UI preview)
        const catSeed = getSeedForCategory(business.category);
        const nextBusiness: Business = {
          ...catSeed.business,
          ...business,
          preferredLanguage: language,
          currency: business.currency || DEMO_BUSINESS.currency,
          phone: business.phone ?? undefined,
          whatsappAccessEnabled: extras?.whatsappAccessEnabled ?? business.whatsappAccessEnabled,
        };

        let products = catSeed.products.map((p) => ({ ...p }));
        const starter = extras?.starterProducts?.trim();
        if (starter) {
          const parsed = parseStarterProducts(starter);
          const additions: Product[] = [];
          for (const row of parsed) {
            const exists = products.some(
              (p) => p.name.toLowerCase() === row.name.toLowerCase(),
            );
            if (exists) continue;
            additions.push({
              id: uid('prod'),
              name: row.name,
              unitPrice: row.unitPrice,
              available: row.available,
              reserved: 0,
              lowStockThreshold: 5,
            });
          }
          if (additions.length) products = [...additions, ...products];
        }

        let memories = getDemoMemoriesForCategory(business.category);
        const notes = extras?.inventoryNotes?.trim();
        if (notes) {
          memories = [
            {
              id: uid('mem'),
              title: 'Opening inventory notes',
              body: notes,
              trust: 'suggested',
              source: 'onboarding',
              createdAt: new Date().toISOString(),
            },
            ...memories,
          ];
        }

        const catOrders = catSeed.orders.map((o) => ({ ...o }));
        const catCustomers = catSeed.customers.map((c) => ({ ...c }));
        const catFirstOrder = catOrders[0];
        const catFirstProd = products.find(
          (p) => catFirstOrder?.items[0]?.productId === p.id,
        ) ?? products[1];
        const catInvEvent = catFirstOrder && catFirstProd
          ? [{
              id: 'inv_seed_1',
              productId: catFirstProd.id,
              productName: catFirstProd.name,
              type: 'reserve' as const,
              quantity: catFirstOrder.items[0]?.quantity ?? 1,
              orderId: catFirstOrder.id,
              createdAt: catFirstOrder.createdAt,
            }]
          : [];

        set({
          hasOnboarded: true,
          language,
          business: nextBusiness,
          products,
          customers: catCustomers,
          orders: catOrders,
          payments: [],
          inventoryEvents: catInvEvent,
          memories,
          user: state.user
            ? { ...state.user, language }
            : { ...catSeed.user, language },
        });
        syncNotifications(set, get);
      },

      updateBusiness: async (patch, language) => {
        const state = get();
        const nextLang = language ?? state.language;
        const token = await getAccessToken();
        const useRemote =
          isApiEnabled() && Boolean(token) && !state.demoMode && Boolean(state.business?.id);

        if (useRemote) {
          const updated = await apiUpdateBusiness({
            name: patch.name,
            category: patch.category,
            location: patch.location,
            phone: patch.phone,
            currency: patch.currency,
            preferredLanguage: nextLang,
          });
          set({
            language: nextLang,
            business: {
              ...updated,
              // Local-only consent flag — not stored on server
              whatsappAccessEnabled:
                patch.whatsappAccessEnabled ?? state.business?.whatsappAccessEnabled,
            },
            user: state.user ? { ...state.user, language: nextLang } : state.user,
          });
          return;
        }

        if (!state.business) return;
        set({
          language: nextLang,
          business: {
            ...state.business,
            ...patch,
            preferredLanguage: nextLang,
            name: patch.name?.trim() || state.business.name,
          },
          user: state.user ? { ...state.user, language: nextLang } : state.user,
        });
      },

      setLanguage: (language) =>
        set((state) => ({
          language,
          user: state.user ? { ...state.user, language } : state.user,
          business: state.business
            ? { ...state.business, preferredLanguage: language }
            : state.business,
        })),

      setPendingExtraction: (extraction) => set({ pendingExtraction: extraction }),

      updatePendingFields: (fields) =>
        set((state) => {
          if (!state.pendingExtraction) return state;
          const next = { ...state.pendingExtraction.fields, ...fields };
          next.total = next.unitPrice * next.quantity;
          next.balance = Math.max(0, next.total - next.amountPaid);
          if (next.amountPaid <= 0) next.paymentStatus = 'unpaid';
          else if (next.amountPaid >= next.total) next.paymentStatus = 'paid';
          else next.paymentStatus = 'partially_paid';
          const cleared = (next.uncertainFields ?? []).filter((key) => {
            if (key === 'customerName') return !next.customerName.trim();
            if (key === 'amountPaid') return next.amountPaid <= 0;
            if (key === 'quantity') return next.quantity <= 0;
            return true;
          });
          next.uncertainFields = cleared;
          return {
            pendingExtraction: {
              ...state.pendingExtraction,
              fields: next,
            },
          };
        }),

      approvePending: () => {
        const state = get();
        const pending = state.pendingExtraction;
        if (!pending) return { ok: false, reason: 'Nothing to approve' };

        const f = pending.fields;
        const product = state.products.find((p) => {
          const nameMatch =
            p.name.toLowerCase() === f.productName.toLowerCase() ||
            f.productName.toLowerCase().includes(p.name.toLowerCase()) ||
            p.name.toLowerCase().includes(f.productName.toLowerCase());
          const variantMatch = !f.variant || !p.variant || p.variant === f.variant;
          return nameMatch && variantMatch;
        });

        if (product && product.available < f.quantity) {
          return { ok: false, reason: 'Not enough available stock' };
        }

        const orderId = uid('ord');
        const now = new Date().toISOString();

        let customer = state.customers.find(
          (c) => c.name.toLowerCase() === f.customerName.toLowerCase(),
        );
        const customers = [...state.customers];
        if (!customer) {
          customer = {
            id: uid('cust'),
            name: f.customerName || 'Walk-in customer',
            balanceOwed: 0,
          };
          customers.push(customer);
        }

        const order: Order = {
          id: orderId,
          customerId: customer.id,
          customerName: customer.name,
          items: [
            {
              productId: product?.id ?? 'unknown',
              productName: f.productName,
              variant: f.variant,
              quantity: f.quantity,
              unitPrice: f.unitPrice,
              lineTotal: f.total,
            },
          ],
          total: f.total,
          amountPaid: f.amountPaid,
          balance: f.balance,
          paymentStatus: f.paymentStatus,
          orderStatus: f.orderStatus,
          source: pending.source,
          createdAt: now,
        };

        const products = state.products.map((p) => {
          if (!product || p.id !== product.id) return p;
          if (f.orderStatus === 'reserved') {
            return {
              ...p,
              available: p.available - f.quantity,
              reserved: p.reserved + f.quantity,
            };
          }
          if (f.orderStatus === 'confirmed' || f.orderStatus === 'fulfilled') {
            return {
              ...p,
              available: p.available - f.quantity,
            };
          }
          return p;
        });

        const inventoryEvents = [...state.inventoryEvents];
        if (product) {
          inventoryEvents.unshift({
            id: uid('inv'),
            productId: product.id,
            productName: product.name,
            type: f.orderStatus === 'reserved' ? 'reserve' : 'sale',
            quantity: f.quantity,
            orderId,
            createdAt: now,
          });
        }

        const payments = [...state.payments];
        if (f.amountPaid > 0) {
          payments.unshift({
            id: uid('pay'),
            orderId,
            amount: f.amountPaid,
            method: f.paymentMethod,
            createdAt: now,
          });
        }

        const updatedCustomers = customers.map((c) =>
          c.id === customer!.id ? { ...c, balanceOwed: c.balanceOwed + f.balance } : c,
        );

        const memory: MemoryNote = {
          id: uid('mem'),
          title: `${f.productName} · ${customer.name}`,
          body: `Approved ${f.orderStatus} from ${pending.sourceLabel}: ${f.quantity}× ${f.productName}, total ₦${f.total.toLocaleString('en-NG')}, paid ₦${f.amountPaid.toLocaleString('en-NG')}, balance ₦${f.balance.toLocaleString('en-NG')}.`,
          trust: 'confirmed',
          source: pending.source,
          createdAt: now,
          orderId,
        };

        const conversation: ApprovedConversation | null = pending.sourceText.trim()
          ? {
              id: uid('conv'),
              sourceLabel: pending.sourceLabel || `${pending.source} · ${f.productName}`,
              sourceText: pending.sourceText.trim().slice(0, 4000),
              createdAt: now,
              orderId,
            }
          : null;

        const scans = pending.scanId
          ? state.scans.map((s) =>
              s.id === pending.scanId ? { ...s, status: 'converted' as const } : s,
            )
          : state.scans;

        set({
          orders: [order, ...state.orders],
          products,
          customers: updatedCustomers,
          payments,
          inventoryEvents,
          memories: [memory, ...state.memories],
          conversations: conversation
            ? [conversation, ...(state.conversations ?? [])]
            : state.conversations ?? [],
          scans,
          pendingExtraction: null,
        });
        syncNotifications(set, get);
        return { ok: true, orderId };
      },

      commitPending: async () => {
        const pending = get().pendingExtraction;
        if (!pending) return { ok: false, reason: 'Nothing to approve' };

        if (!isApiEnabled()) {
          return get().approvePending();
        }

        let orderId: string;
        let order: Order;
        try {
          const approved = await apiApprove({
            extractionId: pending.id,
            fields: pending.fields,
            sourceText: pending.sourceText,
            sourceLabel: pending.sourceLabel,
          });
          orderId = approved.orderId;
          order = approved.order;
        } catch (err) {
          return {
            ok: false,
            reason: err instanceof Error ? err.message : 'Approve failed',
          };
        }

        const scanId = pending.scanId;
        const now = new Date().toISOString();
        const f = pending.fields;
        const conversation: ApprovedConversation | null = pending.sourceText.trim()
          ? {
              id: uid('conv'),
              sourceLabel: pending.sourceLabel || `${pending.source} · ${f.productName}`,
              sourceText: pending.sourceText.trim().slice(0, 4000),
              createdAt: now,
              orderId,
            }
          : null;

        set((state) => {
          const payment: Payment | null =
            order.amountPaid > 0
              ? {
                  id: uid('pay'),
                  orderId: order.id,
                  amount: order.amountPaid,
                  method: f.paymentMethod,
                  createdAt: order.createdAt || now,
                }
              : null;

          const customers = state.customers.map((c) =>
            order.balance > 0 && c.id === order.customerId
              ? { ...c, balanceOwed: c.balanceOwed + order.balance }
              : c,
          );

          return {
            pendingExtraction: null,
            orders: [order, ...state.orders.filter((o) => o.id !== order.id)],
            payments: payment
              ? [payment, ...state.payments.filter((p) => p.orderId !== order.id)]
              : state.payments,
            customers,
            conversations: conversation
              ? [conversation, ...(state.conversations ?? [])]
              : state.conversations ?? [],
            scans: scanId
              ? state.scans.map((s) =>
                  s.id === scanId ? { ...s, status: 'converted' as const } : s,
                )
              : state.scans,
          };
        });
        syncNotifications(set, get);

        try {
          await get().syncFromApi();
        } catch {
          // Approve already succeeded on the server; keep optimistic local state.
        }
        return { ok: true, orderId };
      },

      rejectPending: () => {
        const pending = get().pendingExtraction;
        if (pending?.scanId) {
          set((state) => ({
            pendingExtraction: null,
            scans: state.scans.map((s) =>
              s.id === pending.scanId ? { ...s, status: 'failed' as const } : s,
            ),
          }));
          return;
        }
        set({ pendingExtraction: null });
      },

      rejectPendingAsync: async () => {
        const pending = get().pendingExtraction;
        if (isApiEnabled() && pending) {
          try {
            await apiReject(pending.id);
          } catch {
            // still clear local pending
          }
        }
        get().rejectPending();
      },

      syncFromApi: async (opts) => {
        if (!isApiEnabled()) return;
        const state = get();
        const mode =
          opts?.mode ??
          (state.lastSyncAt ? 'delta' : 'full');
        const since = mode === 'delta' ? state.lastSyncAt ?? undefined : undefined;
        const bundle = await apiFetchBusinessBundle(
          since ? { since } : undefined,
        );

        const nextOrders = mergeDatedKeepingHistory(
          state.orders,
          bundle.orders ?? [],
          bundle.delta,
        );
        const customersWithDates = (bundle.customers ?? []).map((c) => ({
          ...c,
          createdAt: c.createdAt ?? new Date(0).toISOString(),
        }));
        const existingCustomersDated = state.customers.map((c) => ({
          ...c,
          createdAt: c.createdAt ?? new Date(0).toISOString(),
        }));
        const nextCustomers = mergeDatedKeepingHistory(
          existingCustomersDated,
          customersWithDates,
          bundle.delta,
        );
        const nextPayments = mergeDatedKeepingHistory(
          state.payments,
          bundle.payments ?? [],
          bundle.delta,
        );
        set({
          products: upsertById(state.products, bundle.products ?? []),
          customers: nextCustomers,
          orders: nextOrders,
          memories: upsertById(state.memories, bundle.memories ?? []),
          conversations: upsertById(state.conversations, bundle.conversations ?? []),
          payments: nextPayments,
          inventoryEvents: upsertById(state.inventoryEvents, bundle.inventoryEvents ?? []),
          lastSyncAt: bundle.syncedAt,
          ordersNextCursor: cursorFromOldest(nextOrders),
          customersNextCursor: cursorFromOldest(nextCustomers),
          paymentsNextCursor: cursorFromOldest(nextPayments),
        });
        syncNotifications(set, get);
      },

      loadOlderOrders: async () => {
        if (!isApiEnabled()) {
          return { ok: false, reason: 'API not configured' };
        }
        const state = get();
        const cursor = state.ordersNextCursor;
        if (!cursor) {
          return { ok: false, reason: 'No older orders cursor' };
        }
        try {
          const page = await apiFetchOrdersPage({
            before: cursor.before,
            beforeId: cursor.beforeId,
            limit: 50,
          });
          const existingIds = new Set(state.orders.map((o) => o.id));
          const added = page.orders.filter((o) => !existingIds.has(o.id));
          const next = [...state.orders, ...added].sort((a, b) =>
            b.createdAt.localeCompare(a.createdAt),
          );
          set({
            orders: next,
            ordersNextCursor: page.nextCursor,
          });
          return { ok: true, added: added.length };
        } catch (err) {
          return {
            ok: false,
            reason: err instanceof Error ? err.message : 'Could not load older orders',
          };
        }
      },

      loadOlderCustomers: async () => {
        if (!isApiEnabled()) {
          return { ok: false, reason: 'API not configured' };
        }
        const state = get();
        const cursor = state.customersNextCursor;
        if (!cursor) {
          return { ok: false, reason: 'No older customers cursor' };
        }
        try {
          const page = await apiFetchCustomersPage({
            before: cursor.before,
            beforeId: cursor.beforeId,
            limit: 50,
          });
          const existingIds = new Set(state.customers.map((c) => c.id));
          const added = page.customers.filter((c) => !existingIds.has(c.id));
          const next = [...state.customers, ...added];
          set({
            customers: next,
            customersNextCursor: page.nextCursor,
          });
          return { ok: true, added: added.length };
        } catch (err) {
          return {
            ok: false,
            reason: err instanceof Error ? err.message : 'Could not load older customers',
          };
        }
      },

      loadOlderPayments: async () => {
        if (!isApiEnabled()) {
          return { ok: false, reason: 'API not configured' };
        }
        const state = get();
        const cursor = state.paymentsNextCursor;
        if (!cursor) {
          return { ok: false, reason: 'No older payments cursor' };
        }
        try {
          const page = await apiFetchPaymentsPage({
            before: cursor.before,
            beforeId: cursor.beforeId,
            limit: 50,
          });
          const existingIds = new Set(state.payments.map((p) => p.id));
          const added = page.payments.filter((p) => !existingIds.has(p.id));
          const next = [...state.payments, ...added].sort((a, b) =>
            b.createdAt.localeCompare(a.createdAt),
          );
          set({
            payments: next,
            paymentsNextCursor: page.nextCursor,
          });
          return { ok: true, added: added.length };
        } catch (err) {
          return {
            ok: false,
            reason: err instanceof Error ? err.message : 'Could not load older payments',
          };
        }
      },

      recordPayment: async (orderId, amount, method = 'cash', paymentId) => {
        const stablePaymentId = paymentId?.trim() || newUuid();
        if (isApiEnabled()) {
          try {
            await apiRecordPayment(orderId, amount, method, stablePaymentId);
          } catch (err) {
            return {
              ok: false,
              reason: err instanceof Error ? err.message : 'Payment failed',
            };
          }
        }

        const state = get();
        const order = state.orders.find((o) => o.id === orderId);
        if (!isApiEnabled()) {
          if (!order) return { ok: false, reason: 'Order not found' };
          if (order.orderStatus === 'cancelled') return { ok: false, reason: 'Order is cancelled' };
          if (amount <= 0) return { ok: false, reason: 'Enter a payment amount' };
        }

        if (order && order.orderStatus !== 'cancelled' && amount > 0) {
          const already = state.payments.some((p) => p.id === stablePaymentId);
          if (!already) {
            const pay = Math.min(amount, order.balance || order.total - order.amountPaid);
            const amountPaid = order.amountPaid + pay;
            const balance = Math.max(0, order.total - amountPaid);
            const paymentStatus =
              balance <= 0 ? 'paid' : amountPaid > 0 ? 'partially_paid' : 'unpaid';
            const now = new Date().toISOString();
            set({
              orders: state.orders.map((o) =>
                o.id === orderId ? { ...o, amountPaid, balance, paymentStatus } : o,
              ),
              payments: [
                { id: stablePaymentId, orderId, amount: pay, method, createdAt: now },
                ...state.payments,
              ],
              customers: state.customers.map((c) =>
                c.id === order.customerId
                  ? { ...c, balanceOwed: Math.max(0, c.balanceOwed - pay) }
                  : c,
              ),
              memories: [
                {
                  id: uid('mem'),
                  title: `Payment · ${order.customerName}`,
                  body: `Recorded ₦${pay.toLocaleString('en-NG')} (${method}) on order ${orderId}.`,
                  trust: 'confirmed',
                  source: 'payment',
                  createdAt: now,
                  orderId,
                },
                ...state.memories,
              ],
            });
            syncNotifications(set, get);
          }
        }

        if (isApiEnabled()) {
          try {
            await get().syncFromApi();
          } catch {
            /* write already succeeded */
          }
        }
        return { ok: true };
      },

      cancelOrder: async (orderId) => {
        if (isApiEnabled()) {
          try {
            await apiCancelOrder(orderId);
          } catch (err) {
            return {
              ok: false,
              reason: err instanceof Error ? err.message : 'Cancel failed',
            };
          }
        }

        const state = get();
        const order = state.orders.find((o) => o.id === orderId);
        if (!isApiEnabled()) {
          if (!order) return { ok: false, reason: 'Order not found' };
          if (order.orderStatus === 'cancelled') return { ok: false, reason: 'Already cancelled' };
        }

        if (order && order.orderStatus !== 'cancelled') {
          set({
            orders: state.orders.map((o) =>
              o.id === orderId
                ? { ...o, orderStatus: 'cancelled', paymentStatus: o.paymentStatus }
                : o,
            ),
            customers: state.customers.map((c) =>
              c.id === order.customerId
                ? { ...c, balanceOwed: Math.max(0, c.balanceOwed - order.balance) }
                : c,
            ),
            memories: [
              {
                id: uid('mem'),
                title: `Cancelled · ${order.customerName}`,
                body: `Order cancelled. Balance ₦${order.balance.toLocaleString('en-NG')} released from customer ledger.`,
                trust: 'confirmed',
                source: 'cancellation',
                createdAt: new Date().toISOString(),
                orderId,
              },
              ...state.memories,
            ],
          });
          syncNotifications(set, get);
        }

        if (isApiEnabled()) {
          try {
            await get().syncFromApi();
          } catch {
            /* write already succeeded */
          }
        }
        return { ok: true };
      },

      addScan: (scan) => {
        const id = uid('scan');
        set((state) => ({
          scans: [
            { ...scan, id, createdAt: new Date().toISOString() },
            ...state.scans,
          ],
        }));
        return id;
      },

      markScanConverted: (scanId) =>
        set((state) => ({
          scans: state.scans.map((s) =>
            s.id === scanId ? { ...s, status: 'converted' } : s,
          ),
        })),

      markScanFailed: (scanId) =>
        set((state) => ({
          scans: state.scans.map((s) =>
            s.id === scanId ? { ...s, status: 'failed' } : s,
          ),
        })),

      addProduct: async (input) => {
        const name = input.name.trim();
        if (name.length < 2) return { ok: false, reason: 'Enter a product name' };
        if (input.unitPrice < 0) return { ok: false, reason: 'Price must be 0 or more' };

        const available = Math.max(0, Math.floor(input.available));
        const variant = input.variant?.trim() || undefined;
        const lowStockThreshold = input.lowStockThreshold ?? 5;

        if (isApiEnabled()) {
          let created: Product;
          try {
            const { product } = await apiAddProduct({
              name,
              variant,
              unitPrice: input.unitPrice,
              available,
              lowStockThreshold,
            });
            created = {
              id: product.id,
              name: product.name,
              variant: product.variant,
              unitPrice: Number(product.unitPrice),
              available: Number(product.available),
              reserved: Number(product.reserved),
              lowStockThreshold: Number(product.lowStockThreshold),
            };
          } catch (err) {
            return {
              ok: false,
              reason: err instanceof Error ? err.message : 'Could not add product',
            };
          }

          set((state) => ({
            products: [created, ...state.products.filter((p) => p.id !== created.id)],
            inventoryEvents: [
              {
                id: uid('inv'),
                productId: created.id,
                productName: created.name,
                type: 'restock' as const,
                quantity: created.available,
                createdAt: new Date().toISOString(),
              },
              ...state.inventoryEvents,
            ],
          }));
          syncNotifications(set, get);
          try {
            await get().syncFromApi();
          } catch {
            /* write already succeeded */
          }
          return { ok: true, id: created.id };
        }

        const id = uid('prod');
        const product: Product = {
          id,
          name,
          variant,
          unitPrice: input.unitPrice,
          available,
          reserved: 0,
          lowStockThreshold,
        };
        set((state) => ({
          products: [product, ...state.products],
          inventoryEvents: [
            {
              id: uid('inv'),
              productId: id,
              productName: name,
              type: 'restock',
              quantity: product.available,
              createdAt: new Date().toISOString(),
            },
            ...state.inventoryEvents,
          ],
        }));
        syncNotifications(set, get);
        return { ok: true, id };
      },

      updateProductStock: async (productId, available) => {
        const nextQty = Math.max(0, Math.floor(available));
        if (isApiEnabled()) {
          try {
            await apiUpdateProductStock(productId, nextQty);
          } catch (err) {
            return {
              ok: false,
              reason: err instanceof Error ? err.message : 'Could not update stock',
            };
          }
        }

        const existing = get().products.find((p) => p.id === productId);
        if (!isApiEnabled() && !existing) return { ok: false, reason: 'Product not found' };

        if (existing) {
          const delta = nextQty - existing.available;
          set((state) => ({
            products: state.products.map((p) =>
              p.id === productId ? { ...p, available: nextQty } : p,
            ),
            inventoryEvents:
              delta === 0
                ? state.inventoryEvents
                : [
                    {
                      id: uid('inv'),
                      productId,
                      productName: existing.name,
                      type: 'restock' as const,
                      quantity: Math.abs(delta),
                      createdAt: new Date().toISOString(),
                    },
                    ...state.inventoryEvents,
                  ],
          }));
          syncNotifications(set, get);
        }

        if (isApiEnabled()) {
          try {
            await get().syncFromApi();
          } catch {
            /* write already succeeded */
          }
        }
        return { ok: true };
      },

      addMemory: (note) => {
        const id = uid('mem');
        set((state) => ({
          memories: [
            { ...note, id, createdAt: new Date().toISOString() },
            ...state.memories,
          ],
        }));
        return id;
      },

      confirmMemory: (id) =>
        set((state) => ({
          memories: state.memories.map((m) =>
            m.id === id ? { ...m, trust: 'confirmed' } : m,
          ),
        })),

      dismissMemory: (id) =>
        set((state) => ({
          memories: state.memories.filter((m) => m.id !== id),
        })),

      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n,
          ),
        })),

      markAllNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        })),

      dismissNotification: (id) =>
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
          dismissedNotificationIds: state.dismissedNotificationIds.includes(id)
            ? state.dismissedNotificationIds
            : [...state.dismissedNotificationIds, id],
        })),

      refreshNotifications: () => syncNotifications(set, get),


      resetDemo: () => {
        const current = get();
        const cat = current.business?.category;
        set({
          ...seedOperationalState(cat),
          business: current.business ?? DEMO_BUSINESS,
          user: current.user ?? DEMO_USER,
          language: current.language,
          hasOnboarded: current.hasOnboarded,
          isAuthenticated: current.isAuthenticated,
          demoMode: current.demoMode,
          tourStep: null,
        });
        useChatStore.getState().resetChat('seeded');
      },

      metrics: () => {
        const { orders, products, customers } = get();
        const todays = orders.filter((o) => isToday(o.createdAt) && o.orderStatus !== 'cancelled');
        const salesToday = todays.reduce((sum, o) => sum + o.total, 0);
        const moneyInToday = todays.reduce((sum, o) => sum + o.amountPaid, 0);
        const balancesOwed = customers.reduce((sum, c) => sum + c.balanceOwed, 0);
        const productSales = new Map<string, number>();
        for (const order of orders) {
          if (order.orderStatus === 'cancelled') continue;
          for (const item of order.items) {
            productSales.set(
              item.productName,
              (productSales.get(item.productName) ?? 0) + item.quantity,
            );
          }
        }
        let bestSeller = '—';
        let bestQty = 0;
        for (const [name, qty] of productSales) {
          if (qty > bestQty) {
            bestQty = qty;
            bestSeller = name;
          }
        }
        return {
          salesToday,
          moneyInToday,
          balancesOwed,
          ordersToday: todays.length,
          bestSeller,
          lowStock: products.filter((p) => p.available <= p.lowStockThreshold),
        };
      },
    }),
    {
      name: 'frebob-demo-store',
      storage: createJSONStorage(() => persistStorage),
      // Demo sessions are not persisted — cold start restores Supabase or shows login.
      partialize: (state) => {
        if (state.demoMode) {
          return {
            language: state.language,
            dismissedNotificationIds: state.dismissedNotificationIds,
          };
        }
        return {
          ...authPartialize(state),
          ...opsPartialize(state),
          scans: state.scans,
          notifications: state.notifications,
          dismissedNotificationIds: state.dismissedNotificationIds,
        };
      },
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.warn('FreBob persist rehydrate failed', error);
        }
        // Avoid calling store actions mid-rehydrate — set flags directly
        if (state?.demoMode) {
          state.demoMode = false;
          state.isAuthenticated = false;
          state.hasOnboarded = false;
          state.user = null;
          state.business = null;
        }
        state?.setHydrated(true);
      },
    },
  ),
);

bindApiSession(() => {
  const { demoMode, business } = useAppStore.getState();
  return { demoMode, businessId: business?.id ?? null };
});

bindChatSession(() => {
  const s = useAppStore.getState();
  return {
    language: s.language,
    demoMode: s.demoMode,
    business: s.business,
    setReplyLanguage: (language) => {
      const cur = useAppStore.getState();
      useAppStore.setState({
        language,
        business: cur.business
          ? { ...cur.business, preferredLanguage: language }
          : cur.business,
      });
    },
  };
});

/** Facade so existing screens can keep using useAppStore for chat. */
export function useAppStoreChat() {
  return useChatStore();
}

