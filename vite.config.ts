import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

const backend = process.env.VMS_DEV_BACKEND ?? 'http://127.0.0.1:8000'
if (!/^http:\/\/(localhost|127\.0\.0\.1):[0-9]{1,5}$/.test(backend)) {
  throw new Error('VMS_DEV_BACKEND must be a local HTTP origin with a port')
}

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: {
    proxy: {
      '/health/': { target: backend, changeOrigin: true },
      '/api/': { target: backend, changeOrigin: false },
    },
  },
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
plugins: [react(), tailwindcss()],
})
