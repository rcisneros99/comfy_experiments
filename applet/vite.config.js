import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      // Proxy all /api/runcomfy requests to RunComfy (bypasses CORS!)
      '/api/runcomfy': {
        target: 'https://api.runcomfy.net',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/runcomfy/, '/prod/v1'),
        configure: (proxy, options) => {
          proxy.on('proxyReq', (proxyReq, req, res) => {
            // Add the API key to all proxied requests
            const apiKey = process.env.VITE_RUNCOMFY_API_KEY;
            if (apiKey) {
              proxyReq.setHeader('Authorization', `Bearer ${apiKey}`);
            }
          });
        }
      }
    }
  }
})

