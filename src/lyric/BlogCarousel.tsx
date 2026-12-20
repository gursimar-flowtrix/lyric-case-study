import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

/* s07b, redone after the "Shades of Motto" carousel reference: the centre
   card sits flat, its neighbours turn away in perspective, and the deck
   advances on its own. Covers: two from Figma, two Lyric whitepapers. */

const COVERS = [
  { src: 'blog-1', alt: 'Our Dream is to Make Every Supply Chain AI-First' },
  { src: 'blog-2', alt: 'A New Era in Supply Chain Design' },
  { src: 'blog-3', alt: 'Why Optimization Needs Simulation' },
  { src: 'blog-4', alt: 'Composability: The LEGO Principle' },
]
const N = COVERS.length
const img = (n: string) => `./img/lyric/${n}.webp`
const EASE = [0.65, 0, 0.35, 1] as const

export default function BlogCarousel() {
  const [i, setI] = useState(0)
  /* a cursor drives the deck: it glides onto "next", the button floods with
     plum (Lyric's own hover), it clicks, then drifts off and the fill drains */
  const [phase, setPhase] = useState<'away' | 'over' | 'press'>('away')
  useEffect(() => {
    const ts: ReturnType<typeof setTimeout>[] = []
    const run = () => {
      ts.push(setTimeout(() => setPhase('over'), 500))
      ts.push(setTimeout(() => { setPhase('press'); setI((v) => (v + 1) % N) }, 1350))
      ts.push(setTimeout(() => setPhase('over'), 1500))
      ts.push(setTimeout(() => setPhase('away'), 2300))
    }
    run()
    const loop = setInterval(run, 3400)
    return () => { clearInterval(loop); ts.forEach(clearTimeout) }
  }, [])
  const on = phase !== 'away'
  return (
    <motion.figure
      className="ly-shot tall ly-deck"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Lyric blog and whitepaper covers"
    >
      <p className="ly-deck-title">Lyric Insights</p>
      <div className="ly-deck-stage">
        {COVERS.map((c, k) => {
          let d = (k - i + N) % N
          if (d > N / 2) d -= N
          const a = Math.abs(d)
          return (
            <motion.div
              key={c.src}
              className="ly-deck-card"
              initial={false}
              animate={{
                x: `${d * 68}%`,
                rotateY: d * 52,
                scale: 1 - a * 0.04,
                opacity: a > 1 ? 0 : 1,
                filter: `brightness(${1 - a * 0.35})`,
              }}
              style={{ zIndex: 10 - a }}
              transition={{ duration: 0.8, ease: EASE }}
            >
              <img src={img(c.src)} alt={c.alt} loading="lazy" decoding="async" />
            </motion.div>
          )
        })}
      </div>
      <div className="ly-deck-nav" aria-hidden>
        <span className="ly-deck-btn prev">
          <Arrow dir={-1} />
        </span>
        <span className="ly-deck-btn next">
          <motion.span
            className="ly-deck-fill"
            initial={false}
            animate={{ clipPath: on ? 'circle(150% at 30% 80%)' : 'circle(0% at 100% 40%)' }}
            transition={{ duration: on ? 0.5 : 0.45, ease: EASE }}
          />
          <span className="ly-deck-arrow">
            <motion.span
              key={on ? 'in' : 'out'}
              initial={on ? { x: '-140%' } : false}
              animate={{ x: '0%' }}
              transition={{ duration: 0.45, delay: on ? 0.12 : 0, ease: EASE }}
            >
              <Arrow dir={1} />
            </motion.span>
          </span>
        </span>
        <motion.svg
          className="ly-deck-cursor"
          viewBox="0 0 24 24"
          initial={false}
          animate={{ left: on ? '78%' : '128%', top: on ? '62%' : '70%', scale: phase === 'press' ? 0.82 : 1 }}
          transition={{ duration: phase === 'press' ? 0.12 : 0.6, ease: EASE }}
        >
          <path d="M5 3l13.5 8.6-6.2 1.2 3.7 6.9-2.5 1.3-3.7-6.9-4.8 3.9z" fill="#fff" stroke="#111" strokeWidth="1.3" strokeLinejoin="round" />
        </motion.svg>
      </div>
    </motion.figure>
  )
}

function Arrow({ dir }: { dir: 1 | -1 }) {
  return (
    <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ transform: dir < 0 ? 'scaleX(-1)' : undefined }}>
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  )
}
