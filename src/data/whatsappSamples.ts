import type { ExtractedFields, SampleConversation } from '@/src/types';
import { BUSINESS_CATEGORIES } from '@/src/data/constants';

type Category = (typeof BUSINESS_CATEGORIES)[number];

function fields(partial: ExtractedFields): ExtractedFields {
  return partial;
}

/** All simulated WhatsApp chats, tagged by onboarding categories. */
export const WHATSAPP_SAMPLES: SampleConversation[] = [
  // —— Electronics ——
  {
    id: 'sample_flagship',
    title: 'Samsung A15 partial payment',
    language: 'pcm',
    preview: 'Keep two A15… transfer ₦200,000',
    categories: ['Electronics', 'Retail / Shop'],
    messages: [
      'Customer: Oga, you get Samsung A15 128GB?',
      'Seller: Yes, na ₦185,000.',
      'Customer: Keep two for me. I don transfer ₦200,000. I go balance you this evening.',
    ],
    extraction: fields({
      eventType: 'Reservation / sale order',
      customerName: 'Ada Okoro',
      productName: 'Samsung A15',
      variant: '128GB',
      quantity: 2,
      unitPrice: 185000,
      total: 370000,
      amountPaid: 200000,
      balance: 170000,
      paymentStatus: 'partially_paid',
      orderStatus: 'reserved',
      paymentMethod: 'transfer',
      uncertainFields: [],
    }),
  },
  {
    id: 'sample_full_pay',
    title: 'Galaxy Buds full cash',
    language: 'en',
    preview: 'Buds FE, cash now',
    categories: ['Electronics'],
    messages: [
      'Customer: Do you have Galaxy Buds FE?',
      'Seller: Yes, ₦75,000.',
      'Customer: Okay, I will pay cash now. One piece.',
    ],
    extraction: fields({
      eventType: 'Sale',
      customerName: 'Walk-in customer',
      productName: 'Galaxy Buds FE',
      quantity: 1,
      unitPrice: 75000,
      total: 75000,
      amountPaid: 75000,
      balance: 0,
      paymentStatus: 'paid',
      orderStatus: 'confirmed',
      paymentMethod: 'cash',
      uncertainFields: ['customerName'],
    }),
  },
  {
    id: 'sample_missing',
    title: 'Unclear charger order',
    language: 'en',
    preview: 'Keep charger… how many?',
    categories: ['Electronics'],
    messages: [
      'Customer: Abeg keep charger for me.',
      'Seller: 25W Fast Charger, ₦12,000. How many?',
      'Customer: I go tell you later. I don send small money.',
    ],
    extraction: fields({
      eventType: 'Reservation',
      customerName: 'Unknown',
      productName: '25W Fast Charger',
      quantity: 1,
      unitPrice: 12000,
      total: 12000,
      amountPaid: 0,
      balance: 12000,
      paymentStatus: 'unpaid',
      orderStatus: 'enquiry',
      paymentMethod: 'transfer',
      uncertainFields: ['customerName', 'quantity', 'amountPaid'],
    }),
  },
  {
    id: 'sample_yoruba',
    title: 'Yoruba phone enquiry',
    language: 'yo',
    preview: 'Ṣe o ní Samsung A05?',
    categories: ['Electronics'],
    messages: [
      'Customer: Ṣe o ní Samsung A05 64GB?',
      'Seller: Bẹẹni, owó rẹ jẹ ₦115,000.',
      'Customer: Jọwọ fi kan pamọ fún mi. Mo ti san ₦50,000.',
    ],
    extraction: fields({
      eventType: 'Reservation',
      customerName: 'Amina Yusuf',
      productName: 'Samsung A05',
      variant: '64GB',
      quantity: 1,
      unitPrice: 115000,
      total: 115000,
      amountPaid: 50000,
      balance: 65000,
      paymentStatus: 'partially_paid',
      orderStatus: 'reserved',
      paymentMethod: 'transfer',
      uncertainFields: [],
    }),
  },

  // —— Retail / Shop ——
  {
    id: 'wa_retail_bag',
    title: 'School bag deposit',
    language: 'pcm',
    preview: 'Keep bag… transfer ₦5,000',
    categories: ['Retail / Shop', 'Other'],
    messages: [
      'Customer: Una get school bag wey strong?',
      'Seller: Yes, big one na ₦18,000.',
      'Customer: Keep one. I don transfer ₦5,000 deposit.',
    ],
    extraction: fields({
      eventType: 'Reservation',
      customerName: 'Chidi Eze',
      productName: 'School bag',
      quantity: 1,
      unitPrice: 18000,
      total: 18000,
      amountPaid: 5000,
      balance: 13000,
      paymentStatus: 'partially_paid',
      orderStatus: 'reserved',
      paymentMethod: 'transfer',
      uncertainFields: [],
    }),
  },
  {
    id: 'wa_retail_umbrella',
    title: 'Umbrella cash sale',
    language: 'en',
    preview: 'Two umbrellas, cash',
    categories: ['Retail / Shop'],
    messages: [
      'Customer: How much is the big umbrella?',
      'Seller: ₦4,500 each.',
      'Customer: Give me two. Paying cash now.',
    ],
    extraction: fields({
      eventType: 'Sale',
      customerName: 'Walk-in customer',
      productName: 'Umbrella',
      quantity: 2,
      unitPrice: 4500,
      total: 9000,
      amountPaid: 9000,
      balance: 0,
      paymentStatus: 'paid',
      orderStatus: 'confirmed',
      paymentMethod: 'cash',
      uncertainFields: ['customerName'],
    }),
  },

  // —— Fashion & Tailoring ——
  {
    id: 'wa_fashion_ankara',
    title: 'Ankara dress order',
    language: 'pcm',
    preview: 'Sew ankara… ₦25k deposit',
    categories: ['Fashion & Tailoring'],
    messages: [
      'Customer: Sister, you fit sew ankara gown for me?',
      'Seller: Yes. Complete sew na ₦45,000.',
      'Customer: Okay start am. I go bring fabric tomorrow. I don pay ₦25,000.',
    ],
    extraction: fields({
      eventType: 'Tailoring order',
      customerName: 'Ngozi Ade',
      productName: 'Ankara gown',
      quantity: 1,
      unitPrice: 45000,
      total: 45000,
      amountPaid: 25000,
      balance: 20000,
      paymentStatus: 'partially_paid',
      orderStatus: 'reserved',
      paymentMethod: 'transfer',
      uncertainFields: [],
    }),
  },
  {
    id: 'wa_fashion_suit',
    title: 'Suit measurement',
    language: 'en',
    preview: 'Native suit, pay later',
    categories: ['Fashion & Tailoring'],
    messages: [
      'Customer: I need a senator suit for next Saturday.',
      'Seller: Fabric and sew is ₦85,000. Come for measurement.',
      'Customer: I will come Friday. No deposit yet.',
    ],
    extraction: fields({
      eventType: 'Enquiry',
      customerName: 'Tunde Bello',
      productName: 'Senator suit',
      quantity: 1,
      unitPrice: 85000,
      total: 85000,
      amountPaid: 0,
      balance: 85000,
      paymentStatus: 'unpaid',
      orderStatus: 'enquiry',
      paymentMethod: 'other',
      uncertainFields: ['amountPaid'],
    }),
  },

  // —— Food & Restaurant ——
  {
    id: 'wa_food_jollof',
    title: 'Jollof party pack',
    language: 'pcm',
    preview: '10 packs jollof… transfer',
    categories: ['Food & Restaurant'],
    messages: [
      'Customer: Abeg I need 10 packs jollof rice for office.',
      'Seller: One pack na ₦2,500. Total ₦25,000.',
      'Customer: Okay. I go transfer now. Deliver by 1pm.',
    ],
    extraction: fields({
      eventType: 'Food order',
      customerName: 'Office Admin',
      productName: 'Jollof rice pack',
      quantity: 10,
      unitPrice: 2500,
      total: 25000,
      amountPaid: 25000,
      balance: 0,
      paymentStatus: 'paid',
      orderStatus: 'confirmed',
      paymentMethod: 'transfer',
      uncertainFields: [],
    }),
  },
  {
    id: 'wa_food_suya',
    title: 'Suya evening order',
    language: 'en',
    preview: 'Large suya, POS',
    categories: ['Food & Restaurant'],
    messages: [
      'Customer: Do you still have large suya?',
      'Seller: Yes, ₦8,000 for large.',
      'Customer: Send one. I will pay POS when I arrive.',
    ],
    extraction: fields({
      eventType: 'Food order',
      customerName: 'Walk-in customer',
      productName: 'Large suya',
      quantity: 1,
      unitPrice: 8000,
      total: 8000,
      amountPaid: 0,
      balance: 8000,
      paymentStatus: 'unpaid',
      orderStatus: 'reserved',
      paymentMethod: 'pos',
      uncertainFields: ['customerName'],
    }),
  },

  // —— Beauty & Salon ——
  {
    id: 'wa_beauty_braids',
    title: 'Knotless braids booking',
    language: 'pcm',
    preview: 'Book braids… ₦15k deposit',
    categories: ['Beauty & Salon'],
    messages: [
      'Customer: How much for knotless braids?',
      'Seller: Small size na ₦35,000. Weekend slots dey.',
      'Customer: Book me Saturday 11am. I don send ₦15,000.',
    ],
    extraction: fields({
      eventType: 'Appointment',
      customerName: 'Blessing Okafor',
      productName: 'Knotless braids',
      quantity: 1,
      unitPrice: 35000,
      total: 35000,
      amountPaid: 15000,
      balance: 20000,
      paymentStatus: 'partially_paid',
      orderStatus: 'reserved',
      paymentMethod: 'transfer',
      uncertainFields: [],
    }),
  },
  {
    id: 'wa_beauty_manicure',
    title: 'Manicure walk-in',
    language: 'en',
    preview: 'Gel manicure, cash',
    categories: ['Beauty & Salon'],
    messages: [
      'Customer: Are you free for gel manicure now?',
      'Seller: Yes, ₦7,000.',
      'Customer: Coming now. Cash payment.',
    ],
    extraction: fields({
      eventType: 'Service',
      customerName: 'Walk-in customer',
      productName: 'Gel manicure',
      quantity: 1,
      unitPrice: 7000,
      total: 7000,
      amountPaid: 7000,
      balance: 0,
      paymentStatus: 'paid',
      orderStatus: 'confirmed',
      paymentMethod: 'cash',
      uncertainFields: ['customerName'],
    }),
  },

  // —— Provision Store ——
  {
    id: 'wa_prov_rice',
    title: 'Rice and oil order',
    language: 'pcm',
    preview: '2 bags rice + oil',
    categories: ['Provision Store', 'Wholesale'],
    messages: [
      'Customer: How much for Mama Gold rice 50kg?',
      'Seller: ₦78,000. Groundnut oil 5L na ₦12,500.',
      'Customer: Give me 2 bags rice and 1 oil. I go transfer full.',
    ],
    extraction: fields({
      eventType: 'Sale',
      customerName: 'Ifeanyi Okoro',
      productName: 'Mama Gold rice 50kg',
      quantity: 2,
      unitPrice: 78000,
      total: 168500,
      amountPaid: 168500,
      balance: 0,
      paymentStatus: 'paid',
      orderStatus: 'confirmed',
      paymentMethod: 'transfer',
      uncertainFields: [],
    }),
  },
  {
    id: 'wa_prov_noodles',
    title: 'Indomie carton',
    language: 'en',
    preview: '1 carton Indomie, cash',
    categories: ['Provision Store'],
    messages: [
      'Customer: Do you have Indomie chicken carton?',
      'Seller: Yes, ₦9,800 per carton.',
      'Customer: One carton please. Paying cash.',
    ],
    extraction: fields({
      eventType: 'Sale',
      customerName: 'Walk-in customer',
      productName: 'Indomie chicken carton',
      quantity: 1,
      unitPrice: 9800,
      total: 9800,
      amountPaid: 9800,
      balance: 0,
      paymentStatus: 'paid',
      orderStatus: 'confirmed',
      paymentMethod: 'cash',
      uncertainFields: ['customerName'],
    }),
  },

  // —— Pharmacy ——
  {
    id: 'wa_pharm_malaria',
    title: 'Malaria pack',
    language: 'en',
    preview: 'Coartem + ORS',
    categories: ['Pharmacy'],
    messages: [
      'Customer: I need Coartem for adult and ORS.',
      'Seller: Coartem ₦3,200, ORS ₦500. Total ₦3,700.',
      'Customer: Okay transfer now. Please pack well.',
    ],
    extraction: fields({
      eventType: 'Sale',
      customerName: 'Mrs. Hassan',
      productName: 'Coartem adult pack',
      quantity: 1,
      unitPrice: 3700,
      total: 3700,
      amountPaid: 3700,
      balance: 0,
      paymentStatus: 'paid',
      orderStatus: 'confirmed',
      paymentMethod: 'transfer',
      uncertainFields: [],
    }),
  },
  {
    id: 'wa_pharm_paracetamol',
    title: 'Paracetamol bulk',
    language: 'pcm',
    preview: '3 packs paracetamol',
    categories: ['Pharmacy'],
    messages: [
      'Customer: Paracetamol 500mg still dey?',
      'Seller: Yes, ₦800 per pack.',
      'Customer: Give me 3 packs. Cash.',
    ],
    extraction: fields({
      eventType: 'Sale',
      customerName: 'Walk-in customer',
      productName: 'Paracetamol 500mg',
      quantity: 3,
      unitPrice: 800,
      total: 2400,
      amountPaid: 2400,
      balance: 0,
      paymentStatus: 'paid',
      orderStatus: 'confirmed',
      paymentMethod: 'cash',
      uncertainFields: ['customerName'],
    }),
  },

  // —— Services ——
  {
    id: 'wa_svc_laundry',
    title: 'Laundry pickup',
    language: 'en',
    preview: 'Wash and iron, ₦6,000',
    categories: ['Services'],
    messages: [
      'Customer: Can you pick up laundry today?',
      'Seller: Yes. Wash and iron for 5 shirts is ₦6,000.',
      'Customer: Okay. Pay on delivery with transfer.',
    ],
    extraction: fields({
      eventType: 'Service order',
      customerName: 'Kemi Balogun',
      productName: 'Wash and iron (5 shirts)',
      quantity: 1,
      unitPrice: 6000,
      total: 6000,
      amountPaid: 0,
      balance: 6000,
      paymentStatus: 'unpaid',
      orderStatus: 'reserved',
      paymentMethod: 'transfer',
      uncertainFields: [],
    }),
  },
  {
    id: 'wa_svc_phonefix',
    title: 'Phone screen repair',
    language: 'pcm',
    preview: 'Screen repair deposit',
    categories: ['Services', 'Electronics'],
    messages: [
      'Customer: My screen crack. Una fit fix am?',
      'Seller: Yes, A15 screen na ₦28,000. 2 days work.',
      'Customer: Start am. I go pay ₦10,000 now.',
    ],
    extraction: fields({
      eventType: 'Repair order',
      customerName: 'Emeka Nwosu',
      productName: 'A15 screen replacement',
      quantity: 1,
      unitPrice: 28000,
      total: 28000,
      amountPaid: 10000,
      balance: 18000,
      paymentStatus: 'partially_paid',
      orderStatus: 'reserved',
      paymentMethod: 'transfer',
      uncertainFields: [],
    }),
  },

  // —— Wholesale ——
  {
    id: 'wa_wholesale_drinks',
    title: 'Soft drinks carton',
    language: 'en',
    preview: '20 cartons Coke',
    categories: ['Wholesale', 'Provision Store'],
    messages: [
      'Customer: Wholesale price for Coke 50cl carton?',
      'Seller: ₦4,200 per carton if you take 20+.',
      'Customer: Give me 20 cartons. Transfer today.',
    ],
    extraction: fields({
      eventType: 'Wholesale sale',
      customerName: 'City Mart',
      productName: 'Coke 50cl carton',
      quantity: 20,
      unitPrice: 4200,
      total: 84000,
      amountPaid: 84000,
      balance: 0,
      paymentStatus: 'paid',
      orderStatus: 'confirmed',
      paymentMethod: 'transfer',
      uncertainFields: [],
    }),
  },
  {
    id: 'wa_wholesale_detergent',
    title: 'Detergent bale',
    language: 'pcm',
    preview: '5 bales detergent',
    categories: ['Wholesale'],
    messages: [
      'Customer: How much for Waw detergent bale?',
      'Seller: ₦22,500 wholesale.',
      'Customer: I go collect 5 bales tomorrow. Part payment ₦50,000.',
    ],
    extraction: fields({
      eventType: 'Wholesale sale',
      customerName: 'Grace Stores',
      productName: 'Waw detergent bale',
      quantity: 5,
      unitPrice: 22500,
      total: 112500,
      amountPaid: 50000,
      balance: 62500,
      paymentStatus: 'partially_paid',
      orderStatus: 'reserved',
      paymentMethod: 'transfer',
      uncertainFields: [],
    }),
  },

  // —— Other ——
  {
    id: 'wa_other_generic',
    title: 'General booking',
    language: 'en',
    preview: 'Hold item, pay later',
    categories: ['Other'],
    messages: [
      'Customer: Can you hold that item for me until Friday?',
      'Seller: Yes. Price is ₦15,000.',
      'Customer: Thanks. I will pay when I come.',
    ],
    extraction: fields({
      eventType: 'Reservation',
      customerName: 'Customer',
      productName: 'Reserved item',
      quantity: 1,
      unitPrice: 15000,
      total: 15000,
      amountPaid: 0,
      balance: 15000,
      paymentStatus: 'unpaid',
      orderStatus: 'reserved',
      paymentMethod: 'other',
      uncertainFields: ['customerName', 'productName'],
    }),
  },
];

/** Backward-compatible alias used by mock extract / demos. */
export const SAMPLE_CONVERSATIONS = WHATSAPP_SAMPLES;

const CATEGORY_KEYWORDS: Array<{ match: RegExp; category: Category }> = [
  { match: /electron/i, category: 'Electronics' },
  { match: /fashion|tailor|cloth/i, category: 'Fashion & Tailoring' },
  { match: /food|restaurant|cater/i, category: 'Food & Restaurant' },
  { match: /beauty|salon|spa/i, category: 'Beauty & Salon' },
  { match: /provision|grocery/i, category: 'Provision Store' },
  { match: /pharm|drug|chemist/i, category: 'Pharmacy' },
  { match: /service|repair|laundry/i, category: 'Services' },
  { match: /wholesale|distributor/i, category: 'Wholesale' },
  { match: /retail|shop/i, category: 'Retail / Shop' },
];

export function resolveBusinessCategory(category?: string): Category | undefined {
  if (!category?.trim()) return undefined;
  const exact = BUSINESS_CATEGORIES.find((c) => c === category);
  if (exact) return exact;
  for (const row of CATEGORY_KEYWORDS) {
    if (row.match.test(category)) return row.category;
  }
  return 'Other';
}

export function getWhatsappSamplesForBusiness(category?: string): SampleConversation[] {
  const resolved = resolveBusinessCategory(category);
  if (!resolved) {
    return WHATSAPP_SAMPLES.filter((s) => s.categories?.includes('Electronics')).slice(0, 3);
  }
  const matched = WHATSAPP_SAMPLES.filter((s) => s.categories?.includes(resolved));
  if (matched.length) return matched;
  return WHATSAPP_SAMPLES.filter((s) => s.categories?.includes('Other'));
}

export function findWhatsappSample(sampleId: string): SampleConversation | undefined {
  return WHATSAPP_SAMPLES.find((s) => s.id === sampleId);
}

/** Server-known fixture IDs (optional sampleId on API). */
export const SERVER_SAMPLE_IDS = new Set([
  'sample_flagship',
  'sample_full_pay',
  'sample_missing',
  'sample_yoruba',
]);
