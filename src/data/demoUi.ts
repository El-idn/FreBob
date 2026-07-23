/** UI demo fixtures aligned with frebob-ai-buddy mock-data (not live business data). */

import type { AppNotification, MemoryNote } from '@/src/types';

export const DEMO_MEMORIES: MemoryNote[] = [
  {
    id: 'm1',
    title: 'Preferred suppliers',
    body: 'Phone accessories usually restocked from Computer Village on Wednesdays.',
    trust: 'confirmed',
    source: 'owner note',
    createdAt: new Date(Date.now() - 2 * 86_400_000).toISOString(),
  },
  {
    id: 'm2',
    title: 'Customer credit rule',
    body: 'Regulars may take goods on balance if prior payment history is clean.',
    trust: 'confirmed',
    source: 'owner note',
    createdAt: new Date(Date.now() - 5 * 86_400_000).toISOString(),
  },
  {
    id: 'm3',
    title: 'Busy hours',
    body: 'Peak walk-ins Friday evening and Saturday morning.',
    trust: 'suggested',
    source: 'suggestion',
    createdAt: new Date(Date.now() - 7 * 86_400_000).toISOString(),
  },
];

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
