import { useEffect, useRef, useState } from 'react'
import { motion, useInView, AnimatePresence } from 'framer-motion'

/* Speaker card stack on the Lyric blue grid: the front card drops away,
   the stack steps forward, and a new card settles in at the back. */

const CARDS = [
  { n: 'Amit Jhunjhunwala', r: 'Chief Information Officer', c: 'FIVE BELOW' },
  { n: 'Yan Gao', r: 'Supply Chain Planning Manager', c: 'NIAGARA BOTTLING' },
  { n: 'Ekta Chopra', r: 'Chief Technology & AI Officer', c: 'e.l.f. BEAUTY' },
  { n: 'Armand Frigo', r: 'Senior Director, End-to-End Planning', c: 'fairlife' },
]
const N = CARDS.length
const SCALE = [1, 0.929, 0.868, 0.797, 0.74]
const lvl = (l: number) => ({
  y: `${-7.34 * l}%`, scale: SCALE[l], opacity: l > 3 ? 0 : 1,
  zIndex: 10 - l,
})

export default function SpeakerStack() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { amount: 0.35 })
  const [i, setI] = useState(0)
  useEffect(() => {
    if (!inView) return
    const t = setInterval(() => setI((v) => v + 1), 2200)
    return () => clearInterval(t)
  }, [inView])
  const shown = [0, 1, 2, 3].map((l) => i + l)
  return (
    <motion.figure
      ref={ref}
      className="ly-shot tall ly-spk"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <AnimatePresence initial={false}>
        {shown.map((abs, l) => {
          const c = CARDS[abs % N]
          return (
            <motion.div key={abs} className="ly-spk-card"
              initial={lvl(4)} animate={lvl(l)}
              exit={{ y: '70%', opacity: [1, 1, 0], scale: 1.04, zIndex: 11, transition: { duration: 0.6, ease: [0.55, 0, 0.75, 0.2] } }}
              transition={{ duration: 0.65, ease: [0.65, 0, 0.35, 1] }}
            >
              <img src={`./img/lyric/spk/${abs % N}.webp`} alt={l === 0 ? `Speaker card: ${c.n}, ${c.r}, ${c.c}` : ''} />
              <motion.i className="ly-spk-veil" initial={{ opacity: 1 }} animate={{ opacity: l === 0 ? 0 : 1 }} transition={{ duration: 0.5 }}
                style={{ background: ['#1b1b1b', '#262626', '#222222', '#1e1e1e', '#1b1b1b'][l] }} />
              <div className="ly-spk-info">
                <b>{c.n}</b>
                <span>{c.r}</span>
                <span>{c.c}</span>
              </div>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </motion.figure>
  )
}
