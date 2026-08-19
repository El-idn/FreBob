/** UI demo fixtures aligned with frebob-ai-buddy mock-data (not live business data). */

import type { AppNotification, MemoryNote } from '@/src/types';

const MEMORIES_BY_CATEGORY: Record<string, MemoryNote[]> = {
  'Retail / Shop': [
    { id: 'm_r1', title: 'Wholesale supplier', body: 'Goods restocked from Aspamda market every Monday and Thursday.', trust: 'confirmed', source: 'owner note', createdAt: new Date(Date.now() - 2 * 86_400_000).toISOString() },
    { id: 'm_r2', title: 'Credit rule', body: 'Only give balance to customers who have cleared previous debts.', trust: 'confirmed', source: 'owner note', createdAt: new Date(Date.now() - 5 * 86_400_000).toISOString() },
    { id: 'm_r3', title: 'Busy periods', body: 'Weekend mornings and month-end Fridays are the busiest times.', trust: 'suggested', source: 'suggestion', createdAt: new Date(Date.now() - 7 * 86_400_000).toISOString() },
  ],
  'Fashion & Tailoring': [
    { id: 'm_f1', title: 'Fabric supplier', body: 'Ankara and lace fabric sourced from Balogun market every Tuesday.', trust: 'confirmed', source: 'owner note', createdAt: new Date(Date.now() - 2 * 86_400_000).toISOString() },
    { id: 'm_f2', title: 'Deposit policy', body: 'Customers must pay 50% deposit before sewing begins.', trust: 'confirmed', source: 'owner note', createdAt: new Date(Date.now() - 5 * 86_400_000).toISOString() },
    { id: 'm_f3', title: 'Busy season', body: 'Christmas and Eid seasons bring the highest volume of orders — start early.', trust: 'suggested', source: 'suggestion', createdAt: new Date(Date.now() - 7 * 86_400_000).toISOString() },
  ],
  'Food & Restaurant': [
    { id: 'm_fd1', title: 'Market days', body: 'Fresh ingredients bought from Mile 12 market every Tuesday and Friday.', trust: 'confirmed', source: 'owner note', createdAt: new Date(Date.now() - 2 * 86_400_000).toISOString() },
    { id: 'm_fd2', title: 'Credit rule', body: 'Only office customers with standing orders can take food on credit.', trust: 'confirmed', source: 'owner note', createdAt: new Date(Date.now() - 5 * 86_400_000).toISOString() },
    { id: 'm_fd3', title: 'Peak hours', body: 'Lunch rush is 12pm–2pm. Prepare double portions of jollof on Fridays.', trust: 'suggested', source: 'suggestion', createdAt: new Date(Date.now() - 7 * 86_400_000).toISOString() },
  ],
  'Beauty & Salon': [
    { id: 'm_b1', title: 'Product supplier', body: 'Hair and beauty products restocked from Eleganza on the last Friday of each month.', trust: 'confirmed', source: 'owner note', createdAt: new Date(Date.now() - 2 * 86_400_000).toISOString() },
    { id: 'm_b2', title: 'Booking rule', body: 'Wig installs and relaxers require 24-hour advance booking. Walk-ins for braids only.', trust: 'confirmed', source: 'owner note', createdAt: new Date(Date.now() - 5 * 86_400_000).toISOString() },
    { id: 'm_b3', title: 'Busy days', body: 'Saturdays are fully booked by Thursday. Early-bird appointments sell out fastest.', trust: 'suggested', source: 'suggestion', createdAt: new Date(Date.now() - 7 * 86_400_000).toISOString() },
  ],
  Electronics: [
    { id: 'm_e1', title: 'Preferred suppliers', body: 'Phone accessories usually restocked from Computer Village on Wednesdays.', trust: 'confirmed', source: 'owner note', createdAt: new Date(Date.now() - 2 * 86_400_000).toISOString() },
    { id: 'm_e2', title: 'Customer credit rule', body: 'Regulars may take goods on balance if prior payment history is clean.', trust: 'confirmed', source: 'owner note', createdAt: new Date(Date.now() - 5 * 86_400_000).toISOString() },
    { id: 'm_e3', title: 'Busy hours', body: 'Peak walk-ins Friday evening and Saturday morning.', trust: 'suggested', source: 'suggestion', createdAt: new Date(Date.now() - 7 * 86_400_000).toISOString() },
  ],
  'Provision Store': [
    { id: 'm_pv1', title: 'Wholesale dealer', body: 'Dry goods restocked from Dawanau market depot every Monday.', trust: 'confirmed', source: 'owner note', createdAt: new Date(Date.now() - 2 * 86_400_000).toISOString() },
    { id: 'm_pv2', title: 'Credit rule', body: 'Only regular customers with at least 3 clean transactions get credit.', trust: 'confirmed', source: 'owner note', createdAt: new Date(Date.now() - 5 * 86_400_000).toISOString() },
    { id: 'm_pv3', title: 'Peak season', body: 'Stock up heavily before Ramadan and Christmas — demand doubles.', trust: 'suggested', source: 'suggestion', createdAt: new Date(Date.now() - 7 * 86_400_000).toISOString() },
  ],
  Pharmacy: [
    { id: 'm_ph1', title: 'Drug distributor', body: 'NAFDAC-approved drugs ordered from Emzor Pharma rep every Wednesday.', trust: 'confirmed', source: 'owner note', createdAt: new Date(Date.now() - 2 * 86_400_000).toISOString() },
    { id: 'm_ph2', title: 'Credit policy', body: 'Credit only for verified hospitals or clinics with a purchase order.', trust: 'confirmed', source: 'owner note', createdAt: new Date(Date.now() - 5 * 86_400_000).toISOString() },
    { id: 'm_ph3', title: 'High-demand items', body: 'Paracetamol, amoxicillin, and ORS move fastest — keep deep stock at all times.', trust: 'suggested', source: 'suggestion', createdAt: new Date(Date.now() - 7 * 86_400_000).toISOString() },
  ],
  Services: [
    { id: 'm_sv1', title: 'Parts supplier', body: 'Phone screens and laptop parts ordered from Ikeja Computer Village on Fridays.', trust: 'confirmed', source: 'owner note', createdAt: new Date(Date.now() - 2 * 86_400_000).toISOString() },
    { id: 'm_sv2', title: 'Payment policy', body: 'Collect full payment for repairs above ₦20,000 before work begins.', trust: 'confirmed', source: 'owner note', createdAt: new Date(Date.now() - 5 * 86_400_000).toISOString() },
    { id: 'm_sv3', title: 'Peak period', body: 'Screen repairs spike after weekends — Mondays are the busiest day.', trust: 'suggested', source: 'suggestion', createdAt: new Date(Date.now() - 7 * 86_400_000).toISOString() },
  ],
  Wholesale: [
    { id: 'm_wh1', title: 'Main supplier', body: 'Grains and cooking oil purchased directly from Dangote distributors on the 1st of each month.', trust: 'confirmed', source: 'owner note', createdAt: new Date(Date.now() - 2 * 86_400_000).toISOString() },
    { id: 'm_wh2', title: 'Bulk credit rule', body: 'Credit only for market traders with a track record of 3+ clear invoices.', trust: 'confirmed', source: 'owner note', createdAt: new Date(Date.now() - 5 * 86_400_000).toISOString() },
    { id: 'm_wh3', title: 'Seasonal demand', body: 'Rice and sugar move fastest in December and Ramadan — order 2 weeks ahead.', trust: 'suggested', source: 'suggestion', createdAt: new Date(Date.now() - 7 * 86_400_000).toISOString() },
  ],
  Other: [
    { id: 'm_o1', title: 'Preferred supplier', body: 'Main supplier contacted at the start of each month for restocking.', trust: 'confirmed', source: 'owner note', createdAt: new Date(Date.now() - 2 * 86_400_000).toISOString() },
    { id: 'm_o2', title: 'Credit rule', body: 'Only regular customers are given balance — new customers pay upfront.', trust: 'confirmed', source: 'owner note', createdAt: new Date(Date.now() - 5 * 86_400_000).toISOString() },
    { id: 'm_o3', title: 'Busy period', body: 'Sales tend to peak at the end of the month when salaries are paid.', trust: 'suggested', source: 'suggestion', createdAt: new Date(Date.now() - 7 * 86_400_000).toISOString() },
  ],
};

export function getDemoMemoriesForCategory(category?: string): MemoryNote[] {
  return (MEMORIES_BY_CATEGORY[category ?? ''] ?? MEMORIES_BY_CATEGORY['Electronics']!).map(
    (m) => ({ ...m }),
  );
}

/** Backward-compat export — Electronics memories */
export const DEMO_MEMORIES: MemoryNote[] = MEMORIES_BY_CATEGORY['Electronics']!;

export const SEED_SYSTEM_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'n_system_setup',
    kind: 'system',
    title: 'Setup complete',
    body: 'Your business profile setup is complete. Capture a chat to create your first approved record.',
    read: true,
    createdAt: new Date(Date.now() - 86_400_000).toISOString(),
  },
];
