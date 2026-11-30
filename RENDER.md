# Deploy Expo web on Render

**Render is the primary host** for FreBob browser UI. This repo (`El-idn/FreBob`) is the Expo app (mobile + React Native Web). The API stays on a separate service: `frebob-backend` (`El-idn/FreBob_Backend`).

## Local web

```bash
npm run web
# http://localhost:8081
```



## Production export

[`app.json`](app.json) uses `expo.web.output: "single"` (SPA) so dynamic routes work without `generateStaticParams`.

```bash
npm run export:web
# → dist/
```

[`render.yaml`](render.yaml) defines Static Site **`frebob-web`**:

| Setting | Value |
| --- | --- |
| Runtime | `static` |
| Build command | `npm ci && npx expo export -p web` |
| Publish directory | `dist` |
| SPA rewrite | `/*` → `/index.html` |

`EXPO_PUBLIC_*` variables are baked in at **build** time (same as mobile EAS). They must be set on the Render service before/during the build.

## Connect GitHub → Render

1. Open [Render Dashboard](https://dashboard.render.com) → **New** → **Blueprint** (or **Static Site**).
2. Connect **`El-idn/FreBob`** (repo root = this Expo app).
3. Apply Blueprint from `render.yaml`, or create a Static Site manually with the table above.
4. Set environment variables (Blueprint leaves Supabase as sync:false — fill in the dashboard):

| Variable | Value |
| --- | --- |
| `EXPO_PUBLIC_API_URL` | `https://frebob-backend.onrender.com/v1` |
| `EXPO_PUBLIC_SUPABASE_URL` | `https://….supabase.co` |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | anon public key |
| `EXPO_PUBLIC_UI_PREVIEW` | `0` |

5. Deploy. Open the URL Render assigns (typically `https://frebob-web.onrender.com`).

## After first deploy

### Supabase Auth URLs

In Supabase → **Authentication → URL configuration**:

- **Site URL**: `https://frebob-web.onrender.com` (or your custom domain)
- **Redirect allow list**: same production URL (plus any preview URLs if you enable them)

Needed for sign-in / reset-password in the browser.

### API CORS (`frebob-backend`)

If `CORS_ORIGINS` on the API is not `*`, add the web origin:

```text
https://frebob-web.onrender.com
```

Default API code allows `*` when unset — then no change is required.

## Investor / browser pitch (wake first)

Free API sleeps after idle. Before opening the static site:

```bash
cd mobile
npm run wake:demo
# wakes https://frebob-backend.onrender.com/v1/health
# prints https://frebob-web.onrender.com (+ override via FREBOB_WEB_URL)
```

Then open the web URL, sign in or Explore Demo, and confirm **Settings → Connection** shows Gemini / YarnGPT.

## Smoke checks

- Login or Explore Demo loads.
- Dashboard sync reaches `frebob-backend` without CORS errors.
- Refresh on a deep path (e.g. `/settings`) does not 404.
- Ask Bob works when Gemini credits are healthy.
- Speaker plays YarnGPT on web (not Pidgin); mic voice notes remain mobile-only.

## Mobile (EAS)

Android/iOS builds remain via EAS — see `eas.json` and `README.md`.

## Optional: Vercel

[`vercel.json`](vercel.json) remains for an alternate host. Prefer Render; see `VERCEL.md` only if you intentionally deploy there instead.
