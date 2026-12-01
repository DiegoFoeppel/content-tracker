import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const apiTarget = process.env.API_URL ?? "http://localhost:3333";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "src") },
  },
  server: {
    port: 5173,
    // Mesma origem no navegador: o cookie de sessão funciona sem CORS
    proxy: {
      "/api": {
        target: apiTarget,
        rewrite: (url) => url.replace(/^\/api/, ""),
      },
    },
  },
});
