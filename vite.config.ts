// Konfigurasi Vite: dev 4184, preview 4183, dipublikasikan di motion.evairo.fun.
// /api diproxy ke motion-studio-api (4185) supaya satu origin, tanpa CORS.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const target = "http://127.0.0.1:4185";

export default defineConfig({
  plugins: [react()],
  server: { port: 4184, host: true, proxy: { "/api": { target, changeOrigin: true } } },
  preview: {
    port: 4183,
    host: true,
    allowedHosts: [".evairo.fun", "motion.evairo.fun", "localhost"],
    proxy: { "/api": { target, changeOrigin: true } },
  },
});
