export const LANGUAGES = [
  { code: 'en' as const, label: 'English', voice: true as const },
  { code: 'pcm' as const, label: 'Nigerian Pidgin', voice: false as const },
  { code: 'yo' as const, label: 'Yoruba', voice: true as const },
  { code: 'ha' as const, label: 'Hausa', voice: true as const },
  { code: 'ig' as const, label: 'Igbo', voice: true as const },
];

/** Languages YarnGPT TTS supports in FreBob (Pidgin is text-only). */
export const YARNGPT_VOICE_LANGS = LANGUAGES.filter((l) => l.voice).map((l) => l.code);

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
