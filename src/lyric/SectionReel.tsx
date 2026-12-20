import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'

/* lyric.tech/solutions, from "Find your use case" down to the footer,
   scrolling on its own inside the card like a visitor reading the page. */

const IMG_H = 2870
const VIEW_H = 1440 * (624 / 972)
const STOPS = [0, 560, 1064, 1830, IMG_H - VIEW_H]
const pct = (y: number) => `${(-y / IMG_H) * 100}%`

export default function SectionReel() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { amount: 0.35 })
  // hold, glide, hold … then jump back to the top
  const ys = [...STOPS.flatMap((s) => [s, s]), 0].map(pct)
  const n = ys.length - 1
  const times = ys.map((_, i) => i / n)
  return (
    <motion.figure ref={ref} className="ly-shot wide ly-reel"
      initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
      <motion.img src={`${import.meta.env.BASE_URL}img/lyric/sol-page.webp`}
        alt="lyric.tech/solutions scrolling from 'Find your use case' to the footer"
        className="ly-reel-page"
        initial={{ y: '0%' }}
        animate={inView ? { y: ys } : { y: '0%' }}
        transition={inView ? { duration: 11, times, ease: 'easeInOut', repeat: Infinity, repeatDelay: 0.6 } : { duration: 0 }} />
    </motion.figure>
  )
}
