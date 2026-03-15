import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite' // <--- 1. Import Tailwind

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(), // <--- 2. Add Plugin here
  ],
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8080', // Connects to Spring Boot Backend
        changeOrigin: true,
        secure: false,
      },
    },
  },
})