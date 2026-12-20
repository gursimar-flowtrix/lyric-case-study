import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'

/* Replaces the s11 integrations still, after the walbi_2 reference: eight
   Lyric blog covers (Figma, Flowtrix <> Lyric.tech) sit on a turning
   cylinder over a dark plum glow, the side cards soft and dim, with thin
   light streaks falling past. It steps one card at a time and holds. */

const SLIDES = [
  'Lyric Leverages NVIDIA cuOpt to Elevate Supply Chain AI',
  'Tariffs, Trade Wars, and the AI Advantage',
  'The Dying Art of Supply Chain Modeling',
  'Teaching Supply Plans to See Around Corners',
  'The Modeling-Planning Divide Was Always a Technology Problem',
  'Prediction is the New Visualization',
  'Why Your Planning Software is Holding You Back',
  'Supply Chain has a Multiverse Problem',
]
const N = SLIDES.length
const STEP = 360 / N
const img = (k: number) => `./img/lyric/slide-${k + 1}.webp`


export default function SlideCylinder() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { amount: 0.3 })
  const [i, setI] = useState(0)
  useEffect(() => {
    if (!inView) return
    const t = setInterval(() => setI((v) => v + 1), 2200)
    return () => clearInterval(t)
  }, [inView])
  const front = ((i % N) + N) % N

  return (
    <motion.figure
      ref={ref}
      className="ly-shot wide ly-cyl"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Lyric blog covers turning on a cylinder"
    >
      <div className="ly-cyl-stage">
        <motion.div
          className="ly-cyl-ring"
          animate={{ rotateY: -i * STEP }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
        >
          {SLIDES.map((alt, k) => {
            let d = (k - front + N) % N
            if (d > N / 2) d -= N
            const a = Math.abs(d)
            return (
              <motion.div
                key={k}
                className="ly-cyl-card"
                style={{ transform: `rotateY(${k * STEP}deg) translateZ(var(--r))` }}
                animate={{ filter: `blur(${a === 0 ? 0 : a === 1 ? 2.5 : 5}px) brightness(${a === 0 ? 1 : a === 1 ? 0.55 : 0.3})` }}
                transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
              >
                <img src={img(k)} alt={alt} loading="lazy" decoding="async" />
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </motion.figure>
  )
}
