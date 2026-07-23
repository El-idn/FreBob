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

1. Push this `web/` repo to GitHub (e.g. `El-idn/FreBob_Web`).
2. Import the repo at [vercel.com/new](https://vercel.com/new).
3. Framework preset should be **TanStack Start** (`vercel.json` sets this).
4. Add environment variables (Production + Preview):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_URL`
   - `SUPABASE_PUBLISHABLE_KEY`
5. Deploy.

Or from this folder with the CLI:

```bash
npx vercel login
npx vercel link
npx vercel env add VITE_SUPABASE_URL
npx vercel env add VITE_SUPABASE_PUBLISHABLE_KEY
npx vercel env add SUPABASE_URL
npx vercel env add SUPABASE_PUBLISHABLE_KEY
npx vercel --prod
```

## Relationship to mobile

Design tokens here (`src/styles.css`) are the brand source. The Expo app under `../mobile` uses the same purple/orange system and talks to the FreBob API on Render + Supabase Auth.
