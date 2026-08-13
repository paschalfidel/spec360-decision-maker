import { defineConfig } from "vite";
import react      from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    port: 5174,
    // Proxy /api/* to the backend in local dev — eliminates all CORS issues
    proxy: {
      "/api": {
        target:       "http://localhost:5001",
        changeOrigin: true,
        secure:       false,
      },
    },
  },
  build: {
    outDir: "dist",
  },
});