import type {
  Business,
  Customer,
  Order,
  Product,
  User,
} from '@/src/types';

export { SAMPLE_CONVERSATIONS } from '@/src/data/whatsappSamples';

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

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'prod_a15',
    name: 'Samsung A15',
    variant: '128GB',
    unitPrice: 185000,
    available: 12,
    reserved: 0,
    lowStockThreshold: 4,
  },
  {
    id: 'prod_a05',
    name: 'Samsung A05',
    variant: '64GB',
    unitPrice: 115000,
    available: 8,
    reserved: 1,
    lowStockThreshold: 3,
  },
  {
    id: 'prod_buds',
    name: 'Galaxy Buds FE',
    unitPrice: 75000,
    available: 3,
    reserved: 0,
    lowStockThreshold: 4,
  },
  {
    id: 'prod_charger',
    name: '25W Fast Charger',
    unitPrice: 12000,
    available: 25,
    reserved: 0,
    lowStockThreshold: 5,
  },
];

export const SEED_CUSTOMERS: Customer[] = [
  { id: 'cust_ada', name: 'Ada Okoro', phone: '0803 111 2233', balanceOwed: 0 },
  { id: 'cust_tunde', name: 'Tunde Bello', phone: '0812 444 5566', balanceOwed: 45000 },
  { id: 'cust_amina', name: 'Amina Yusuf', phone: '0901 777 8899', balanceOwed: 0 },
];

export const SEED_ORDERS: Order[] = [
  {
    id: 'ord_seed_1',
    customerId: 'cust_tunde',
    customerName: 'Tunde Bello',
    items: [
      {
        productId: 'prod_a05',
        productName: 'Samsung A05',
        variant: '64GB',
        quantity: 1,
        unitPrice: 115000,
        lineTotal: 115000,
      },
    ],
    total: 115000,
    amountPaid: 70000,
    balance: 45000,
    paymentStatus: 'partially_paid',
    orderStatus: 'reserved',
    source: 'whatsapp',
    createdAt: new Date().toISOString(),
    notes: 'Balance tomorrow',
  },
];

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

