// Konfigurasi Vite: dev 4184, preview 4183, dipublikasikan di motion.evairo.fun
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { port: 4184, host: true },
  preview: {
    port: 4183,
    host: true,
    allowedHosts: [".evairo.fun", "motion.evairo.fun", "localhost"],
  },
});
