# Lyric case study — Flowtrix

How Flowtrix designed and built the website for Lyric, the AI-first supply chain platform.

React 18 + TypeScript + Vite + framer-motion. Entry: `index.html` → `src/lyric/main.tsx`.

```bash
npm install
npm run dev      # local dev server
npm run build    # production build into dist/
```

Hosting: pushes to `main` deploy to GitHub Pages (`.github/workflows/pages.yml`). `vercel.json` is included too, so the repo can also be imported into Vercel as is.
