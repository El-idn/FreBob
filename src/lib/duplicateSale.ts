import { isToday } from '@/src/lib/money';
import type { ExtractedFields, Order } from '@/src/types';

function norm(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, ' ');
}

function variantKey(v: string | undefined): string | null {
  const t = v?.trim();
  return t ? norm(t) : null;
}

/** Same-day order that looks like the pending sale (voice duplicate check). */
export function findSameDayDuplicateSale(
  fields: ExtractedFields,
  orders: Order[],
): Order | null {
  const customer = norm(fields.customerName);
  const product = norm(fields.productName);
  const pendingVariant = variantKey(fields.variant);

  for (const o of orders) {
    if (o.orderStatus === 'cancelled') continue;
    if (!isToday(o.createdAt)) continue;

    const item = o.items[0];
    if (!item) continue;

    if (norm(o.customerName) !== customer) continue;
    if (norm(item.productName) !== product) continue;
    if (item.quantity !== fields.quantity) continue;
    if (item.unitPrice !== fields.unitPrice) continue;
    if (o.amountPaid !== fields.amountPaid) continue;

    const orderVariant = variantKey(item.variant);
    if (pendingVariant !== null && orderVariant !== null && pendingVariant !== orderVariant) {
      continue;
    }

    return o;
  }

  return null;
}
