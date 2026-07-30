# Deploy Expo web on Vercel

This repo is the FreBob **Expo** app (mobile + React Native Web). There is no separate TanStack web app.

## Local web

```bash
npm run web
# http://localhost:8081
```



## Production export (what Vercel runs)

[`app.json`](app.json) uses `expo.web.output: "single"` (SPA) so dynamic routes work without `generateStaticParams`.

```bash
npm run export:web
# → dist/
```

[`vercel.json`](vercel.json) sets:

| Setting | Value |
| --- | --- |
| Build command | `npx expo export -p web` |
| Output directory | `dist` |
| Framework | Other (`null`) |
| Rewrites | `/:path*` → `/` (SPA deep links) |

## Connect GitHub → Vercel

1. Import **`El-idn/FreBob`** on [vercel.com](https://vercel.com) (repo root = this Expo app).
2. Framework preset: **Other** (config comes from `vercel.json`).
3. Add environment variables for **Production** and **Preview**:

| Variable | Example |
| --- | --- |
| `EXPO_PUBLIC_API_URL` | `https://frebob-backend.onrender.com/v1` |
| `EXPO_PUBLIC_SUPABASE_URL` | `https://….supabase.co` |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | anon public key |
| `EXPO_PUBLIC_UI_PREVIEW` | `0` |

Do **not** commit `.env`. Use Vercel Project Settings → Environment Variables (same values as `.env.example` / EAS).

4. Deploy. Open the `*.vercel.app` URL.

### CLI (optional)

```bash
npx vercel
npx vercel --prod
```

## After first deploy

### Supabase Auth URLs

In Supabase → **Authentication → URL configuration**:

- **Site URL**: your production Vercel URL (e.g. `https://frebob.vercel.app`)
- **Redirect allow list**: production URL and, if you use previews, `https://*-….vercel.app` / your preview pattern

Needed for sign-in / reset-password in the browser.

### Render API CORS

If `CORS_ORIGINS` on Render is not `*`, add your Vercel origin(s), e.g.:

```text
https://your-app.vercel.app,https://your-app-git-main-….vercel.app
```

If production already allows `*`, no change is required.

## Smoke checks

- Login or Explore Demo loads.
- Dashboard sync reaches Render without CORS errors.
- Refresh on a deep path (e.g. `/settings`) does not 404.
- Ask Bob works when Gemini credits are healthy.

## Mobile (EAS)

Android/iOS builds remain via EAS — see `eas.json` and `README.md`.
