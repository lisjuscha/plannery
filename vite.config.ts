import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'node:path'

// base must match the GitHub Pages repo name for correct asset paths.
const base = '/plannery/'

export default defineConfig({
  base,
  define: {
    // Build-Zeitstempel für die Versionsanzeige in den Einstellungen.
    __BUILD__: JSON.stringify(new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC'),
  },
  resolve: {
    alias: { '@': path.resolve(__dirname, 'src') },
  },
  build: {
    rollupOptions: {
      output: {
        // Keep Firebase in its own stable chunk so it stays cached across app updates.
        manualChunks: {
          firebase: ['firebase/app', 'firebase/auth', 'firebase/firestore'],
        },
      },
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['icons/favicon.svg'],
      manifest: {
        id: base,
        name: 'Plannery Atelier',
        short_name: 'Plannery',
        description: 'Dein ästhetischer digitaler All-in-one-Planner.',
        theme_color: '#F4F1EC',
        background_color: '#F4F1EC',
        display: 'standalone',
        orientation: 'portrait',
        start_url: base,
        scope: base,
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: `${base}index.html`,
        // Firestore/Google traffic must never be served from the SW cache.
        navigateFallbackDenylist: [/^\/__/, /firestore\.googleapis\.com/, /identitytoolkit/],
      },
      devOptions: { enabled: false },
    }),
  ],
})
