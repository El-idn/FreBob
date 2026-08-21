import { isToday } from './money';
import type { Order } from '../types';

export type ReportPeriod = 'today' | 'week' | 'month';

export function inPeriod(iso: string, period: ReportPeriod): boolean {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return false;
  if (period === 'today') return isToday(iso);
  if (period === 'week') return t >= Date.now() - 7 * 86_400_000;
  return t >= Date.now() - 30 * 86_400_000;
}

export function periodLabel(period: ReportPeriod): string {
  if (period === 'today') return 'Today';
  if (period === 'week') return 'This week';
  return '30 days';
}

function startOfLocalDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** Inclusive local date range for the selected report period. */
export function periodRange(period: ReportPeriod): { start: Date; end: Date } {
  const end = startOfLocalDay(new Date());
  if (period === 'today') return { start: end, end };
  if (period === 'week') {
    const start = new Date(end);
    start.setDate(start.getDate() - 6);
    return { start, end };
  }
  const start = new Date(end);
  start.setDate(start.getDate() - 29);
  return { start, end };
}

/** Non-cancelled orders that fall in the selected period. */
export function filterOrdersByPeriod(orders: Order[], period: ReportPeriod): Order[] {
  return orders.filter(
    (o) => o.orderStatus !== 'cancelled' && inPeriod(o.createdAt, period),
  );
}
