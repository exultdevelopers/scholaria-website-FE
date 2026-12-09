import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // three.js (the hero jigsaw) is a deliberate, separately loaded ~525 kB chunk; don't warn about it
    chunkSizeWarningLimit: 600,
  },
})
