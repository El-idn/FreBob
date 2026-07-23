export const LANGUAGES = [
  { code: 'en' as const, label: 'English' },
  { code: 'pcm' as const, label: 'Nigerian Pidgin' },
  { code: 'yo' as const, label: 'Yoruba' },
  { code: 'ha' as const, label: 'Hausa' },
  { code: 'ig' as const, label: 'Igbo' },
];

export const BUSINESS_CATEGORIES = [
  'Retail / Shop',
  'Fashion & Tailoring',
  'Food & Restaurant',
  'Beauty & Salon',
  'Electronics',
  'Provision Store',
  'Pharmacy',
  'Services',
  'Wholesale',
  'Other',
] as const;

export const CURRENCIES = [
  { code: 'NGN', label: '₦ Naira (NGN)' },
  { code: 'USD', label: '$ US Dollar (USD)' },
  { code: 'GHS', label: '₵ Ghanaian Cedi (GHS)' },
  { code: 'KES', label: 'KSh Kenyan Shilling (KES)' },
] as const;
