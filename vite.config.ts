import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // `npm run dev:server` in another terminal provides the API, uploads and admin login.
  server: { proxy: { '/api': 'http://localhost:8787', '/uploads': 'http://localhost:8787' } },
  build: { target: 'es2020', chunkSizeWarningLimit: 900 },
});
