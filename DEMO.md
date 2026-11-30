# FreBob mobile demo script (≈5 minutes)

## Investor / Render prep (do this first)

Free Render sleeps after ~15 minutes idle. **Wake before the room fills:**

```bash
# From mobile/
npm run use:render
npm run wake:render
# expect: ok store=supabase (or memory) — wait and re-run if it times out
```

Or open: `https://frebob-backend.onrender.com/v1/health`

Checklist:

1. Wake API (`wake:render` or health URL) — allow up to ~60s on first hit
2. Confirm Supabase migrations through `011` are applied (create_business + persist_approved_order)
3. Use a real sign-in account **or** Explore Demo for offline sample data
4. Rehearse Capture → Approve once so Gemini/cold-start quirks are behind you

Then start the app:

```bash
npx expo start --clear
```

Use Expo Go (SDK 57+) or web at the Metro URL.

## Optional: local API (daily work)

```bash
# terminal A
cd server && npm run dev

# terminal B
cd mobile && npm run use:local && npx expo start --clear
```

When `EXPO_PUBLIC_API_URL` is set, Capture → Review → Approve hit the API. Explore Demo still works without a backend for UI walkthroughs.

## Walkthrough

1. **Splash** → FreBob branding → **Sign up / Sign in** (Supabase), or **Explore Demo** for sample data only.
2. **Onboarding** (new accounts) → language → business setup → dashboard (server creates business + optional WhatsApp sample seed).
3. **Home** → live metrics after sync (or seed metrics in Explore Demo).
4. **Capture** → WhatsApp simulation → **Samsung A15 partial payment** (flagship demo sample).
5. **Review** → original chat beside fields; confirm 2× A15, ₦370,000 / paid ₦200,000 / balance ₦170,000 → **Approve & save**.
6. **Orders / Stock / Business Memory / Home** → reserved stock up, Ada balance ₦170,000, confirmed memory, notifications refresh.
7. **Customers** → scroll + **Load older** if the API cursor is present; **Reports → Payments** for load-older payments.
8. **Chat** → “Who still owes me?”, “How much money entered today?”, then “Wetin I sell pass today?” (language chips).
9. **Capture → Scan receipt** → Camera, Gallery, or Demo extract → Review → Approve.
10. **Settings** → Reset demo data between rehearsals (Explore Demo).

## Labels to call out

- WhatsApp / SMS paths show **Simulation** — not live WhatsApp Business API.
- Voice button is honest: YarnGPT only when the server has it configured.
- Only **Approve** writes orders, payments, stock, and confirmed business memory.
- Free-tier: no paid observability; cold starts are expected — wake first.
- **Settings → Connection** shows store / Gemini / YarnGPT so you can prove the API is awake mid-demo.
