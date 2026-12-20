import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { IconField } from './IconGrid'

/* s07b: Lyric's interface kit in one tile, split 60/40. Above, the icon
   sheet (icons taken from lyric.tech) keeps rolling. Below, Lyric's own
   buttons with the hover they use on lyric.tech: the face breaks into
   pixels that flip to plum at random, and dissolve back on the way out.
   A cursor visits each button in turn. */

const PX_COLS = 16
const PX_ROWS = 4
const EASE = [0.76, 0, 0.24, 1] as const

function PixelButton({ label, variant, hot }: { label: string; variant: 'solid' | 'outline'; hot: boolean }) {
  /* each pixel gets its own random delay, fixed per button */
  const delays = useMemo(() => Array.from({ length: PX_COLS * PX_ROWS }, () => Math.random() * 0.32), [])
  return (
    <span className={`ly-ui-btn ${variant}${hot ? ' hot' : ''}`}>
      <span className="ly-ui-px" style={{ gridTemplateColumns: `repeat(${PX_COLS}, 1fr)` }} aria-hidden>
        {delays.map((d, k) => (
          <span key={k} style={{ opacity: hot ? 1 : 0, transitionDelay: `${d}s` }} />
        ))}
      </span>
      <span className="ly-ui-label">{label}</span>
    </span>
  )
}

const STOPS = [
  { left: '30%', top: '58%' }, // on "Book a Demo"
  { left: '50%', top: '96%' }, // resting below
  { left: '74%', top: '58%' }, // on "Explore the Platform"
  { left: '50%', top: '96%' },
]

export default function LyricUI() {
  const [s, setS] = useState(0)
  useEffect(() => {
    const t = setTimeout(() => setS((v) => (v + 1) % STOPS.length), s % 2 === 0 ? 1900 : 900)
    return () => clearTimeout(t)
  }, [s])
  /* the cursor needs ~0.6s to arrive, so the button lights a moment later */
  const [hot, setHot] = useState(-1)
  useEffect(() => {
    if (s % 2) { setHot(-1); return }
    const t = setTimeout(() => setHot(s / 2), 520)
    return () => clearTimeout(t)
  }, [s])

  return (
    <motion.figure
      className="ly-shot tall ly-ui"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Lyric interface kit: icon set and buttons with Lyric's pixel hover"
    >
      <div className="ly-ui-top">
        <IconField cols={6} rows={5} />
      </div>
      <div className="ly-ui-bottom">
        <div className="ly-ui-row">
          <PixelButton label="Book a Demo" variant="solid" hot={hot === 0} />
          <PixelButton label="Explore the Platform" variant="outline" hot={hot === 1} />
        </div>
        <motion.svg
          className="ly-ui-cursor"
          viewBox="0 0 24 24"
          initial={false}
          animate={STOPS[s]}
          transition={{ duration: 0.6, ease: EASE }}
          aria-hidden
        >
          <path d="M5 3l13.5 8.6-6.2 1.2 3.7 6.9-2.5 1.3-3.7-6.9-4.8 3.9z" fill="#fff" stroke="#111" strokeWidth="1.3" strokeLinejoin="round" />
        </motion.svg>
      </div>
    </motion.figure>
  )
}
