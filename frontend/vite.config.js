import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  // en développement, Vite renvoie l'API et les WebSockets vers le backend
  // (même origine pour le navigateur : pas besoin de CORS)
  server: {
    proxy: {
      '/api': 'http://localhost:8888',
      '/socket.io': { target: 'http://localhost:8888', ws: true },
    },
  },
})
