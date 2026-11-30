import type {
  ApprovedConversation,
  Customer,
  InventoryEvent,
  MemoryNote,
  Order,
  Payment,
  Product,
} from '@/src/types';

export type Cursor = { before: string; beforeId: string };

export type OpsSliceState = {
  products: Product[];
  customers: Customer[];
  orders: Order[];
  payments: Payment[];
  inventoryEvents: InventoryEvent[];
  memories: MemoryNote[];
  conversations: ApprovedConversation[];
  lastSyncAt: string | null;
  ordersNextCursor: Cursor | null;
  customersNextCursor: Cursor | null;
  paymentsNextCursor: Cursor | null;
};

export function upsertById<T extends { id: string }>(existing: T[], incoming: T[]): T[] {
  if (!incoming.length) return existing;
  const map = new Map(existing.map((row) => [row.id, row]));
  for (const row of incoming) map.set(row.id, row);
  return Array.from(map.values());
}

type Dated = { id: string; createdAt: string };

/**
 * Full sync: merge by id and keep local rows older than the bundle window.
 */
export function mergeDatedKeepingHistory<T extends Dated>(
  existing: T[],
  incoming: T[],
  isDelta: boolean,
): T[] {
  if (isDelta) return upsertById(existing, incoming);
  const merged = upsertById(existing, incoming);
  if (!incoming.length) return existing;
  const oldestIncoming = [...incoming].sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt),
  )[0]!;
  const keptOlder = existing.filter(
    (row) =>
      !incoming.some((i) => i.id === row.id) &&
      (row.createdAt < oldestIncoming.createdAt ||
        (row.createdAt === oldestIncoming.createdAt && row.id < oldestIncoming.id)),
  );
  return [...merged, ...keptOlder].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** @deprecated use mergeDatedKeepingHistory */
export function mergeOrdersKeepingHistory(
  existing: Order[],
  incoming: Order[],
  isDelta: boolean,
): Order[] {
  return mergeDatedKeepingHistory(existing, incoming, isDelta);
}

export function cursorFromOldest(rows: Dated[]): Cursor | null {
  if (!rows.length) return null;
  const oldest = [...rows].sort((a, b) => {
    const c = a.createdAt.localeCompare(b.createdAt);
    return c !== 0 ? c : a.id.localeCompare(b.id);
  })[0]!;
  return { before: oldest.createdAt, beforeId: oldest.id };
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
