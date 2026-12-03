import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  // The browser talks to Vite; Vite forwards /api to Express. No CORS setup needed.
  server: { port: 5173, proxy: { '/api': 'http://localhost:3001' } },
});
