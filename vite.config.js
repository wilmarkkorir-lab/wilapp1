import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://weblite.alwaysdata.net',
        changeOrigin: true,
      },
      '/ws': {
        target: 'https://weblite.alwaysdata.net',
        changeOrigin: true,
        ws: true,
      },
    },
  },
})
