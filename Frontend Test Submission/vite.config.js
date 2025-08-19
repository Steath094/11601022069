import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
   proxy: {
      // Rule for your backend microservice
      '/shorturls': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
      // NEW: Rule for the external logging service
      '/evaluation-service': {
        target: 'http://20.244.56.144',
        changeOrigin: true,
      },
      // Rule for your backend's redirect paths
      '/^[a-zA-Z0-9]{7,}$': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      }
    },
  }
})
