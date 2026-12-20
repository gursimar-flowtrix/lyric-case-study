import { useEffect, useRef, useState } from 'react'
import { motion, useInView, AnimatePresence } from 'framer-motion'

/* Type-specimen cube: the lit cube goes dark and glowing Lyric-violet
   pixel blocks ripple across its faces with live figures, then it lights
   back up (reference: Pinterest cube reel). Coordinates are in the 972×624
   render; the two silhouettes are re-laid on top so they stay in front. */

type P = [number, number]
const FRONT: P[] = [[237, 107], [648, 88], [648, 535], [237, 529]]
const SIDE: P[] = [[648, 88], [731, 143], [731, 511], [648, 535]]
const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
const at = (q: P[], u: number, v: number) => lerp(lerp(q[0], q[1], u), lerp(q[3], q[2], u), v)
const cell = (q: P[], c: number, r: number, C: number, R: number) =>
  [at(q, c / C, r / R), at(q, (c + 1) / C, r / R), at(q, (c + 1) / C, (r + 1) / R), at(q, c / C, (r + 1) / R)]
    .map((p) => p.join(',')).join(' ')

const FC = 14, FR = 14, SC = 3
const CELLS = [
  ...Array.from({ length: FC * FR }, (_, i) => ({ q: FRONT, c: i % FC, r: Math.floor(i / FC), C: FC })),
  ...Array.from({ length: SC * FR }, (_, i) => ({ q: SIDE, c: i % SC, r: Math.floor(i / SC), C: SC })),
]
const LABELS = [{ u: 0.48, v: 0.3 }, { u: 0.1, v: 0.62 }, { u: 0.8, v: 0.58 }]
const COLS = ['#3E2A4C', '#735385', '#8F759D', '#b487d6', '#d9b4ec']

// intensity field: a few drifting blobs + column streaks, quantised
function field(t: number, x: number, y: number, side: boolean) {
  const b1 = Math.exp(-(((x - 0.35 - 0.1 * Math.sin(t * 1.3)) ** 2) / 0.02 + ((y - 0.78) ** 2) / 0.05))
  const b2 = Math.exp(-(((x - 0.88) ** 2) / 0.01 + ((y - 0.3 - 0.25 * Math.sin(t * 0.9)) ** 2) / 0.06))
  const streak = Math.max(0, Math.sin(x * 23 + t * 2.1)) ** 8 * Math.max(0, Math.sin(y * 7 - t * 3.3))
  const s = side ? Math.max(0, Math.sin(y * 9 - t * 2.6)) ** 3 * 0.9 : 0
  return Math.min(1, b1 * 1.1 + b2 + streak * 0.7 + s)
}

export default function TypeCube({ src, people, alt }: { src: string; people: string; alt: string }) {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { amount: 0.35 })
  const [t, setT] = useState(0)
  useEffect(() => {
    if (!inView) return
    const id = setInterval(() => setT((v) => v + 0.14), 140)
    return () => clearInterval(id)
  }, [inView])
  const cyc = t % 7
  const dark = cyc > 2.2 && cyc < 6.4
  const nums = LABELS.map((_, i) => `+ ${(2_400_000 + Math.floor(Math.abs(Math.sin(t * (i + 1.7))) * 99_999)).toLocaleString('en-US').replace(/,/g, ',')}`)
  return (
    <motion.figure ref={ref} className="ly-shot wide ly-tcube"
      initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
      <img src={src} alt={alt} loading="lazy" decoding="async" />
      <svg viewBox="0 0 972 624" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <defs><filter id="tc-glow" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="2.2" /></filter></defs>
        <AnimatePresence>
          {dark && (
            <motion.g key="dark" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
              <polygon points={FRONT.map((p) => p.join(',')).join(' ')} fill="#0c0a0f" />
              <polygon points={SIDE.map((p) => p.join(',')).join(' ')} fill="#060508" />
              <g filter="url(#tc-glow)">
                {CELLS.map((k, i) => {
                  const side = k.q === SIDE
                  const v = field(t, (k.c + 0.5) / k.C, (k.r + 0.5) / FR, side)
                  const lvl = Math.floor(v * 5.5)
                  if (lvl < 1) return null
                  return <polygon key={i} points={cell(k.q, k.c, k.r, k.C, FR)} fill={COLS[Math.min(4, lvl - 1)]} opacity={side ? 0.75 : 0.95} />
                })}
              </g>
              {LABELS.map((l, i) => {
                const [x, y] = at(FRONT, l.u, l.v)
                return <text key={i} x={x} y={y} fill="#e9e1f0" style={{ font: "400 7px 'Chivo Mono', monospace" }}>{nums[i]}</text>
              })}
              <line x1={at(FRONT, 0.48, 0.32)[0]} y1={at(FRONT, 0.48, 0.32)[1]} x2={at(FRONT, 0.48, 1)[0]} y2={at(FRONT, 0.48, 1)[1]} stroke="#8F759D" strokeWidth="0.5" />
              <line x1={at(FRONT, 0.8, 0.6)[0]} y1={at(FRONT, 0.8, 0.6)[1]} x2={at(FRONT, 0.8, 1)[0]} y2={at(FRONT, 0.8, 1)[1]} stroke="#8F759D" strokeWidth="0.5" />
            </motion.g>
          )}
        </AnimatePresence>
        <image href={people} x="300" y="405" width="170" height="219" />
      </svg>
    </motion.figure>
  )
}
