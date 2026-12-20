import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The Lyric case study: index.html → src/lyric/main.tsx. Relative base so the
// build works from any path (Vercel root, GitHub Pages /lyric-case-study/).
export default defineConfig({
  base: './',
  plugins: [react()],
})
