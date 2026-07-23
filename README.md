# FreBob Mobile

Expo React Native app for FreBob — authenticates with **Supabase**, syncs business data via the **Render** API.

## Setup

```bash
cd mobile
cp .env.example .env
# Fill EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY
# EXPO_PUBLIC_API_URL should point at Render: …/v1
# Keep EXPO_PUBLIC_UI_PREVIEW=0 for real auth
npm install
npx expo start --clear
```

## Real account flow

1. **Sign up / Sign in** (Supabase email + password)
2. App calls `POST /v1/auth/bootstrap` on Render with the JWT
3. If no business yet → **onboarding** (language → business setup + WhatsApp access)
4. `POST /v1/auth/businesses` creates the business; granting WhatsApp access **seeds sample orders/customers/stock/conversations** on the server
5. `syncFromApi` loads that data onto the dashboard

**Explore Demo** on the login screen is an optional hatch (sample data + `X-Demo-Mode`). It is not persisted across cold starts.

## Android build (EAS)

Requires an [Expo](https://expo.dev) account. From `mobile/` (repo root on GitHub):

```bash
npx eas-cli login
npx eas-cli build:configure
# Bake Supabase keys into the cloud build (not committed in git):
npx eas-cli env:create --name EXPO_PUBLIC_SUPABASE_URL --value "https://….supabase.co" --environment preview --visibility sensitive
npx eas-cli env:create --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "eyJ…" --environment preview --visibility sensitive
npm run build:preview
```

`eas.json` already sets `EXPO_PUBLIC_API_URL` (Render) and `EXPO_PUBLIC_UI_PREVIEW=0`. Preview builds produce an installable **APK**.

## Web on Render

The TanStack web UI lives in [`web/`](./web). Deploy via Blueprint ([`render.yaml`](./render.yaml)) or a Web Service with **Root Directory `web`**, `NITRO_PRESET=render_com`, and Supabase env vars. Details: [`web/README.md`](./web/README.md).

Vercel remains optional (set `NITRO_PRESET=vercel` there).

## Stack

Expo Router · TypeScript · Zustand + AsyncStorage · Supabase Auth · FreBob API on Render · EAS Build · Web on Render/Vercel
