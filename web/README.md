# FreBob web UI

TanStack Start + Tailwind app (from Lovable). Deploys to **Render** (Node + Nitro) or **Vercel**.

## Run locally

```bash
cd web
cp .env.example .env
# Fill VITE_SUPABASE_URL + VITE_SUPABASE_PUBLISHABLE_KEY (and matching SUPABASE_* for SSR)
npm install
npm run dev
```

Do not commit secrets. `.env` is gitignored.

## Deploy to Render (recommended for SSR Node)

This is the **TanStack Start web app** (not Expo / React Native Web).

### Option A — Blueprint (`render.yaml` at FreBob repo root)

1. In Render: **New → Blueprint** → select [El-idn/FreBob](https://github.com/El-idn/FreBob).
2. Creates `frebob-web` with Root Directory `web`, `NITRO_PRESET=render_com`.
3. Env secrets come from your **existing Environment Group** (`fromGroup: frebob` in `render.yaml`).  
   If your group has a different name, change that line to match.  
   The group should include at least:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_URL`
   - `SUPABASE_PUBLISHABLE_KEY`  
   You can also attach the group in the dashboard: **Environment → Link Environment Group**.
4. Deploy and open the Render URL.

### Option B — Manual Web Service

| Setting | Value |
|--------|--------|
| Repo | `El-idn/FreBob` |
| Root Directory | `web` |
| Runtime | Node |
| Build | `npm install && npm run build` |
| Start | `npm start` (`node .output/server/index.mjs`) |
| `NITRO_PRESET` | `render_com` |
| `NODE_VERSION` | `20` |

`vite.config.ts` uses `process.env.NITRO_PRESET || "node-server"` so Render gets a Node server under `.output/server/`.

### CORS (API)

If the browser calls the FreBob API on Render, add the web origin to the API service `CORS_ORIGINS` (comma-separated), e.g. `https://frebob-web.onrender.com`.

## Deploy to Vercel (optional)

1. Import [El-idn/FreBob](https://github.com/El-idn/FreBob) at [vercel.com/new](https://vercel.com/new).
2. **Root Directory must be `web`**.
3. Framework: **TanStack Start**; set env `NITRO_PRESET=vercel`.
4. Same Supabase env vars as above.
5. Clear any custom Output Directory override.

## Relationship to mobile

Design tokens here (`src/styles.css`) are the brand source. The Expo app uses the same purple/orange system and talks to the FreBob API on Render + Supabase Auth.
