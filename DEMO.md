# FreBob mobile demo script (≈5 minutes)

Run from `mobile/`:

```bash
npx expo start
```

Use Expo Go (SDK 57+) or a web browser at the Metro URL. If Expo Go says incompatible, update the app from the Play Store / App Store.

## Optional: FreBob API

1. Start the server (`cd server && npm run dev`) or use your Render URL.
2. Copy `mobile/.env.example` → `mobile/.env` and set:

```bash
EXPO_PUBLIC_API_URL=http://localhost:4000/v1
```

For a physical device, use your machine LAN IP instead of `localhost`.
Restart Expo with cache clear: `npx expo start -c`.

When set, Capture → Review → Approve hit the API (`X-Demo-Mode: 1`). Leave unset for the on-device Zustand mock.

## Walkthrough

1. **Splash** → FreBob branding, then sign in (`chinedu@frebob.demo` / any password) or **Explore Demo**.
2. **Onboarding** → pick a language → business setup (phone, currency, optional starter products / inventory notes) → Open dashboard.
3. **Home** → note seed metrics, notification badge from live low-stock / balances.
4. **Capture** → WhatsApp simulation → **Samsung A15 partial payment** (flagship).
5. **Review** → original chat beside fields; confirm 2× A15, ₦370,000 / paid ₦200,000 / balance ₦170,000 → **Approve & save**.
6. **Orders / Stock / Business Memory / Home** → reserved stock up, Ada balance ₦170,000, confirmed memory note created, notifications refresh.
7. **Chat** → “Who still owes me?”, “How much money entered today?”, then “Wetin I sell pass today?” (language chips).
8. **Capture → Scan receipt** → Camera, Gallery, or Demo extract → Review → Approve (scan converts only after approve).
9. **Settings** → Reset demo data between rehearsals.

## Labels to call out

- WhatsApp / SMS paths show **Simulation** — not live WhatsApp Business API.
- Voice button is honest: YarnGPT not claimed yet.
- Only **Approve** writes orders, payments, stock, and confirmed business memory.
