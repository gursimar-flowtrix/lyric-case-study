import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'

/* Empower Chicago "Why attend?" cards (Figma 16:789) in the Hands-On
   Learning frame (16:882). Like the Hex conversion slide: each card slides
   up from below and lands on the last one, which tucks in as a tab. */

const CARDS = [
  { t: 'Thought Leadership', d: 'Hear from keynote speakers who offer a clear perspective on where supply chains are headed.' },
  { t: 'Inspiring Perspectives', d: 'Learn how real teams are improving planning, modeling, and execution to adapt faster.' },
  { t: 'Hands-On Learning', d: 'Build practical skills you can apply immediately, with pre-event expert-led training designed around real workflows.' },
  { t: 'Community & Connection', d: 'Learn from practitioners tackling real-world supply chain challenges.' },
]
const N = CARDS.length
const TAB = 13.5 // % of frame height each tucked card keeps visible
const STEP = 1700

export default function WhyStack() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { amount: 0.35 })
  const [s, setS] = useState(0)
  useEffect(() => {
    if (!inView) return
    const t = setInterval(() => setS((v) => (v + 1) % (N + 2)), STEP)
    return () => clearInterval(t)
  }, [inView])
  const shown = Math.min(s, N - 1) // index of front card; s === N+1 resets
  return (
    <figure ref={ref} className="ly-shot tall ly-why">
      <i className="ly-why-gl ly-why-h1" /><i className="ly-why-gl ly-why-h2" />
      <i className="ly-why-gl ly-why-v1" /><i className="ly-why-gl ly-why-v2" />
      {CARDS.map((c, i) => {
        const on = s <= N && i <= shown
        const depth = shown - i
        return (
          <motion.div key={c.t} className="ly-why-card"
            initial={false}
            animate={on
              ? { y: `${-depth * TAB}%`, scale: 1 - depth * 0.04, opacity: depth > 2 ? 0 : 1 }
              : { y: '110%', scale: 1, opacity: 1 }}
            transition={{ duration: 0.75, ease: [0.7, 0, 0.2, 1] }}
            style={{ zIndex: i + 1 }}
          >
            <div className="ly-why-head"><b>{c.t}</b><span>0{i + 1}</span></div>
            <img src={`./img/lyric/why/${i}.webp`} alt={i === 2 ? 'Hands-on training session at Empower Chicago' : ''} />
            <p>{c.d}</p>
          </motion.div>
        )
      })}
    </figure>
  )
}
