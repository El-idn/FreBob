import type {
  ApprovedConversation,
  Customer,
  InventoryEvent,
  MemoryNote,
  Order,
  Payment,
  Product,
} from '@/src/types';

export type OpsSliceState = {
  products: Product[];
  customers: Customer[];
  orders: Order[];
  payments: Payment[];
  inventoryEvents: InventoryEvent[];
  memories: MemoryNote[];
  conversations: ApprovedConversation[];
  lastSyncAt: string | null;
  ordersNextCursor: { before: string; beforeId: string } | null;
};

export function upsertById<T extends { id: string }>(existing: T[], incoming: T[]): T[] {
  if (!incoming.length) return existing;
  const map = new Map(existing.map((row) => [row.id, row]));
  for (const row of incoming) map.set(row.id, row);
  return Array.from(map.values());
}

/**
 * Full sync: merge incoming by id and keep local orders older than the
 * newest bundle window so capped lists do not wipe history.
 */
export function mergeOrdersKeepingHistory(
  existing: Order[],
  incoming: Order[],
  isDelta: boolean,
): Order[] {
  if (isDelta) return upsertById(existing, incoming);
  const merged = upsertById(existing, incoming);
  if (!incoming.length) return existing;
  const oldestIncoming = [...incoming].sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt),
  )[0]!;
  const keptOlder = existing.filter(
    (o) =>
      !incoming.some((i) => i.id === o.id) &&
      (o.createdAt < oldestIncoming.createdAt ||
        (o.createdAt === oldestIncoming.createdAt && o.id < oldestIncoming.id)),
  );
  return [...merged, ...keptOlder].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function opsPartialize(state: OpsSliceState) {
  return {
    products: state.products,
    customers: state.customers,
    orders: state.orders,
    payments: state.payments,
    inventoryEvents: state.inventoryEvents,
    memories: state.memories,
    conversations: state.conversations,
    lastSyncAt: state.lastSyncAt,
  };
}
