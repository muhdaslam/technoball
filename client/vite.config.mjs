import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const API = process.env.API_URL || 'http://localhost:3070';

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  plugins: [react()],
  build: { outDir: '../dist', emptyOutDir: true },
  server: {
    port: 5173,
    // The Node server owns /api (including the live SSE stream) — proxy it in development.
    proxy: { '/api': { target: API, changeOrigin: true } },
  },
});
