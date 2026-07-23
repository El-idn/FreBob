export function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString('en-NG')}`;
}

export function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function isToday(iso: string): boolean {
  return iso.startsWith(todayKey());
}

export function calcBalance(total: number, paid: number): number {
  return Math.max(0, total - paid);
}

export function paymentStatusFromAmounts(
  total: number,
  paid: number,
): 'unpaid' | 'partially_paid' | 'paid' {
  if (paid <= 0) return 'unpaid';
  if (paid >= total) return 'paid';
  return 'partially_paid';
}

export function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
