import type {
  Business,
  Customer,
  Order,
  Product,
  User,
} from '@/src/types';

export { SAMPLE_CONVERSATIONS } from '@/src/data/whatsappSamples';

// ─── Shared demo user/business ids ───────────────────────────────────────────

export const DEMO_USER: User = {
  id: 'user_chinedu',
  name: 'Chinedu Okafor',
  email: 'chinedu@frebob.demo',
  language: 'en',
};

export const DEMO_BUSINESS: Business = {
  id: 'biz_chinedu',
  name: 'Chinedu Gadgets',
  category: 'Electronics',
  location: 'Alaba, Lagos',
  currency: 'NGN',
  preferredLanguage: 'en',
  whatsappAccessEnabled: true,
};

// ─── Category-specific seed data ─────────────────────────────────────────────

type SeedBundle = {
  user: User;
  business: Business;
  products: Product[];
  customers: Customer[];
  orders: Order[];
};

function makeOrder(
  id: string,
  customerId: string,
  customerName: string,
  product: Product,
  qty: number,
  paid: number,
): Order {
  const total = product.unitPrice * qty;
  const balance = total - paid;
  return {
    id,
    customerId,
    customerName,
    items: [
      {
        productId: product.id,
        productName: product.name,
        variant: product.variant,
        quantity: qty,
        unitPrice: product.unitPrice,
        lineTotal: total,
      },
    ],
    total,
    amountPaid: paid,
    balance,
    paymentStatus: balance <= 0 ? 'paid' : paid > 0 ? 'partially_paid' : 'unpaid',
    orderStatus: 'reserved',
    source: 'whatsapp',
    createdAt: new Date().toISOString(),
    notes: 'Balance tomorrow',
  };
}

const SEEDS: Record<string, SeedBundle> = {
  'Retail / Shop': (() => {
    const prods: Product[] = [
      { id: 'prod_indomie', name: 'Indomie Noodles 70g', unitPrice: 250, available: 120, reserved: 0, lowStockThreshold: 20 },
      { id: 'prod_milo', name: 'Milo 400g Tin', unitPrice: 3800, available: 30, reserved: 0, lowStockThreshold: 5 },
      { id: 'prod_sardines', name: 'Titus Sardines ×6', unitPrice: 3200, available: 48, reserved: 1, lowStockThreshold: 10 },
      { id: 'prod_ariel', name: 'Ariel Detergent 1kg', unitPrice: 2200, available: 60, reserved: 0, lowStockThreshold: 15 },
    ];
    const custs: Customer[] = [
      { id: 'cust_r1', name: 'Mama Tunde', phone: '0803 200 1100', balanceOwed: 3200 },
      { id: 'cust_r2', name: 'Bisi Adeyemi', phone: '0812 300 4455', balanceOwed: 0 },
      { id: 'cust_r3', name: 'Alhaji Sule', phone: '0701 500 6677', balanceOwed: 0 },
    ];
    return {
      user: { id: 'user_nkechi', name: 'Nkechi Eze', email: 'nkechi@frebob.demo', language: 'en' },
      business: { id: 'biz_nkechi', name: 'Mama Nkechi Supermart', category: 'Retail / Shop', location: 'Surulere, Lagos', currency: 'NGN', preferredLanguage: 'en', whatsappAccessEnabled: true },
      products: prods,
      customers: custs,
      orders: [makeOrder('ord_r1', custs[0]!.id, custs[0]!.name, prods[2]!, 1, 0)],
    };
  })(),

  'Fashion & Tailoring': (() => {
    const prods: Product[] = [
      { id: 'prod_ankara', name: 'Ankara Fabric (per yard)', unitPrice: 1800, available: 80, reserved: 0, lowStockThreshold: 10 },
      { id: 'prod_cotton', name: 'Plain Cotton (3 yards)', unitPrice: 4500, available: 25, reserved: 2, lowStockThreshold: 5 },
      { id: 'prod_lace', name: 'French Lace (per yard)', unitPrice: 6500, available: 15, reserved: 0, lowStockThreshold: 3 },
      { id: 'prod_thread', name: 'Tailoring Thread Set', unitPrice: 1200, available: 40, reserved: 0, lowStockThreshold: 8 },
    ];
    const custs: Customer[] = [
      { id: 'cust_f1', name: 'Funmi Adeola', phone: '0803 111 7788', balanceOwed: 6500 },
      { id: 'cust_f2', name: 'Ngozi Obi', phone: '0812 222 3344', balanceOwed: 0 },
      { id: 'cust_f3', name: 'Halima Musa', phone: '0901 333 5566', balanceOwed: 0 },
    ];
    return {
      user: { id: 'user_bola', name: 'Bola Adeyemi', email: 'bola@frebob.demo', language: 'en' },
      business: { id: 'biz_bola', name: 'Stitches by Bola', category: 'Fashion & Tailoring', location: 'Yaba, Lagos', currency: 'NGN', preferredLanguage: 'en', whatsappAccessEnabled: true },
      products: prods,
      customers: custs,
      orders: [makeOrder('ord_f1', custs[0]!.id, custs[0]!.name, prods[2]!, 1, 0)],
    };
  })(),

  'Food & Restaurant': (() => {
    const prods: Product[] = [
      { id: 'prod_jollof', name: 'Jollof Rice + Chicken', unitPrice: 2500, available: 50, reserved: 0, lowStockThreshold: 10 },
      { id: 'prod_egusi', name: 'Egusi Soup + Eba', unitPrice: 2000, available: 40, reserved: 2, lowStockThreshold: 8 },
      { id: 'prod_pepper', name: 'Pepper Soup (Goat)', unitPrice: 3500, available: 20, reserved: 0, lowStockThreshold: 5 },
      { id: 'prod_puffpuff', name: 'Puff-Puff ×10', unitPrice: 500, available: 100, reserved: 0, lowStockThreshold: 20 },
    ];
    const custs: Customer[] = [
      { id: 'cust_fd1', name: 'Emeka Okafor', phone: '0803 444 2211', balanceOwed: 5000 },
      { id: 'cust_fd2', name: 'Stella Nwachukwu', phone: '0812 555 3322', balanceOwed: 0 },
      { id: 'cust_fd3', name: 'Biodun Alabi', phone: '0701 666 4433', balanceOwed: 0 },
    ];
    return {
      user: { id: 'user_ngozi', name: 'Ngozi Chukwu', email: 'ngozi@frebob.demo', language: 'en' },
      business: { id: 'biz_ngozi', name: 'Mama Put by Ngozi', category: 'Food & Restaurant', location: 'Ikeja, Lagos', currency: 'NGN', preferredLanguage: 'en', whatsappAccessEnabled: true },
      products: prods,
      customers: custs,
      orders: [makeOrder('ord_fd1', custs[0]!.id, custs[0]!.name, prods[0]!, 2, 2500)],
    };
  })(),

  'Beauty & Salon': (() => {
    const prods: Product[] = [
      { id: 'prod_relaxer', name: 'Relaxer Kit (Mild)', unitPrice: 4500, available: 20, reserved: 0, lowStockThreshold: 4 },
      { id: 'prod_wig', name: 'Human Hair Wig 14"', unitPrice: 45000, available: 8, reserved: 1, lowStockThreshold: 2 },
      { id: 'prod_gel', name: 'Gel Nail Set', unitPrice: 8000, available: 12, reserved: 0, lowStockThreshold: 3 },
      { id: 'prod_pedi', name: 'Pedicure Session', unitPrice: 5000, available: 99, reserved: 0, lowStockThreshold: 5 },
    ];
    const custs: Customer[] = [
      { id: 'cust_b1', name: 'Adaeze Nwosu', phone: '0803 777 1122', balanceOwed: 45000 },
      { id: 'cust_b2', name: 'Temi Lawson', phone: '0812 888 2233', balanceOwed: 0 },
      { id: 'cust_b3', name: 'Fatima Abubakar', phone: '0901 999 3344', balanceOwed: 0 },
    ];
    return {
      user: { id: 'user_chisom', name: 'Chisom Eze', email: 'chisom@frebob.demo', language: 'en' },
      business: { id: 'biz_chisom', name: 'Glam Hub by Chisom', category: 'Beauty & Salon', location: 'Lekki, Lagos', currency: 'NGN', preferredLanguage: 'en', whatsappAccessEnabled: true },
      products: prods,
      customers: custs,
      orders: [makeOrder('ord_b1', custs[0]!.id, custs[0]!.name, prods[1]!, 1, 0)],
    };
  })(),

  Electronics: (() => {
    const prods: Product[] = [
      { id: 'prod_a15', name: 'Samsung A15', variant: '128GB', unitPrice: 185000, available: 12, reserved: 0, lowStockThreshold: 4 },
      { id: 'prod_a05', name: 'Samsung A05', variant: '64GB', unitPrice: 115000, available: 8, reserved: 1, lowStockThreshold: 3 },
      { id: 'prod_buds', name: 'Galaxy Buds FE', unitPrice: 75000, available: 3, reserved: 0, lowStockThreshold: 4 },
      { id: 'prod_charger', name: '25W Fast Charger', unitPrice: 12000, available: 25, reserved: 0, lowStockThreshold: 5 },
    ];
    const custs: Customer[] = [
      { id: 'cust_ada', name: 'Ada Okoro', phone: '0803 111 2233', balanceOwed: 0 },
      { id: 'cust_tunde', name: 'Tunde Bello', phone: '0812 444 5566', balanceOwed: 45000 },
      { id: 'cust_amina', name: 'Amina Yusuf', phone: '0901 777 8899', balanceOwed: 0 },
    ];
    return {
      user: DEMO_USER,
      business: DEMO_BUSINESS,
      products: prods,
      customers: custs,
      orders: [makeOrder('ord_seed_1', custs[1]!.id, custs[1]!.name, prods[1]!, 1, 70000)],
    };
  })(),

  'Provision Store': (() => {
    const prods: Product[] = [
      { id: 'prod_goldenmorn', name: 'Golden Morn 1kg', unitPrice: 3200, available: 50, reserved: 0, lowStockThreshold: 10 },
      { id: 'prod_semo', name: 'Semovita 1kg', unitPrice: 1500, available: 80, reserved: 2, lowStockThreshold: 15 },
      { id: 'prod_peak', name: 'Peak Milk 400g', unitPrice: 4800, available: 35, reserved: 0, lowStockThreshold: 8 },
      { id: 'prod_voil', name: 'Vegetable Oil 1L', unitPrice: 2200, available: 60, reserved: 0, lowStockThreshold: 12 },
    ];
    const custs: Customer[] = [
      { id: 'cust_p1', name: 'Mama Emeka', phone: '0803 122 3344', balanceOwed: 6000 },
      { id: 'cust_p2', name: 'Chukwudi Obi', phone: '0812 233 4455', balanceOwed: 0 },
      { id: 'cust_p3', name: 'Adamu Ibrahim', phone: '0701 344 5566', balanceOwed: 0 },
    ];
    return {
      user: { id: 'user_musa', name: 'Musa Aliyu', email: 'musa@frebob.demo', language: 'en' },
      business: { id: 'biz_musa', name: 'Alhaji Musa Stores', category: 'Provision Store', location: 'Kano, Kano State', currency: 'NGN', preferredLanguage: 'en', whatsappAccessEnabled: true },
      products: prods,
      customers: custs,
      orders: [makeOrder('ord_p1', custs[0]!.id, custs[0]!.name, prods[2]!, 1, 0)],
    };
  })(),

  Pharmacy: (() => {
    const prods: Product[] = [
      { id: 'prod_paracet', name: 'Paracetamol 500mg ×12', unitPrice: 350, available: 200, reserved: 0, lowStockThreshold: 30 },
      { id: 'prod_amox', name: 'Amoxicillin 250mg ×21', unitPrice: 1800, available: 80, reserved: 4, lowStockThreshold: 15 },
      { id: 'prod_cetiri', name: 'Cetirizine 10mg ×10', unitPrice: 650, available: 100, reserved: 0, lowStockThreshold: 20 },
      { id: 'prod_vitc', name: 'Vitamin C 1000mg ×30', unitPrice: 2500, available: 60, reserved: 0, lowStockThreshold: 10 },
    ];
    const custs: Customer[] = [
      { id: 'cust_ph1', name: 'Dr. Amaka Nwoke', phone: '0803 500 1122', balanceOwed: 3600 },
      { id: 'cust_ph2', name: 'Kunle Adeyemi', phone: '0812 600 2233', balanceOwed: 0 },
      { id: 'cust_ph3', name: 'Zainab Usman', phone: '0901 700 3344', balanceOwed: 0 },
    ];
    return {
      user: { id: 'user_bright', name: 'Bright Eze', email: 'bright@frebob.demo', language: 'en' },
      business: { id: 'biz_bright', name: 'Bright Health Pharmacy', category: 'Pharmacy', location: 'Abuja, FCT', currency: 'NGN', preferredLanguage: 'en', whatsappAccessEnabled: true },
      products: prods,
      customers: custs,
      orders: [makeOrder('ord_ph1', custs[0]!.id, custs[0]!.name, prods[1]!, 2, 0)],
    };
  })(),

  Services: (() => {
    const prods: Product[] = [
      { id: 'prod_scrnrep', name: 'Phone Screen Repair', unitPrice: 15000, available: 99, reserved: 0, lowStockThreshold: 5 },
      { id: 'prod_ramup', name: 'Laptop RAM Upgrade', unitPrice: 25000, available: 99, reserved: 2, lowStockThreshold: 3 },
      { id: 'prod_datarec', name: 'Data Recovery', unitPrice: 20000, available: 99, reserved: 0, lowStockThreshold: 3 },
      { id: 'prod_swins', name: 'Software Install', unitPrice: 5000, available: 99, reserved: 0, lowStockThreshold: 5 },
    ];
    const custs: Customer[] = [
      { id: 'cust_s1', name: 'Yemi Olatunde', phone: '0803 111 9900', balanceOwed: 25000 },
      { id: 'cust_s2', name: 'Obiora Nze', phone: '0812 222 8811', balanceOwed: 0 },
      { id: 'cust_s3', name: 'Rukayat Bello', phone: '0901 333 7722', balanceOwed: 0 },
    ];
    return {
      user: { id: 'user_emeka', name: 'Emeka Chukwu', email: 'emeka@frebob.demo', language: 'en' },
      business: { id: 'biz_emeka', name: 'Emeka Tech Services', category: 'Services', location: 'Victoria Island, Lagos', currency: 'NGN', preferredLanguage: 'en', whatsappAccessEnabled: true },
      products: prods,
      customers: custs,
      orders: [makeOrder('ord_s1', custs[0]!.id, custs[0]!.name, prods[1]!, 1, 0)],
    };
  })(),

  Wholesale: (() => {
    const prods: Product[] = [
      { id: 'prod_rice50', name: 'Rice 50kg bag', unitPrice: 85000, available: 40, reserved: 0, lowStockThreshold: 5 },
      { id: 'prod_garri25', name: 'Garri (Yellow) 25kg', unitPrice: 18000, available: 60, reserved: 3, lowStockThreshold: 8 },
      { id: 'prod_gnut20', name: 'Groundnut Oil 20L', unitPrice: 32000, available: 25, reserved: 0, lowStockThreshold: 4 },
      { id: 'prod_sugar50', name: 'Sugar 50kg', unitPrice: 62000, available: 20, reserved: 0, lowStockThreshold: 4 },
    ];
    const custs: Customer[] = [
      { id: 'cust_w1', name: 'Iya Oge Market', phone: '0803 700 0011', balanceOwed: 85000 },
      { id: 'cust_w2', name: 'Alhaji Dantata', phone: '0812 800 1122', balanceOwed: 0 },
      { id: 'cust_w3', name: 'Chibuike Traders', phone: '0701 900 2233', balanceOwed: 0 },
    ];
    return {
      user: { id: 'user_hausa', name: 'Umar Abdullahi', email: 'umar@frebob.demo', language: 'en' },
      business: { id: 'biz_hausa', name: 'Hausa Traders Hub', category: 'Wholesale', location: 'Kano, Kano State', currency: 'NGN', preferredLanguage: 'en', whatsappAccessEnabled: true },
      products: prods,
      customers: custs,
      orders: [makeOrder('ord_w1', custs[0]!.id, custs[0]!.name, prods[0]!, 1, 0)],
    };
  })(),

  Other: (() => {
    const prods: Product[] = [
      { id: 'prod_itema', name: 'Item A', unitPrice: 5000, available: 50, reserved: 0, lowStockThreshold: 8 },
      { id: 'prod_itemb', name: 'Item B', unitPrice: 8000, available: 30, reserved: 1, lowStockThreshold: 5 },
      { id: 'prod_itemc', name: 'Item C', unitPrice: 12000, available: 20, reserved: 0, lowStockThreshold: 4 },
      { id: 'prod_itemd', name: 'Item D', unitPrice: 3000, available: 80, reserved: 0, lowStockThreshold: 10 },
    ];
    const custs: Customer[] = [
      { id: 'cust_o1', name: 'Temi Adebayo', phone: '0803 900 1234', balanceOwed: 8000 },
      { id: 'cust_o2', name: 'Segun Oguns', phone: '0812 800 2345', balanceOwed: 0 },
      { id: 'cust_o3', name: 'Amina Lawal', phone: '0901 700 3456', balanceOwed: 0 },
    ];
    return {
      user: { id: 'user_temi', name: 'Temi Adebayo', email: 'temi@frebob.demo', language: 'en' },
      business: { id: 'biz_temi', name: 'Temi Business', category: 'Other', location: 'Lagos, Nigeria', currency: 'NGN', preferredLanguage: 'en', whatsappAccessEnabled: true },
      products: prods,
      customers: custs,
      orders: [makeOrder('ord_o1', custs[0]!.id, custs[0]!.name, prods[1]!, 1, 0)],
    };
  })(),
};

export function getSeedForCategory(category?: string): SeedBundle {
  return SEEDS[category ?? ''] ?? SEEDS['Electronics']!;
}

// ─── Backward-compat named exports (Electronics) ─────────────────────────────

export const SEED_PRODUCTS: Product[] = SEEDS['Electronics']!.products;
export const SEED_CUSTOMERS: Customer[] = SEEDS['Electronics']!.customers;
export const SEED_ORDERS: Order[] = SEEDS['Electronics']!.orders;

export const SMS_SAMPLES = [
  {
    id: 'sms_a15',
    text: 'SOLD 1 SAMSUNG A15 185000 TRANSFER',
    label: 'Sold A15 via transfer',
  },
  {
    id: 'sms_charger',
    text: 'SOLD 3 CHARGER 36000 CASH',
    label: 'Sold 3 chargers cash',
  },
] as const;
