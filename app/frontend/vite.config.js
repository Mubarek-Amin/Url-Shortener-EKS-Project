import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    // Dev-only proxy so the frontend can call the backend with relative paths.
    // In production nginx plays this role, so no backend host is ever hardcoded.
    proxy: {
      '/api': 'http://localhost:8080', // shorten + links
      '/version': 'http://localhost:8080', // build version badge (optional)
    },
  },
})
