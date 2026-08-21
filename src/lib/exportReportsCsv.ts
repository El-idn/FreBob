import { Platform, Share } from 'react-native';
import { cacheDirectory, EncodingType, writeAsStringAsync } from 'expo-file-system/legacy';
import {
  filterOrdersByPeriod,
  inPeriod,
  periodLabel,
  periodRange,
  type ReportPeriod,
} from '@/src/lib/reportPeriod';
import type { Customer, Order, Payment, Product } from '@/src/types';

export type { ReportPeriod };

export type ReportExportInput = {
  businessName?: string;
  period: ReportPeriod;
  orders: Order[];
  payments: Payment[];
  customers: Customer[];
  products: Product[];
};

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

function csvCell(value: string | number): string {
  const s = String(value);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function csvRow(cells: Array<string | number>): string {
  return cells.map(csvCell).join(',');
}

function formatDate(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return '';
  const day = String(d.getDate()).padStart(2, '0');
  return `${day} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${formatDate(d)}, ${hh}:${mm}`;
}

function dateStamp(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function humanLabel(value: string): string {
  return value
    .split('_')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

function sortNewestFirst<T extends { createdAt: string }>(rows: T[]): T[] {
  return [...rows].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function buildReportsCsv(input: ReportExportInput): { csv: string; filename: string } {
  const orders = sortNewestFirst(filterOrdersByPeriod(input.orders, input.period));
  const payments = sortNewestFirst(
    input.payments.filter((p) => inPeriod(p.createdAt, input.period)),
  );
  const sales = orders.reduce((s, o) => s + o.total, 0);
  const received = orders.reduce((s, o) => s + o.amountPaid, 0);
  const outstanding = input.customers.reduce((s, c) => s + c.balanceOwed, 0);
  const owing = [...input.customers]
    .filter((c) => c.balanceOwed > 0)
    .sort((a, b) => b.balanceOwed - a.balanceOwed);
  const lowStock = input.products.filter((p) => p.available <= p.lowStockThreshold);

  const { start, end } = periodRange(input.period);
  const periodLine =
    start.getTime() === end.getTime()
      ? `${periodLabel(input.period)} (${formatDate(start)})`
      : `${periodLabel(input.period)} (${formatDate(start)} – ${formatDate(end)})`;

  const lines: string[] = [];
  lines.push(csvRow(['FreBob Business Report']));
  lines.push(csvRow(['Business', input.businessName?.trim() || 'FreBob']));
  lines.push(csvRow(['Period', periodLine]));
  lines.push(csvRow(['Generated', formatDateTime(new Date().toISOString())]));
  lines.push(csvRow(['Currency', 'NGN']));
  lines.push('');

  lines.push(csvRow(['SECTION', 'Summary']));
  lines.push(csvRow(['Metric', 'Value']));
  lines.push(csvRow(['Total sales (NGN)', sales]));
  lines.push(csvRow(['Received (NGN)', received]));
  lines.push(csvRow(['Outstanding (NGN)', outstanding]));
  lines.push(csvRow(['Orders', orders.length]));
  lines.push('');

  lines.push(csvRow(['SECTION', 'Orders']));
  lines.push(
    csvRow([
      'Date',
      'Customer',
      'Status',
      'Total (NGN)',
      'Amount paid (NGN)',
      'Balance (NGN)',
    ]),
  );
  if (orders.length === 0) {
    lines.push(csvRow(['(none)', '', '', '', '', '']));
  } else {
    for (const o of orders) {
      lines.push(
        csvRow([
          formatDateTime(o.createdAt),
          o.customerName,
          humanLabel(o.orderStatus),
          o.total,
          o.amountPaid,
          o.balance,
        ]),
      );
    }
  }
  lines.push('');

  lines.push(csvRow(['SECTION', 'Payments']));
  lines.push(csvRow(['Date', 'Method', 'Amount (NGN)', 'Order id']));
  if (payments.length === 0) {
    lines.push(csvRow(['(none)', '', '', '']));
  } else {
    for (const p of payments) {
      lines.push(
        csvRow([formatDateTime(p.createdAt), humanLabel(p.method), p.amount, p.orderId]),
      );
    }
  }
  lines.push('');

  lines.push(csvRow(['SECTION', 'Customers owing']));
  lines.push(csvRow(['Name', 'Balance owed (NGN)', 'Phone']));
  if (owing.length === 0) {
    lines.push(csvRow(['(none)', '', '']));
  } else {
    for (const c of owing) {
      lines.push(csvRow([c.name, c.balanceOwed, c.phone ?? '']));
    }
  }
  lines.push('');

  lines.push(csvRow(['SECTION', 'Low stock']));
  lines.push(csvRow(['Product', 'Variant', 'Available', 'Threshold']));
  if (lowStock.length === 0) {
    lines.push(csvRow(['(none)', '', '', '']));
  } else {
    for (const p of lowStock) {
      lines.push(csvRow([p.name, p.variant ?? '', p.available, p.lowStockThreshold]));
    }
  }
  lines.push('');

  const filename = `frebob-report-${input.period}-${dateStamp()}.csv`;
  // UTF-8 BOM helps Excel detect encoding for international business names.
  return { csv: `\uFEFF${lines.join('\n')}`, filename };
}

async function downloadCsvWeb(csv: string, filename: string): Promise<void> {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function shareCsvNative(csv: string, filename: string): Promise<void> {
  if (!cacheDirectory) {
    await Share.share({ message: csv, title: filename });
    return;
  }
  const fileUri = `${cacheDirectory}${filename}`;
  await writeAsStringAsync(fileUri, csv, { encoding: EncodingType.UTF8 });
  try {
    await Share.share({
      url: fileUri,
      message: 'FreBob report',
      title: filename,
    });
  } catch {
    await Share.share({ message: csv, title: filename });
  }
}

/** Build and share/download a period-scoped FreBob reports CSV. */
export async function exportReportsCsv(input: ReportExportInput): Promise<{ filename: string }> {
  const { csv, filename } = buildReportsCsv(input);
  if (Platform.OS === 'web') {
    await downloadCsvWeb(csv, filename);
  } else {
    await shareCsvNative(csv, filename);
  }
  return { filename };
}
