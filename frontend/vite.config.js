import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

const ALLOWED_NGROK_HOSTS = ['.ngrok-free.app', '.ngrok-free.dev', '.ngrok.io', '.ngrok.app']

const BACKEND_PROXY = {
  '/api': {
    target: 'http://127.0.0.1:8000',
    changeOrigin: true,
  },
  '/storage': {
    target: 'http://127.0.0.1:8000',
    changeOrigin: true,
  },
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    allowedHosts: ALLOWED_NGROK_HOSTS,
    proxy: BACKEND_PROXY,
  },
  preview: {
    port: 5173,
    allowedHosts: ALLOWED_NGROK_HOSTS,
    proxy: BACKEND_PROXY,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('lucide-react')) return 'icons-vendor'
            if (id.includes('axios')) return 'http-vendor'
            return 'react-vendor'
          }
        },
      },
    },
  },
})
