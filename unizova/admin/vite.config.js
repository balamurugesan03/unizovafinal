import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Served at /site-admin by the Express server (and in development).
  base: '/site-admin/',
  server: {
    port: 5174,
    proxy: {
      '/site-api': 'http://localhost:5000',
      '/site-uploads': 'http://localhost:5000',
      '/images': 'http://localhost:5000',
    },
  },
});
