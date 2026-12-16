import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // The server-rendering bundle includes its dependencies so the server needs nothing else installed.
  ssr: { noExternal: true },
  server: {
    port: 5173,
    // In development, API calls, uploads and SEO files are proxied to the Express server.
    proxy: {
      '/site-api': 'http://localhost:5000',
      '/site-uploads': 'http://localhost:5000',
      '/sitemap.xml': 'http://localhost:5000',
      '/robots.txt': 'http://localhost:5000',
      // Solutions page previews: these apps only allow iframes from their own site, so in
      // development fetch them through localhost and drop the headers that block framing.
      '^/(billing|one)/': {
        target: 'https://unizova.com',
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on('proxyRes', (res) => {
            delete res.headers['x-frame-options'];
            delete res.headers['content-security-policy'];
          });
        },
      },
    },
  },
});
