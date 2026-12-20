# Lyric case study — Flowtrix

How Flowtrix designed and built the website for Lyric, the AI-first supply chain platform.

React 18 + TypeScript + Vite + framer-motion. Two layouts of the same case study, like the Dolfin site:

| Path | Layout | Entry |
| --- | --- | --- |
| `/` | Version 1: project column that folds into a rail, gallery rows | `index.html` → `src/lyric/mainV2.tsx` |
| `/v2/` | Version 2: hero, chapter sidebar, media grid | `v2.html` → `src/lyric/main.tsx` |
| `/versions/` | Both, with a floating V1/V2 switch | `versions/index.html` |

```bash
npm install
npm run dev      # local dev server
npm run build    # builds / and /v2/ into dist/, then copies /versions/
```

Hosting: Vercel (`vercel.json`): every push to `main` deploys. Search engines and AI crawlers are kept out: no-index meta tags and an `X-Robots-Tag` header on every file, `robots.txt` and `ai.txt` disallow everything, and requests from known AI crawlers are redirected to a page that does not exist.
