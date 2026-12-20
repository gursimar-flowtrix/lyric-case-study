import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'

/* s09 type cube. The face is blank in the image; the specimen is live
   text mapped onto the cube front in perspective. Lines rewrite themselves
   top to bottom like a billboard refresh, with a blinking block cursor. */

const IW = 1944
const QUAD: [number, number][] = [[474, 214], [1296, 176], [1296, 1070], [474, 1058]]
const SW = 822, SH = 880
const LINES = ['Light', 'Regular', 'Medium', 'Semibold', 'Bold', 'Black', 'Heavy']
const W = [300, 400, 500, 600, 700, 800, 900]

function homography(w: number, h: number, q: [number, number][]) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2
  const sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3
  const den = dx1 * dy2 - dx2 * dy1
  const g = (sx * dy2 - dx2 * sy) / den, hh = (dx1 * sy - sx * dy1) / den
  const a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, c = x0
  const d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3, f = y0
  return [a / w, d / w, 0, g / w, b / h, e / h, 0, hh / h, 0, 0, 1, 0, c, f, 0, 1]
}

export default function CubeType({ alt }: { alt: string }) {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { amount: 0.35 })
  const [k, setK] = useState(0)
  const [cyc, setCyc] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setK(el.offsetWidth / IW))
    ro.observe(el); setK(el.offsetWidth / IW)
    return () => ro.disconnect()
  }, [])
  useEffect(() => {
    if (!inView) return
    const t = setInterval(() => setCyc((v) => v + 1), 4200)
    return () => clearInterval(t)
  }, [inView])
  const m = homography(SW, SH, QUAD.map(([x, y]) => [x * k, y * k]))
  return (
    <motion.figure
      ref={ref}
      className="ly-shot wide ly-ctype"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <img src="./img/lyric/s09-blank.webp" alt={alt} loading="lazy" decoding="async" />
      <div className="ly-ct-face" style={{ transform: `matrix3d(${m.join(',')})` }} aria-hidden key={cyc}>
        {LINES.map((n, i) => (
          <div className="ly-ct-row" key={n} style={{ top: 40 + i * 114, fontWeight: W[i] }}>
            <motion.span className="ly-ct-aa"
              initial={{ opacity: 0, filter: 'blur(10px)' }} animate={inView ? { opacity: 1, filter: 'blur(0px)' } : {}}
              transition={{ duration: 0.35, delay: 0.12 + i * 0.16 }}>Aa</motion.span>
            <sup>{i + 1}</sup>
            <motion.span className="ly-ct-name"
              initial={{ clipPath: 'inset(0 100% 0 0)', opacity: 0.2, filter: 'blur(8px)' }}
              animate={inView ? { clipPath: 'inset(0 0% 0 0)', opacity: 1, filter: 'blur(0px)' } : {}}
              transition={{ duration: 0.45, delay: 0.2 + i * 0.16, ease: [0.3, 0, 0.2, 1] }}>{n}</motion.span>
          </div>
        ))}
      </div>
      <img className="ly-ct-ppl" src="./img/lyric/s09-ppl.png" alt="" aria-hidden />
    </motion.figure>
  )
}
