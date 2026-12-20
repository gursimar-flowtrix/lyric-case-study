import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'

/* Figma 18:1682 "One Chorus, five cities." rebuilt in SVG (972×624 frame
   coordinates). Grid fades in, title box draws, globe arcs trace, then the
   five cities drop onto their pins. Loops while in view. */

const E = [0.65, 0, 0.35, 1] as const
const GY0 = 71.94, GX0 = 43.2, C = 44.28
const CX = 486, CY = 654.6, R = 367.3
const CITIES = [
  { n: 'Palo Alto', s: 'UNITED STATES', x: 220, y: 248.5, l: [294.9, 316, 360] },
  { n: 'Amsterdam', s: 'NETHERLANDS', x: 419.5, y: 249.2, l: [486.6, 316.7, 345] },
  { n: 'Bangalore', s: 'INDIA', x: 618.3, y: 248.5, l: [693.2, 316, 360] },
  { n: 'Chicago', s: 'UNITED STATES', x: 257.7, y: 377.5, l: [324.8, 445, 473] },
  { n: 'Chennai', s: 'INDIA', x: 567.8, y: 376.3, l: [634.9, 443.8, 472] },
]
const ORDER = [1, 0, 2, 3, 4]

export default function CitiesGlobe() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { amount: 0.35 })
  const [loop, setLoop] = useState(0)
  useEffect(() => {
    if (!inView) return
    const t = setInterval(() => setLoop((v) => v + 1), 7000)
    return () => clearInterval(t)
  }, [inView])
  const go = inView
  return (
    <motion.figure ref={ref} className="ly-shot wide ly-cities"
      initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
      <svg viewBox="0 0 972 624" role="img" aria-label="One Chorus, five cities: Palo Alto, Amsterdam, Bangalore, Chicago and Chennai" key={loop}>
        <defs>
          <pattern id="cg-grid" x={GX0} y={GY0} width={C} height={C} patternUnits="userSpaceOnUse">
            <path d={`M0 0.5H${C}M0.5 0V${C}`} fill="none" stroke="#3a3a3a" strokeWidth="1" strokeDasharray="3 3" />
          </pattern>
          <clipPath id="cg-clip"><rect x="43.2" y="74.2" width="885.6" height="474.6" /></clipPath>
          <mask id="cg-arcs"><motion.rect x="0" width="972" fill="#fff" initial={{ y: 549, height: 0 }}
            animate={go ? { y: 280, height: 269 } : {}} transition={{ duration: 1.2, delay: 0.5, ease: E }} /></mask>
        </defs>
        <rect width="972" height="624" fill="#0f0f0f" />
        <g clipPath="url(#cg-clip)">
          <motion.rect x={GX0} y={GY0} width={885.6} height={C * 11} fill="url(#cg-grid)"
            initial={{ opacity: 0 }} animate={{ opacity: go ? 1 : 0 }} transition={{ duration: 0.6 }} />
          <g mask="url(#cg-arcs)">
            <ellipse cx={CX} cy={CY} rx={R} ry={R} fill="#0f0f0f" />
            {[R, 265.7, 88.6].map((rx) => (
              <ellipse key={rx} cx={CX} cy={CY} rx={rx} ry={R} fill="none" stroke="#444" strokeWidth="1" strokeDasharray="4 4" />
            ))}
          </g>
        </g>
        {/* frame rules */}
        {[40.5, 74.2, 548.8, 582.5].map((y) => <line key={y} x1="0" x2="972" y1={y} y2={y} stroke="#333" strokeWidth="1" />)}
        {[43.2, 928.8].map((x) => <line key={x} x1={x} x2={x} y1="40.5" y2="582.5" stroke="#333" strokeWidth="1" />)}
        {/* title */}
        <motion.g initial={{ opacity: 0, y: 8 }} animate={go ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.5, delay: 0.25, ease: E }}>
          <rect x="264.6" y="116.1" width="442.8" height="88.4" fill="#1c1c1c" />
          <text x="486" y="170" textAnchor="middle" fill="#fff" fontFamily="'General Sans',sans-serif" fontWeight="500" fontSize="31" letterSpacing="-0.4">One Chorus, five cities.</text>
        </motion.g>
        {[[264.6, 116.1], [707.4, 116.1], [264.6, 204.5], [707.4, 204.5]].map(([x, y], i) => (
          <motion.path key={i} d={`M${x - 6.75} ${y}H${x + 6.75}M${x} ${y - 6.75}V${y + 6.75}`} stroke="#777" strokeWidth="1"
            initial={{ opacity: 0, scale: 0 }} animate={go ? { opacity: 1, scale: 1 } : {}} style={{ transformOrigin: `${x}px ${y}px` }}
            transition={{ duration: 0.35, delay: 0.2 + i * 0.05 }} />
        ))}
        {/* cities */}
        {ORDER.map((ci, k) => {
          const c = CITIES[ci], [lx, l0, l1] = c.l, d = 1.3 + k * 0.22
          return (
            <g key={c.n}>
              <motion.line x1={lx} x2={lx} y1={l0} y2={l1} stroke="#6a6a6a" strokeWidth="1"
                initial={{ pathLength: 0 }} animate={go ? { pathLength: 1 } : {}} transition={{ duration: 0.35, delay: d }} />
              <motion.circle cx={lx} cy={l0} r="2" fill="#8a8a8a"
                initial={{ scale: 0 }} animate={go ? { scale: [0, 1.8, 1] } : {}} style={{ transformOrigin: `${lx}px ${l0}px` }}
                transition={{ duration: 0.4, delay: d + 0.15 }} />
              <motion.g initial={{ opacity: 0, y: -14 }} animate={go ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.45, delay: d + 0.1, ease: E }}>
                <rect x={c.x} y={c.y} width="133" height="67.5" fill="#121212" stroke="#333" strokeWidth="0.8" strokeDasharray="3 3" />
                <text x={c.x + 66.5} y={c.y + 33} textAnchor="middle" fill="#fff" fontFamily="'General Sans',sans-serif" fontWeight="500" fontSize="16">{c.n}</text>
                <text x={c.x + 66.5} y={c.y + 51} textAnchor="middle" fill="#9a9a9a" fontFamily="'Chivo Mono',monospace" fontSize="8.5" letterSpacing="0.5">{c.s}</text>
              </motion.g>
            </g>
          )
        })}
      </svg>
    </motion.figure>
  )
}
