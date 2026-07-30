/** Product tour steps — keep in sync with GuidedTour UI. */
export const TOUR_STEPS = [
  {
    title: 'Home',
    body: 'See today’s sales, outstanding balances, stock alerts and shortcuts. Numbers update after you approve captures.',
    href: '/(app)/dashboard' as const,
  },
  {
    title: 'Capture a record',
    body: 'Paste a WhatsApp or SMS chat (simulation), scan a receipt, or enter a quick sale. FreBob extracts fields — nothing is saved until you review and approve.',
    href: '/(app)/add-record' as const,
  },
  {
    title: 'Inventory',
    body: 'Approved sales reserve or reduce stock here. Watch low-stock alerts and add products so FreBob can track what you sell.',
    href: '/(app)/inventory' as const,
  },
  {
    title: 'Ask Bob',
    body: 'Chat in English, Pidgin, Yoruba, Hausa or Igbo. Bob only answers from approved business records — he does not invent sales or balances.',
    href: '/(app)/ai-assistant' as const,
  },
  {
    title: 'Reports',
    body: 'Review sales, payments, orders and customers from your saved records. Use this for a quick daily or weekly picture of the business.',
    href: '/(app)/reports' as const,
  },
] as const;

export const TOUR_STEP_COUNT = TOUR_STEPS.length;
