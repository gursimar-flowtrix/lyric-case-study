import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

/* s10a, redone on Figma pPV6RlOnbIKeIiU2nTQKH7 12:2109: the corridor's lit
   panel swipes up through the Lyric palette, and the gloss of the ceiling
   and floor reflects each colour. */

const COLOURS = [
  { name: 'Violet', hex: '#735385' },
  { name: 'Plum 80', hex: '#8F759D' },
  { name: 'Plum 60', hex: '#9D87AA' },
  { name: 'Plum 40', hex: '#B9A9C2' },
  { name: 'Black', hex: '#0D0D0D' },
]
const N = COLOURS.length

function Panel({ i }: { i: number }) {
  const c = COLOURS[i]
  return (
    <AnimatePresence initial={false}>
      <motion.div
        key={i}
        className="ly-pal-swatch"
        style={{ background: c.hex, color: i === 3 ? '#2b1838' : '#fff', zIndex: 1 }}
        initial={{ y: '100%' }}
        animate={{ y: '0%' }}
        exit={{ y: '-35%', zIndex: 0 }}
        transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
      >
        <span className="ly-pal-hex">{c.hex}</span>
        <span className="ly-pal-name">{c.name}</span>
      </motion.div>
    </AnimatePresence>
  )
}

export default function PaletteCorridor() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % N), 1700)
    return () => clearInterval(t)
  }, [])
  return (
    <motion.figure
      className="ly-shot tall ly-pal"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <img src="./img/lyric/corridor.webp" alt="Colour palette: Violet, Plum tints and Black, shown on a lit panel" loading="lazy" decoding="async" />
      {/* the panel's light tints every glossy surface it reaches */}
      <motion.div className="ly-pal-tint" aria-hidden animate={{ backgroundColor: COLOURS[i].hex }} transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }} />
      {/* the panel's glow mirrored on each glossy side wall */}
      {(['l', 'r'] as const).map((side) => (
        <motion.div key={side} className={`ly-pal-wall ${side}`} aria-hidden animate={{ backgroundColor: COLOURS[i].hex }} transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }} />
      ))}
      <div className="ly-pal-refl ceil" aria-hidden><Panel i={i} /></div>
      <div className="ly-pal-refl floor" aria-hidden><Panel i={i} /></div>
      <div className="ly-pal-panel"><Panel i={i} /></div>
    </motion.figure>
  )
}
