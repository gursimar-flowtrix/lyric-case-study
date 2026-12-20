import { useEffect, useRef, useState } from 'react'
import { motion, useInView, animate } from 'framer-motion'

/* Figma 16:771: results bento. Tiles rise in one after another, then the
   figures count up. Replays each time it comes into view. */

function Count({ to, suffix, go, delay }: { to: number; suffix: string; go: boolean; delay: number }) {
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!go) { setV(0); return }
    const c = animate(0, to, { duration: 0.9, delay, ease: [0.2, 0.7, 0.2, 1], onUpdate: (x) => setV(Math.round(x)) })
    return () => c.stop()
  }, [go, to, delay])
  return <>{v}{suffix}</>
}

const TILES = [
  { k: 'a', label: 'No. of pages developed', to: 10, suffix: '+' },
  { k: 'b', label: 'Time to launch', to: 4, suffix: ' weeks' },
  { k: 'c', label: 'Faster content update', to: 10, suffix: 'x' },
]

export default function StatsBento() {
  const ref = useRef<HTMLElement>(null)
  const go = useInView(ref, { amount: 0.4 })
  return (
    <figure ref={ref} className="ly-shot tall ly-sb">
      {TILES.map((t, i) => (
        <motion.div key={t.k} className={`ly-sb-t ly-sb-${t.k}`}
          initial={{ clipPath: 'inset(100% 0 0 0)' }}
          animate={{ clipPath: go ? 'inset(0% 0 0 0)' : 'inset(100% 0 0 0)' }}
          transition={{ duration: 0.55, delay: go ? i * 0.14 : 0, ease: [0.65, 0, 0.35, 1] }}>
          <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: go ? 1 : 0, y: go ? 0 : 8 }}
            transition={{ duration: 0.35, delay: go ? 0.35 + i * 0.14 : 0 }}>{t.label}</motion.p>
          <b><Count to={t.to} suffix={t.suffix} go={go} delay={0.4 + i * 0.14} /></b>
        </motion.div>
      ))}
    </figure>
  )
}
