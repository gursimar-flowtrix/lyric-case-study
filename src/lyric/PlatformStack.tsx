import { useEffect, useRef } from 'react'
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform, type MotionValue } from 'framer-motion'

/**
 * Mockup 3, played the way lyric.tech/platform plays on scroll
 * (art from Figma "Flowtrix <> Lyric.tech", Platform page):
 *
 * 1. Light: a column of plates moves up through the tile. The current layer
 *    sits in the middle in colour, the ones above and below show as grey
 *    ghosts, and the site's cube indicator marks the layer:
 *    Experience, Sequence, Algorithm, Data.
 * 2. Dark: the tile turns black and the Agentic AI stack comes together,
 *    its plates dropping onto one another.
 *
 * Plays on its own in a loop while the tile is on screen.
 */

const PLATES = ['exp', 'seq', 'alg', 'dat']
const GAP = 50 // % of the tile's height between plates in the column

type Pt = [number, number]
// cut lines in the 1117x1450 stack render: the lower edge of each upper plate
const A: Pt[] = [[0, 215], [150, 300], [557, 528], [745, 420], [775, 405], [965, 300], [1117, 215]]
const B: Pt[] = [[0, 420], [150, 512], [567, 742], [967, 512], [1117, 420]]
const C: Pt[] = [[0, 665], [150, 758], [557, 1004], [967, 758], [1117, 665]]
const TOP: Pt[] = [[0, 0], [1117, 0]]
const BOTTOM: Pt[] = [[0, 1450], [1117, 1450]]
const pct = ([x, y]: Pt) => `${((x / 1117) * 100).toFixed(2)}% ${((y / 1450) * 100).toFixed(2)}%`
const clip = (top: Pt[], bottom: Pt[]) => `polygon(${[...top, ...[...bottom].reverse()].map(pct).join(',')})`
const slices = [
  { clip: clip(TOP, A), drop: -60 },
  { clip: clip(A, B), drop: -40 },
  { clip: clip(B, C), drop: -20 },
  { clip: clip(C, BOTTOM), drop: 0 },
]

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (t: number) => t * t * (3 - 2 * t)
const range = (p: number, a: number, b: number) => clamp((p - a) / (b - a))

/** Column position 0..3, holding a moment on each plate like the site's sticky steps. */
const column = (p: number) => {
  const r = range(p, 0.04, 0.5) * 3
  const i = Math.floor(r)
  if (i >= 3) return 3
  return i + ease(clamp((r - i - 0.2) / 0.6))
}
const darkness = (p: number) => ease(range(p, 0.5, 0.58))
const assemble = (p: number) => ease(range(p, 0.58, 0.78))

function Plate({ c, i }: { c: MotionValue<number>; i: number }) {
  const y = useTransform(c, (v) => `${(i - v) * GAP}%`)
  const on = useTransform(c, (v) => clamp(1 - Math.abs(v - i)))
  const filter = useTransform(on, (v) => `grayscale(${1 - v}) brightness(${1 + 0.06 * (1 - v)})`)
  const opacity = useTransform(c, (v) => {
    const d = Math.abs(v - i)
    return d < 1 ? 0.35 + 0.65 * (1 - d) : clamp(0.35 * (2 - d))
  })
  return <motion.img src={`./img/lyric/plate-${PLATES[i]}.webp`} alt="" className="ly-plate-img" style={{ y, filter, opacity }} />
}

// the site's indicator cube: top, right and left faces
const CUBE = [
  'M0 9.32542L15.903 0L32 9.43932L16.097 18.7647L0 9.32542Z',
  'M32 9.43932L16.097 18.7647L16.097 24L32 14.6746V9.43932Z',
  'M16.097 18.7647L0 9.32542V14.5607L16.097 24L16.097 18.7647Z',
]
function Cube({ c, i }: { c: MotionValue<number>; i: number }) {
  const on = useTransform(c, (v) => clamp(1 - Math.abs(v - i) * 1.6))
  const off = useTransform(on, (v) => 0.3 * (1 - v))
  return (
    <g transform={`translate(0 ${i * 29})`}>
      <motion.g style={{ opacity: off }}>
        <path d={CUBE[0]} fill="#C4C4C4" />
        <path d={CUBE[1]} fill="#959595" />
        <path d={CUBE[2]} fill="#C4C4C4" />
      </motion.g>
      <motion.g style={{ opacity: on }}>
        <path d={CUBE[0]} fill="#9D87AA" />
        <path d={CUBE[1]} fill="#482664" />
        <path d={CUBE[2]} fill="#735385" />
      </motion.g>
    </g>
  )
}

function Slice({ a, i }: { a: MotionValue<number>; i: number }) {
  const s = slices[i]
  const y = useTransform(a, (v) => `${s.drop * (1 - v)}%`)
  const opacity = useTransform(a, (v) => clamp(v * 2.2 - i * 0.25))
  return <motion.img src="./img/lyric/stack.webp" alt="" className="ly-slice" style={{ clipPath: s.clip, y, opacity }} />
}

export function PlatformStack() {
  const reduce = useReducedMotion()
  const box = useRef<HTMLElement>(null)
  const inView = useInView(box, { amount: 0.25 })
  const p = useMotionValue(0)
  useEffect(() => {
    if (!inView || reduce) return
    p.set(0)
    // 0-0.8 is the whole story (see column/darkness/assemble); hold the built stack, then replay
    const run = animate(p, 0.8, { duration: 4.6, ease: 'linear', repeat: Infinity, repeatDelay: 1.2 })
    return () => run.stop()
  }, [inView, reduce, p])
  const c = useTransform(p, (v) => (reduce ? 3 : column(v)))
  const d = useTransform(p, (v) => (reduce ? 1 : darkness(v)))
  const a = useTransform(p, (v) => (reduce ? 1 : assemble(v)))
  const lightOut = useTransform(d, (v) => 1 - v)
  // the light column slides up and away as the dark scene takes over
  const lightY = useTransform(d, (v) => `${-8 * v}%`)

  return (
    <figure ref={box} className="ly-shot tall ly-stack" aria-label="Lyric's platform layers, Experience, Sequence, Algorithm and Data, then the Agentic AI stack coming together">
      <motion.div className="ly-light" style={{ opacity: lightOut, y: lightY }} aria-hidden>
        <div className="ly-column">
          {PLATES.map((_, i) => (
            <Plate key={i} c={c} i={i} />
          ))}
        </div>
        <svg className="ly-stack-ind" width="32" height="111" viewBox="0 0 32 111" fill="none">
          {PLATES.map((_, i) => (
            <Cube key={i} c={c} i={i} />
          ))}
        </svg>
      </motion.div>

      <motion.div className="ly-dark" style={{ opacity: d }} aria-hidden>
        <div className="ly-stack-art">
          {slices.map((_, i) => (
            <Slice key={i} a={a} i={i} />
          ))}
        </div>
      </motion.div>
    </figure>
  )
}
