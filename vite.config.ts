import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Relative asset paths, so the built site works from any folder or host.
  base: './',
  plugins: [react(), tailwindcss()],
  // three.js loads in its own chunk after the page is up; it is big on purpose.
  build: { chunkSizeWarningLimit: 800 },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
