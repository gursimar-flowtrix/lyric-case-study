// After both builds: serve Version 2 as dist/v2/index.html, and copy the
// versions page (a floating V1/V2 switch over the live pages) to dist/versions/.
import { copyFileSync, existsSync, mkdirSync, renameSync } from 'node:fs'

if (existsSync('dist/v2/v2.html')) renameSync('dist/v2/v2.html', 'dist/v2/index.html')
mkdirSync('dist/versions', { recursive: true })
copyFileSync('versions/index.html', 'dist/versions/index.html')
