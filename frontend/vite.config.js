import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg"],
      manifest: {
        name: "Личный менеджер",
        short_name: "Менеджер",
        description: "Задачи, привычки, заметки и финансы",
        theme_color: "#fafafa",
        background_color: "#fafafa",
        display: "standalone",
        start_url: "/",
        icons: [{ src: "/favicon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
      },
    }),
  ],
  server: {
    port: 5173,
    proxy: {
      "/auth": { target: "http://localhost:4000", changeOrigin: true },
      "/tasks": { target: "http://localhost:4000", changeOrigin: true },
      "/habits": { target: "http://localhost:4000", changeOrigin: true },
      "/notes": { target: "http://localhost:4000", changeOrigin: true },
      "/finance": { target: "http://localhost:4000", changeOrigin: true },
      "/health": { target: "http://localhost:4000", changeOrigin: true },
    },
  },
});
