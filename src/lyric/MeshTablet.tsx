import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'

/* "The decisions you run, as one living mesh" tablet. The screen is live
   HTML (sharp at any size), fitted onto the tablet's screen in perspective,
   and the diagram rebuilds itself like on lyric.tech/solutions. */

const IW = 1944
const QUAD: [number, number][] = [[645, 209], [1557, 200], [1399, 878], [470, 863]]
const SW = 1000, SH = 720
const TICK = 260, END = 17
const E = [0.65, 0, 0.35, 1] as const

function homography(w: number, h: number, q: [number, number][]) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2
  const sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3
  const den = dx1 * dy2 - dx2 * dy1
  const g = (sx * dy2 - dx2 * sy) / den, hh = (dx1 * sy - sx * dy1) / den
  const a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, c = x0
  const d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3, f = y0
  // scale from unit square to w×h
  return [a / w, d / w, 0, g / w, b / h, e / h, 0, hh / h, 0, 0, 1, 0, c, f, 0, 1]
}

export default function MeshTablet() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { amount: 0.35 })
  const [s, setS] = useState(0)
  const [k, setK] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current?.querySelector('.ly-mesh-in') as HTMLElement | null
    if (!el) return
    const ro = new ResizeObserver(() => setK(el.offsetWidth / IW))
    ro.observe(el); setK(el.offsetWidth / IW)
    return () => ro.disconnect()
  }, [])
  useEffect(() => {
    if (!inView) return
    const t = setInterval(() => setS((v) => (v + 1) % END), TICK)
    return () => clearInterval(t)
  }, [inView])
  const m = homography(SW, SH, QUAD.map(([x, y]) => [x * k, y * k]))
  const on = (i: number) => s >= i && s < END - 1
  const pop = (i: number) => ({ initial: false as const, animate: { opacity: on(i) ? 1 : 0, y: on(i) ? 0 : 8 }, transition: { duration: 0.3, ease: E } })
  const wipe = (i: number) => ({ initial: false as const, animate: { clipPath: on(i) ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)' }, transition: { duration: on(i) ? 0.35 : 0.2, ease: E } })
  return (
    <motion.figure ref={ref} className="ly-shot wide ly-mesh"
      initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
      <div className="ly-mesh-in">
        <img src={`${import.meta.env.BASE_URL}img/lyric/s05.webp`} alt="'The decisions you run, as one living mesh' on a tablet" />
        <div className="ly-ms" style={{ width: SW, height: SH, transform: `matrix3d(${m.join(',')})`, visibility: k ? 'visible' : 'hidden' }}>
          <div className="ly-ms-tag"><i />Coverage</div>
          <h4>The decisions you run,<br />as one living mesh.</h4>
          <p>Your network design drives transportation cost; your inventory policy sets<br />service; strategy only pays off when it reaches the floor.</p>
          <div className="ly-ms-dia">
            <motion.div className="ly-ms-chip" style={{ left: 40, top: 0 }} {...pop(1)}><i />Planning</motion.div>
            <motion.div className="ly-ms-chip" style={{ left: 75, top: 66 }} {...pop(2)}><i />Modeling</motion.div>
            <motion.div className="ly-ms-chip" style={{ left: 10, top: 132 }} {...pop(3)}><i />Decision Intelligence</motion.div>
            <motion.svg className="ly-ms-lines" viewBox="0 0 150 170" style={{ left: 225, top: 0, width: 150 }} {...wipe(4)}>
              <path d="M0 22H75V80H150M30 88H80V85H150M0 154H75V90H150" fill="none" stroke="#8f8f99" strokeWidth="1.3" />
            </motion.svg>
            <motion.div className="ly-ms-card" {...pop(5)}><div><svg viewBox="0 0 84 62" width="88" height="65"><g transform="skewX(-12) translate(8 0)"><rect x="16" y="3" width="62" height="28" rx="14" fill="#111" /><rect x="0" y="31" width="62" height="28" rx="14" fill="#111" /><path d="M8 33.5C30 30 50 31 70 28.5" stroke="#fafafa" strokeWidth="3.2" fill="none" strokeLinecap="round" /></g></svg></div></motion.div>
            <motion.svg className="ly-ms-lines" viewBox="0 0 70 20" style={{ left: 595, top: 74, width: 70, height: 20 }} {...wipe(6)}>
              <path d="M0 6H70M0 10H70M0 14H70" fill="none" stroke="#8f8f99" strokeWidth="1.2" />
            </motion.svg>
            <motion.div className="ly-ms-chip ok" style={{ left: 668, top: 62 }} {...pop(7)}>✓&nbsp;&nbsp;Lyric Studio</motion.div>
            <motion.div className="ly-ms-ghost" style={{ left: 740, top: 8 }} {...pop(8)}>Composable by Design</motion.div>
            <motion.div className="ly-ms-ghost" style={{ left: 712, top: 140 }} {...pop(9)}>Unified Semantic Layer</motion.div>
          </div>
          <div className="ly-ms-acc">
            <div className="ly-ms-acc-h">Core Decisions <span>⌃</span></div>
            <div className="ly-ms-acc-r"><div>Network <span>—</span></div>
              <ul><li>Manufacturing Network Design</li><li>Distribution Network Design</li></ul></div>
          </div>
        </div>
      </div>
    </motion.figure>
  )
}
