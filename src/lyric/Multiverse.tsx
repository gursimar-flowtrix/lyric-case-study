import { useEffect, useRef, useState } from 'react'
import { motion, useInView, AnimatePresence } from 'framer-motion'

/* "Supply Chain has a Multiverse Problem" poster: a pulse of light runs
   down the single input beam into the prism, then splits and races out
   along all six tubes, which flare at their mouths. Overlay on the still. */

const SRC = { x1: 446, y1: 515, x2: 684, y2: 515 }
const OUT = [
  [1365, 375], [1384, 432], [1400, 486], [1416, 540], [1416, 594], [1416, 648],
]
const FOCUS = [690, 515]

const SHAPES = ['dot', 'sq', 'dia', 'dash'] as const
const SEQ = [ // [at ms, step]
  [150, 1], [700, 2], [930, 3], [1160, 4], [1390, 5], [1650, 6], [2000, 7], [6000, 0],
] as const

/* Headline, after the reference: the first line settles in, then a small
   glyph blinks through dot / square / diamond / dash and opens into the
   italic "Multiverse"; it slips past the word and "Problem" lands. */
function Headline() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.4 })
  const [st, setSt] = useState(0)
  useEffect(() => {
    if (!inView) return
    let ts: number[] = []
    const run = () => {
      ts = SEQ.map(([at, v]) => window.setTimeout(() => setSt(v), at))
      ts.push(window.setTimeout(run, 6500))
    }
    run()
    return () => { ts.forEach(clearTimeout); setSt(0) }
  }, [inView])
  const shape = st >= 2 && st <= 5 ? SHAPES[st - 2] : st === 6 ? 'dot' : null
  const E = [0.22, 1, 0.36, 1] as const
  return (
    <div ref={ref} className="ly-mv-hl" aria-hidden>
      <div className="ly-mv-l1">
        {['Supply', 'Chain', 'has', 'a'].map((w, i) => (
          <motion.span key={w} className={i === 1 || i === 2 ? 'p' : ''} initial={false}
            animate={{ opacity: st >= 1 ? 1 : 0, y: st >= 1 ? '0%' : '35%', filter: st >= 1 ? 'blur(0px)' : 'blur(6px)' }}
            transition={{ duration: 0.45, delay: st >= 1 ? i * 0.07 : 0, ease: E }}>{w}</motion.span>
        ))}
      </div>
      <div className="ly-mv-l2">
        <span className="mv-wrap">
        <motion.span className="mv-word it" initial={false}
          animate={{ clipPath: st >= 6 ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)', opacity: st >= 6 ? 1 : 0 }}
          transition={{ duration: st >= 6 ? 0.5 : 0.3, ease: E }}>Multiverse</motion.span>
        <AnimatePresence>
          {shape && (
            <motion.i key="g" className={`mv-glyph ${shape}`} initial={{ scale: 0, left: '0%' }}
              animate={{ scale: 1, left: st === 6 ? '100%' : '0%' }} exit={{ scale: 0, opacity: 0 }}
              transition={{ duration: st === 6 ? 0.5 : 0.18, ease: E }} />
          )}
        </AnimatePresence>
        </span>
        <motion.span className="mv-word" initial={false}
          animate={{ opacity: st >= 7 ? 1 : 0, x: st >= 7 ? '0%' : '-12%', filter: st >= 7 ? 'blur(0px)' : 'blur(6px)' }}
          transition={{ duration: 0.45, ease: E }}>Problem</motion.span>
      </div>
    </div>
  )
}

export default function Multiverse() {
  return (
    <motion.figure
      className="ly-shot wide ly-mv"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <img src="./img/lyric/s13.webp" alt="Blog covers on a gallery wall: Supply Chain has a Multiverse Problem" loading="lazy" decoding="async" />
      <span className="ly-mv-cover" />
      <Headline />
      <svg viewBox="0 0 1944 1248" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <defs>
          <filter id="mv-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="5" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g filter="url(#mv-glow)" className="ly-mv-fx">
          <line className="ly-mv-in" x1={SRC.x1} y1={SRC.y1} x2={SRC.x2} y2={SRC.y2} pathLength={1} />
          <circle className="ly-mv-core" cx={FOCUS[0]} cy={FOCUS[1]} r="10" />
          {OUT.map(([x, y], i) => (
            <g key={i} style={{ ['--d' as string]: `${i * 0.04}s` }}>
              <line className="ly-mv-out" x1={FOCUS[0]} y1={FOCUS[1]} x2={x} y2={y} pathLength={1} />
              <circle className="ly-mv-ring" cx={x} cy={y} r="12" />
            </g>
          ))}
        </g>
      </svg>
    </motion.figure>
  )
}
