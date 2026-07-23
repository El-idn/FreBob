# FreBob web UI

TanStack Start + Tailwind app (from Lovable). Deploys to **Vercel** with Nitro.

## Run locally

```bash
cd web
cp .env.example .env
# Fill VITE_SUPABASE_URL + VITE_SUPABASE_PUBLISHABLE_KEY (and matching SUPABASE_* for SSR)
npm install
npm run dev
```

Do not commit secrets. `.env` is gitignored.

## Deploy to Vercel

This is the **TanStack Start web app** (not Expo / React Native Web).

1. Import [El-idn/FreBob](https://github.com/El-idn/FreBob) at [vercel.com/new](https://vercel.com/new).
2. **Root Directory must be `web`** (Settings → General → Root Directory).  
   If Root Directory is `.` (repo root), Vercel builds the Expo mobile app and the site returns **404 NOT_FOUND**.
3. Framework preset: **TanStack Start** (`vercel.json`).
4. Clear any custom **Output Directory** override (leave empty / Framework default). A wrong `dist` override also causes 404.
5. Env vars (Production + Preview):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_URL`
   - `SUPABASE_PUBLISHABLE_KEY`
6. Redeploy after changing Root Directory or env.

`vite.config.ts` sets Nitro `preset: "vercel"` so the SSR build targets Vercel Functions (not Cloudflare).

## Relationship to mobile

Design tokens here (`src/styles.css`) are the brand source. The Expo app under `../mobile` uses the same purple/orange system and talks to the FreBob API on Render + Supabase Auth.
