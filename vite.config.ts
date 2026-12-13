import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base so the build works on any static host (Vercel, GitHub Pages, a USB stick).
export default defineConfig({
  base: './',
  plugins: [react()],
})
