import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base: './' keeps asset paths relative so the build works from any
// URL — GitHub Pages project sites, a subfolder, or a local file.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
