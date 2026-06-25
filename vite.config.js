import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite serves the frontend; Netlify (via `netlify dev`) proxies /api/* to the
// serverless functions. The local proxy below is a convenience so `npm run vite`
// alone can also reach functions if they're served on :8888.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8888',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
