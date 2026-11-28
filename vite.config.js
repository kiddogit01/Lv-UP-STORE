import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react()],
  server: { host: '0.0.0.0', port: 5173, allowedHosts: true },
  preview: { host: '0.0.0.0', port: 5173, allowedHosts: true },
  // l'app embarque toutes les pages d'un coup (aucun chargement à la demande) : 1 seul chunk
  build: { chunkSizeWarningLimit: 700 },
})
