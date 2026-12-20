import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Version 1 (the folding project column + gallery rows) builds to dist/.
// Version 2 (sidebar + chapters) builds to dist/v2/ with vite.v2.config.ts.
// Relative base so the build works from any path (Vercel root, GitHub Pages /lyric-case-study/).
export default defineConfig({
  base: './',
  plugins: [react()],
})
