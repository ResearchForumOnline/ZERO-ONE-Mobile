import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "./",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "logo.png", "icons/*.png", "offline.html"],
      manifest: {
        name: "ZERO ONE",
        short_name: "ZERO ONE",
        description: "Private mobile command center for OpenZero, ZeroThink, ZMail and CallChat.",
        theme_color: "#07090f",
        background_color: "#05070b",
        display: "standalone",
        orientation: "portrait-primary",
        start_url: "./",
        scope: "./",
        categories: ["productivity", "utilities"],
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "icons/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        navigateFallback: "index.html",
        globPatterns: ["**/*.{js,css,html,svg,png,ico,webp,woff2}"],
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.mode === "navigate",
            handler: "NetworkFirst",
            options: {
              cacheName: "zero-one-pages",
              networkTimeoutSeconds: 4,
              plugins: [
                {
                  handlerDidError: async () => Response.redirect("./offline.html", 302),
                },
              ],
            },
          },
        ],
      },
    }),
  ],
  server: { host: "127.0.0.1", port: 5174 },
  build: { outDir: "dist", sourcemap: false },
});
