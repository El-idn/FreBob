# Deploying FreBob from this repo

## Mobile (Expo)

EAS Build — see `eas.json` and `README.md`.

## Web (TanStack Start) on Render

Use root [`render.yaml`](./render.yaml) (Blueprint) or create a Web Service with:

- **Root Directory:** `web`
- **Build:** `npm install && npm run build`
- **Start:** `npm start`
- **Env:** `NITRO_PRESET=render_com`, `NODE_VERSION=20`, plus link your **existing Environment Group** (see `fromGroup` in `render.yaml` / `web/README.md`)

Do **not** leave Root Directory as `.` — that is the Expo app and will not serve the web UI.

## Web on Vercel (optional)

Root Directory `web`, Framework TanStack Start, `NITRO_PRESET=vercel`. See `web/README.md`.
