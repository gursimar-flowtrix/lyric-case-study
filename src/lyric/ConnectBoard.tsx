import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'

/* "Seamlessly connect" billboard (Figma 3:13162). The screen is coded over
   a cleaned export of the mockup: dashed grid, corner-marked panel, and the
   integration logos. Like lyric.tech, cells resolve through a pixel
   dissolve: the logos land one by one, then a random card keeps flashing
   plum pixels and re-resolving. */

const W = 784, H = 504, CW = 36.2748, CH = 35.4565, GY = 57.377
const ROWS = 11, COLS = 22
const LOGOS = [
  { n: 'aws', x: 465, y: 93.05, w: 27.3 },
  { n: 'sqlserver', x: 607.9, y: 93.05, w: 13.1 },
  { n: 'google.png', x: 466, y: 163.96, w: 52 },
  { n: 'databricks', x: 608.9, y: 163.96, w: 64.6 },
  { n: 'azure', x: 465, y: 234.88, w: 19.6 },
  { n: 'postgres', x: 607.9, y: 234.88, w: 16.9 },
  { n: 'snowflake', x: 466, y: 305.79, w: 67 },
  { n: 'oracle', x: 608.9, y: 305.79, w: 67.2 },
  { n: 'bigquery', x: 466, y: 376.7, w: 44.2 },
  { n: 'sap', x: 608.9, y: 376.7, w: 33.1 },
]
const PX = 12 * 4
const DX = 18 // centre the panel + logo columns on the grid (Figma sits them 36 / 69 from the edges)
const px = (v: number) => `${(v / W) * 100}%`
const pxc = (v: number) => px(v + DX)
const py = (v: number) => `${(v / H) * 100}%`
const delays = () => Array.from({ length: PX }, () => Math.random() * 0.3)

function Card({ l, k, on, flash }: { l: (typeof LOGOS)[0]; k: number; on: boolean; flash: number }) {
  const [d, setD] = useState(delays)
  const [lit, setLit] = useState(false)
  useEffect(() => {
    if (!flash) return
    setD(delays())
    setLit(true)
    const t = setTimeout(() => setLit(false), 520)
    return () => clearTimeout(t)
  }, [flash])
  const src = `./img/lyric/logos/${l.n.includes('.') ? l.n : l.n + '.svg'}`
  const shown = on && !lit
  return (
    <div className="ly-cb-card" style={{ left: pxc(l.x), top: py(l.y), width: px(105.82), height: py(34.91) }}>
      <img
        src={src}
        alt=""
        style={{ width: `${(l.w / 105.82) * 100}%`, opacity: shown ? 1 : 0, transitionDelay: shown ? `${0.12 + k * 0.01}s` : '0s' }}
      />
      <div className="ly-cb-px">
        {d.map((v, i) => (
          <i key={i} style={{ opacity: on && lit ? 1 : 0, transitionDelay: `${v}s` }} />
        ))}
      </div>
    </div>
  )
}

export default function ConnectBoard() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { amount: 0.35 })
  const [count, setCount] = useState(0)
  const [flash, setFlash] = useState<number[]>(() => LOGOS.map(() => 0))

  useEffect(() => {
    if (!inView) return
    const timers: number[] = []
    LOGOS.forEach((_, k) => {
      timers.push(window.setTimeout(() => {
        setCount(k + 1)
        setFlash((f) => f.map((v, j) => (j === k ? v + 1 : v)))
      }, 500 + k * 160))
    })
    let last = -1
    const loop = window.setInterval(() => {
      let k = Math.floor(Math.random() * LOGOS.length)
      if (k === last) k = (k + 3) % LOGOS.length
      last = k
      setFlash((f) => f.map((v, j) => (j === k ? v + 1 : v)))
    }, 1100)
    timers.push(loop)
    return () => { timers.forEach((t) => { clearTimeout(t); clearInterval(t) }); setCount(0) }
  }, [inView])

  const vLines = [...Array.from({ length: COLS + 1 }, (_, i) => i * CW).filter((x) => x < W - 2), W]
  const hLines = Array.from({ length: ROWS + 1 }, (_, i) => GY + i * CH)

  return (
    <motion.figure
      ref={ref}
      className="ly-shot wide ly-cb"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <img className="ly-cb-bg" src="./img/lyric/connect-bg.webp" alt="Lyric integrations on a billboard" />
      <div className="ly-cb-screen">
        <svg className="ly-cb-grid" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
          {vLines.map((x, i) => (
            <motion.line key={'v' + i} x1={x} x2={x} y1={GY} y2={GY + ROWS * CH}
              initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ duration: 0.5, delay: i * 0.012 }} />
          ))}
          {hLines.map((y, i) => (
            <motion.line key={'h' + i} x1={0} x2={W} y1={y} y2={y}
              initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ duration: 0.6, delay: i * 0.02 }} />
          ))}
        </svg>

        <motion.div
          className="ly-cb-panel"
          style={{ left: pxc(36), top: py(92.83), width: px(357.29), height: py(319.11) }}
          initial={{ clipPath: 'inset(50% 50% 50% 50%)' }}
          animate={inView ? { clipPath: 'inset(0% 0% 0% 0%)' } : {}}
          transition={{ duration: 0.55, delay: 0.25, ease: [0.65, 0, 0.35, 1] }}
        >
          <div className="ly-cb-copy">
            <h3>
              {['Seamlessly connect', 'with any system -', 'custom automated', 'closed-loop', 'integration'].map((t, i) => (
                <motion.span key={i} initial={{ opacity: 0, y: '40%' }} animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.45, delay: 0.6 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}>{t}</motion.span>
              ))}
            </h3>
            <motion.ul initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ duration: 0.4, delay: 1.1 }}>
              {['System of Record', 'Data Platforms', 'AI Platforms', 'System of Differentiation', 'Custom-built Apps'].map((t) => (
                <li key={t}>{t}</li>
              ))}
            </motion.ul>
          </div>
        </motion.div>
        {[[36, 92.83], [393.29, 92.83], [36, 411.94], [393.29, 411.94]].map(([x, y], i) => (
          <motion.span key={i} className="ly-cb-cross" style={{ left: pxc(x), top: py(y) }}
            initial={{ opacity: 0, scale: 0.3 }} animate={inView ? { opacity: 1, scale: 1 } : {}} transition={{ duration: 0.35, delay: 0.2 + i * 0.05 }} />
        ))}

        {LOGOS.map((l, k) => (
          <Card key={l.n} l={l} k={k} on={count > k} flash={flash[k]} />
        ))}
      </div>
    </motion.figure>
  )
}
