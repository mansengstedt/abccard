import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// Backend (Spring Boot) körs på 8199. /api proxas så att frontend och backend
// delar origin under utveckling. host: true gör att appen kan testas från mobilen på samma nätverk.
// Samma inställningar gäller för `vite preview` (produktionsbygget med service worker, se README "Installera som PWA").
const shared = {
  host: true,
  // Vite svarar bara på kända värdnamn (skydd mot DNS rebinding). Tillåt ngroks domäner så att spelet
  // kan nås via en ngrok-tunnel (se README, "Spela via ngrok"). En inledande punkt matchar alla subdomäner.
  allowedHosts: ['.ngrok-free.dev', '.ngrok-free.app', '.ngrok.dev', '.ngrok.app'],
  proxy: {
    // changeOrigin: false behåller Host-headern (t.ex. 192.168.1.20:5173 när man spelar från mobilen).
    // Med Vites standard för en sträng (changeOrigin: true) ser backend Host=localhost:8199 men
    // Origin=http://192.168.1.20:5173 och nekar alla POST/PUT/DELETE som otillåtna CORS-anrop (403).
    '/api': { target: 'http://localhost:8199', changeOrigin: false },
  },
}

export default defineConfig({
  plugins: [
    react(),
    // PWA: en service worker som cachar appens egna filer (html, js, css, ikoner), så att appen startar snabbt och
    // kan installeras. Spelets data (/api) cachas aldrig: kort, spelare, inloggning och CSRF går alltid till servern.
    // Service workern finns bara i produktionsbygget (`npm run build`), inte i `npm run dev`.
    VitePWA({
      // Ny version hämtas och aktiveras automatiskt efter ett nytt bygge (annars kan den gamla ligga kvar).
      registerType: 'autoUpdate',
      // Manifestet finns redan i public/manifest.webmanifest och länkas från index.html.
      manifest: false,
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,ico,webmanifest}'],
        navigateFallback: '/index.html',
        // /api besvaras aldrig från cachen eller med index.html.
        navigateFallbackDenylist: [/^\/api\//],
        cleanupOutdatedCaches: true,
      },
      devOptions: { enabled: false },
    }),
  ],
  server: { ...shared, port: 5173 },
  preview: { ...shared, port: 4173 },
})
