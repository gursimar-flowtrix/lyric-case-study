import { useEffect, useRef, useState } from 'react'
import { motion, useInView, AnimatePresence } from 'framer-motion'

/* "Agents at Every Layer" card: the headline swaps phrase by phrase, each
   line sliding out to the left as the next slides in from the right,
   staggered line by line (reference: Beem type reel). */

const PHRASES = [
  ['Agents', 'at Every', 'Layer'],
  ['Models', 'at Every', 'Node'],
  ['Plans', 'at Every', 'Scale'],
  ['Answers', 'at Every', 'Level'],
]

export default function AgentsTitle() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { amount: 0.35 })
  const [k, setK] = useState(0)
  useEffect(() => {
    if (!inView) return
    const t = setInterval(() => setK((v) => v + 1), 2300)
    return () => clearInterval(t)
  }, [inView])
  const ph = PHRASES[k % PHRASES.length]
  return (
    <motion.figure
      ref={ref}
      className="ly-shot tall ly-at"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <img src="./img/lyric/s04b-bg.webp" alt="" />
      <h3 aria-label={ph.join(' ')}>
        {ph.map((w, i) => (
          <span key={i} className={`ly-at-line${i === 2 ? ' p' : ''}`}>
            <AnimatePresence initial={false}>
              <motion.span key={`${k}-${i}`}
                initial={{ x: '105%' }} animate={{ x: '0%' }} exit={{ x: '-105%' }}
                transition={{ duration: 0.6, delay: i * 0.07, ease: [0.76, 0, 0.24, 1] }}>{w}</motion.span>
            </AnimatePresence>
          </span>
        ))}
      </h3>
    </motion.figure>
  )
}
