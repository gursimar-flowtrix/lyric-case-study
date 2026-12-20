import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Version 2 (sidebar + chapters): builds after Version 1 into dist/v2,
// served at /v2/ (scripts/finish-build.mjs renames v2.html to index.html).
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { outDir: 'dist/v2', emptyOutDir: true, rollupOptions: { input: 'v2.html' } },
})
