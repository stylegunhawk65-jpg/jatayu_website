import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'url'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      'react-is': fileURLToPath(new URL('./src/shims/react-is.js', import.meta.url)),
      'es-toolkit/compat/get': fileURLToPath(new URL('./src/shims/es-toolkit-get.js', import.meta.url)),
    },
  },
  optimizeDeps: {
    exclude: ['recharts', 'react-is'],
  },
  build: {
    minify: 'terser',
  },
})
