import { SEED_SYSTEM_NOTIFICATIONS, getDemoMemoriesForCategory } from '@/src/data/demoUi';
import { getSeedForCategory } from '@/src/data/seed';
import { isToday, uid } from '@/src/lib/money';
import { findLocalProductMatch } from '@/src/lib/productMatch';
import type {
  AppNotification,
  ApprovedConversation,
  ChatMessage,
  ChatThread,
  Customer,
  InventoryEvent,
  MemoryNote,
  Order,
  Payment,
  PendingExtraction,
  Product,
  ScanRecord,
} from '@/src/types';

export const WELCOME_MSG = (): ChatMessage => ({
  id: uid('chat'),
  role: 'assistant',
  text: 'How far? Ask me about FreBob, today’s sales, who still dey owe you, or wetin dey low for stock.',
  language: 'pcm',
  createdAt: new Date().toISOString(),
});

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

export function buildDerivedNotifications(input: {
  products?: Product[] | null;
  customers?: Customer[] | null;
  orders?: Order[] | null;
  inventoryEvents?: InventoryEvent[] | null;
  dismissed?: string[] | null;
  previous?: AppNotification[] | null;
}): AppNotification[] {
  const products = input.products ?? [];
  const customers = input.customers ?? [];
  const orders = input.orders ?? [];
  const inventoryEvents = input.inventoryEvents ?? [];
  const previous = input.previous ?? [];
  const now = new Date().toISOString();
  const dismissed = new Set(input.dismissed ?? []);
  const prevById = new Map(previous.map((n) => [n.id, n]));
  const built: AppNotification[] = [];

  for (const p of products.filter((x) => x.available <= x.lowStockThreshold)) {
    built.push({
      id: `ns_${p.id}`,
      kind: 'inventory',
      title: 'Low stock alert',
      body: `${p.name} has ${p.available} left (threshold ${p.lowStockThreshold}).`,
      read: false,
      href: '/(app)/inventory',
      createdAt: now,
    });
  }

  for (const c of customers.filter((x) => x.balanceOwed > 0)) {
    built.push({
      id: `nb_${c.id}`,
      kind: 'payment',
      title: 'Outstanding balance',
      body: `${c.name} still owes ₦${c.balanceOwed.toLocaleString('en-NG')}.`,
      read: false,
      href: `/(app)/customers/${c.id}`,
      createdAt: now,
    });
  }

  for (const o of orders
    .filter((x) => x.paymentStatus !== 'paid' && x.orderStatus !== 'cancelled')
    .slice(0, 5)) {
    built.push({
      id: `no_${o.id}`,
      kind: 'order',
      title: 'Unpaid / partial order',
      body: `${o.customerName} — ₦${o.balance.toLocaleString('en-NG')} balance on ${o.items[0]?.productName ?? 'order'}.`,
      read: false,
      href: `/(app)/order/${o.id}`,
      createdAt: o.createdAt,
    });
  }

  const saleCutoff = Date.now() - 48 * 60 * 60 * 1000;
  const recentSales = orders
    .filter((o) => o.orderStatus !== 'cancelled' && new Date(o.createdAt).getTime() >= saleCutoff)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 10);
  for (const o of recentSales) {
    const item = o.items[0];
    const productBit = item ? `${item.quantity}× ${item.productName}` : 'order';
    built.push({
      id: `nsale_${o.id}`,
      kind: 'order',
      title: 'Sale recorded',
      body: `${captureSourceLabel(o.source)} · ${productBit} · ₦${o.total.toLocaleString('en-NG')}`,
      read: false,
      href: `/(app)/order/${o.id}`,
      createdAt: o.createdAt,
    });
  }

  const unknownToday = orders.filter((o) => {
    if (o.orderStatus === 'cancelled' || !isToday(o.createdAt)) return false;
    const item = o.items[0];
    if (!item) return false;
    if (item.productId === 'unknown' || !item.productId) return true;
    return !findLocalProductMatch(products, item.productName, item.variant);
  });
  if (unknownToday.length > 0) {
    built.push({
      id: 'ninv_unknown_today',
      kind: 'inventory',
      title: 'Update inventory',
      body: `${unknownToday.length} sale${unknownToday.length === 1 ? '' : 's'} today used products FreBob could not match. Add or link them so stock stays accurate.`,
      read: false,
      href: '/(app)/inventory',
      createdAt: now,
    });
  }

  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const recentRestock = inventoryEvents.some(
    (e) => e.type === 'restock' && new Date(e.createdAt).getTime() >= weekAgo,
  );
  if (products.length > 0 && !recentRestock) {
    built.push({
      id: 'ninv_weekly_check',
      kind: 'inventory',
      title: 'Confirm stock levels',
      body: 'No stock updates in the last 7 days. Confirm quantities so reports stay accurate.',
      read: false,
      href: '/(app)/inventory',
      createdAt: now,
    });
  }

  for (const tip of SEED_SYSTEM_NOTIFICATIONS) {
    built.push(tip);
  }

  return built
    .filter((n) => !dismissed.has(n.id))
    .map((n) => ({
      ...n,
      read: prevById.get(n.id)?.read ?? n.read,
      createdAt: prevById.get(n.id)?.createdAt ?? n.createdAt,
    }));
}

export function emptyChatState() {
  return {
    chatMessages: [] as ChatMessage[],
    chatThreads: [] as ChatThread[],
    activeThreadId: null as string | null,
  };
}

export function seededChatState() {
  const welcome = WELCOME_MSG();
  const threadId = uid('thread');
  return {
    chatThreads: [
      {
        id: threadId,
        title: 'New chat',
        updatedAt: welcome.createdAt,
        messages: [welcome],
      },
    ] as ChatThread[],
    activeThreadId: threadId as string | null,
    chatMessages: [welcome] as ChatMessage[],
  };
}

export function seedOperationalState(category?: string) {
  const seed = getSeedForCategory(category);
  const products = seed.products.map((p) => ({ ...p }));
  const customers = seed.customers.map((c) => ({ ...c }));
  const orders = seed.orders.map((o) => ({ ...o }));
  const memories = getDemoMemoriesForCategory(category);
  const firstOrder = orders[0];
  const firstProduct =
    products.find((p) => firstOrder?.items[0]?.productId === p.id) ?? products[1];
  const seedInvEvent =
    firstOrder && firstProduct
      ? {
          id: 'inv_seed_1',
          productId: firstProduct.id,
          productName: firstProduct.name,
          type: 'reserve' as const,
          quantity: firstOrder.items[0]?.quantity ?? 1,
          orderId: firstOrder.id,
          createdAt: firstOrder.createdAt,
        }
      : null;
  const inventoryEvents = seedInvEvent ? [seedInvEvent] : [];
  const notifications = buildDerivedNotifications({
    products,
    customers,
    orders,
    inventoryEvents,
    dismissed: [],
    previous: [],
  });

  return {
    products,
    customers,
    orders,
    payments: [] as Payment[],
    inventoryEvents,
    pendingExtraction: null as PendingExtraction | null,
    scans: [
      {
        id: 'scan_seed_1',
        title: 'Receipt — Alaba charger pack',
        status: 'ready' as const,
        createdAt: new Date(Date.now() - 3600_000).toISOString(),
      },
      {
        id: 'scan_seed_2',
        title: 'Invoice — Samsung accessories',
        status: 'converted' as const,
        createdAt: new Date(Date.now() - 86_400_000).toISOString(),
      },
    ],
    memories,
    conversations: [] as ApprovedConversation[],
    notifications,
    dismissedNotificationIds: [] as string[],
  };
}

export function emptyOperationalState() {
  return {
    products: [] as Product[],
    customers: [] as Customer[],
    orders: [] as Order[],
    payments: [] as Payment[],
    inventoryEvents: [] as InventoryEvent[],
    memories: [] as MemoryNote[],
    conversations: [] as ApprovedConversation[],
    scans: [] as ScanRecord[],
    notifications: [] as AppNotification[],
    dismissedNotificationIds: [] as string[],
    pendingExtraction: null as PendingExtraction | null,
  };
}
