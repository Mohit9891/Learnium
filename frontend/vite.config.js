import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Dev-only: `/api` is proxied to the API so the site also works when opened
// from a phone on the same Wi-Fi (e.g. http://192.168.x.x:5173). The Origin
// header is dropped so the API's CORS allow-list doesn't reject the LAN
// address. Production builds don't use this (they call VITE_API_BASE_URL).
const API_TARGET = process.env.DEV_API_PROXY || 'https://learnium-wxsl.onrender.com'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: API_TARGET,
        changeOrigin: true,
        secure: true,
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq) => proxyReq.removeHeader('origin'))
        },
      },
    },
  },
})
