import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Backend (Spring Boot) körs på 8080. /api proxas så att frontend och backend
// delar origin under utveckling. host: true gör att appen kan testas från mobilen på samma nätverk.
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
})
