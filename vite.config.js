/* global process */
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  define: {
    // Demo-game loader: on for Vercel preview builds and local dev, off in production.
    'import.meta.env.VITE_DEMO_DATA': JSON.stringify(process.env.VERCEL_ENV !== 'production'),
  },
})
