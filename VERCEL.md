# Vercel (optional)

**Primary web host is Render** — see [`RENDER.md`](./RENDER.md).

This repo still includes [`vercel.json`](./vercel.json) if you ever want a Vercel alternate. Prefer the Render Static Site (`frebob-web`) so the frontend sits next to `frebob-backend` on the same platform.

## If you still deploy to Vercel

1. Import **`El-idn/FreBob`** on Vercel (framework Other; config from `vercel.json`).
2. Set build-time env: `EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, `EXPO_PUBLIC_UI_PREVIEW=0`.
3. Add the Vercel URL to Supabase Auth redirect allow list and to API `CORS_ORIGINS` if not `*`.

Local export:

```bash
npm run export:web
```
