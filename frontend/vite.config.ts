import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Backend (Spring Boot) körs på 8199. /api proxas så att frontend och backend
// delar origin under utveckling. host: true gör att appen kan testas från mobilen på samma nätverk.
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    // Vite svarar bara på kända värdnamn (skydd mot DNS rebinding). Tillåt ngroks domäner så att spelet
    // kan nås via en ngrok-tunnel (se README, "Spela via ngrok"). En inledande punkt matchar alla subdomäner.
    allowedHosts: ['.ngrok-free.dev', '.ngrok-free.app', '.ngrok.dev', '.ngrok.app'],
    proxy: {
      // changeOrigin: false behåller Host-headern (t.ex. 192.168.1.20:5173 när man spelar från mobilen).
      // Med Vites standard för en sträng (changeOrigin: true) ser backend Host=localhost:8199 men
      // Origin=http://192.168.1.20:5173 och nekar alla POST/PUT/DELETE som otillåtna CORS-anrop (403).
      '/api': { target: 'http://localhost:8199', changeOrigin: false },
    },
  },
})
