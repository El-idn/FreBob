# FreBob Mobile

Expo React Native app for FreBob — authenticates with **Supabase**, syncs business data via the FreBob API (local or **Render**).

## Setup

```bash
cd mobile
cp .env.example .env
# Fill EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY
# Keep EXPO_PUBLIC_UI_PREVIEW=0 for real auth
npm install
```

### Local API vs Render (same `main` branch — no env git branches)

Secrets stay in gitignored `.env`. Flip only the API URL:

```bash
# Talk to local server (cd ../server && npm run dev first)
npm run use:local
npx expo start --clear

# Talk to production API
npm run use:render
npx expo start --clear
```

- `use:local` → `http://localhost:4000/v1`
- `use:render` → `https://frebob-backend.onrender.com/v1`
- Optional template: [`.env.local.example`](./.env.local.example) (localhost defaults)

Do **not** commit `.env`. Store builds use Render URLs from [`eas.json`](./eas.json).

**Free Render cold starts:** the production API may sleep after idle. The app uses a 90s timeout and one retry. For heavy Ask Bob testing, use `use:local` with `server` `npm run dev`. Before investor demos: `npm run wake:render` (or hit `/v1/health`). Full script: [`DEMO.md`](./DEMO.md). CI runs `npm run typecheck` on PRs.

## Real account flow

1. **Sign up / Sign in** (Supabase email + password)
2. App calls `POST /v1/auth/bootstrap` on the API with the JWT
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

## Expo web

Browser UI is the same Expo app via React Native Web:

```bash
cd mobile
npm run web
# open http://localhost:8081
```

**Production web** deploys as a Render Static Site (`frebob-web`) — see [`RENDER.md`](./RENDER.md). Before a browser pitch: `npm run wake:demo` (wakes API + prints the web URL).

## Stack

Expo Router · TypeScript · Zustand + AsyncStorage · Supabase Auth · FreBob API on Render · Expo web on Render Static Site · EAS Build
