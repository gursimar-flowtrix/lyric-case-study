/// <reference types="vite/client" />
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

/* s06a, after the user's icon-grid reference: Lyric's own interface icons
   (taken from lyric.tech) on a black field. Every moment one cell rolls
   its icon out and the next one in, with a brief plum glint, so the sheet
   feels alive without any one icon shouting. */

const RAW = import.meta.glob('./icons/*.svg', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>
const ICONS = Object.keys(RAW).sort().map((k) => RAW[k].replace(/\swidth="\d+"\sheight="\d+"/, ''))
const COLS = 6
const ROWS = 7
const EASE = [0.76, 0, 0.24, 1] as const

export function IconField({ cols = COLS, rows = ROWS }: { cols?: number; rows?: number }) {
  const CELLS = cols * rows
  const [map, setMap] = useState(() => Array.from({ length: CELLS }, (_, k) => (k * 5 + Math.floor(k / cols) * 4 + ((k * k) % 3)) % ICONS.length))
  const [hot, setHot] = useState(-1)
  useEffect(() => {
    const t = setInterval(() => {
      const c = Math.floor(Math.random() * CELLS)
      setHot(c)
      setMap((m) => m.map((v, k) => (k === c ? (v + 1 + Math.floor(Math.random() * (ICONS.length - 1))) % ICONS.length : v)))
    }, 420)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="ly-icons-grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
        {map.map((ic, k) => (
          <span key={k} className={`ly-icons-cell${k === hot ? ' hot' : ''}`}>
            <AnimatePresence initial={false}>
              <motion.i
                key={ic}
                initial={{ y: '110%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                exit={{ y: '-110%', opacity: 0 }}
                transition={{ duration: 0.55, ease: EASE }}
                dangerouslySetInnerHTML={{ __html: ICONS[ic] }}
              />
            </AnimatePresence>
          </span>
        ))}
      </div>
  )
}

export default function IconGrid() {
  return (
    <motion.figure
      className="ly-shot tall ly-icons"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Lyric interface icon set"
    >
      <IconField />
    </motion.figure>
  )
}
