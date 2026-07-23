// @lovable.dev/vite-tanstack-config already includes TanStack Start, React, Tailwind,
// tsconfig paths, and Nitro. Preset is env-driven so one codebase can deploy to Render or Vercel.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    server: { entry: "server" },
  },
  nitro: {
    // Render: NITRO_PRESET=render_com (or node-server)
    // Vercel: NITRO_PRESET=vercel
    preset: process.env.NITRO_PRESET || "node-server",
  },
});
