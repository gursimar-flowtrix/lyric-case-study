import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

/* s10a, after the user's colour-index reference: a black poster pages
   through the Lyric palette group by group. The current swatch is large,
   the next peeks in from the right and slides over; a new group rises in
   behind a rule in its first colour. Token, HEX, RGB and HSL below. */

type Sw = { token: string; hex: string }
const GROUPS: { title: string; sub: string; bar: string; sw: Sw[] }[] = [
  {
    title: 'NEUTRALS',
    sub: 'Light to Black',
    bar: '#0D0D0D',
    sw: [
      { token: '.black', hex: '#0D0D0D' },
      { token: '.mist', hex: '#E9E7EE' },
      { token: '.white', hex: '#FFFFFF' },
    ],
  },
  {
    title: 'PRIMARY',
    sub: 'Violet',
    bar: '#735385',
    sw: [{ token: '.violet-500', hex: '#735385' }],
  },
  {
    title: 'TINTS',
    sub: 'Plum',
    bar: '#B9A9C2',
    sw: [
      { token: '.plum-80', hex: '#8F759D' },
      { token: '.plum-60', hex: '#9D87AA' },
      { token: '.plum-40', hex: '#B9A9C2' },
    ],
  },
]
/* step -1 of each loop is the overview: every group as a numbered bar */
const STEPS = [{ gi: -1, si: 0 }, ...GROUPS.flatMap((g, gi) => g.sw.map((_, si) => ({ gi, si })))]
const light = (hex: string) => parseInt(hex.slice(1, 3), 16) > 150
const SW = 74, GAP = 3
const EASE = [0.76, 0, 0.24, 1] as const

function rgb(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
function hsl(hex: string) {
  const [r, g, b] = rgb(hex).map((v) => v / 255)
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn
  let h = 0, s = 0
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1))
    h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4
    h = Math.round(h * 60 + 360) % 360
  }
  return `${h}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%`
}

export default function PaletteIndex() {
  const [k, setK] = useState(0)
  useEffect(() => {
    const t = setTimeout(() => setK((v) => (v + 1) % STEPS.length), k === 0 ? 2600 : 1500)
    return () => clearTimeout(t)
  }, [k])
  const { gi, si } = STEPS[k]
  const g = GROUPS[Math.max(gi, 0)]
  const c = g.sw[si]
  const last = gi >= 0 && si === g.sw.length - 1
  const next = GROUPS[gi + 1]

  return (
    <motion.figure
      className="ly-shot tall ly-idx"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Lyric colour palette: Violet, Plum 80, 60, 40, Black, Mist and White"
    >
      <AnimatePresence initial={false}>
        {gi < 0 ? (
          <motion.div
            key="ov"
            className="ly-idx-page ly-idx-ov"
            initial={{ y: '100%' }}
            animate={{ y: '0%' }}
            exit={{ y: '-12%', opacity: 0 }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <div className="ly-idx-top">
              <span>00</span>
              <span>Lyric · Colour</span>
            </div>
            <h4 className="ly-idx-title">INDEX<br />COLOUR</h4>
            <div className="ly-idx-bars">
              {GROUPS.map((gr, n) => (
                <motion.div
                  key={gr.title}
                  className="ly-idx-bar"
                  style={{ background: gr.bar, color: light(gr.bar) ? '#1d1424' : '#fff', boxShadow: gr.bar === '#0D0D0D' ? 'inset 0 0 0 1px #2a2a2a' : undefined }}
                  initial={{ y: '120%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.35 + n * 0.12, ease: EASE }}
                >
                  <span>0{n + 1}</span>
                  <span>{gr.title}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ) : (
        <motion.div
          key={gi}
          className="ly-idx-page"
          initial={{ y: '100%' }}
          animate={{ y: '0%' }}
          exit={{ y: '-12%', opacity: 0 }}
          transition={{ duration: 0.8, ease: EASE }}
        >
          <div className="ly-idx-top">
            <span>0{gi + 1}</span>
            <span>Lyric · Colour</span>
          </div>
          <h4 className="ly-idx-title">
            {g.title}
            <em>{g.sub}</em>
          </h4>
          <div className="ly-idx-rail">
            <motion.div
              className="ly-idx-track"
              animate={{ x: `${-si * (SW + GAP)}%` }}
              transition={{ duration: 0.8, ease: EASE }}
            >
              {g.sw.map((s) => (
                <span key={s.token} className="ly-idx-sw" style={{ flex: `0 0 ${SW}%`, marginRight: `${GAP}%`, background: s.hex, boxShadow: s.hex === '#0D0D0D' ? 'inset 0 0 0 1px #2a2a2a' : undefined }} />
              ))}
            </motion.div>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.dl
              key={c.token}
              className="ly-idx-meta"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
            >
              <dt className="tok">{c.token}</dt>
              <dd>
                <span>HEX</span>{c.hex}
                <span>RGB</span>{rgb(c.hex).join(', ')}
                <span>HSL</span>{hsl(c.hex)}
              </dd>
            </motion.dl>
          </AnimatePresence>
          <AnimatePresence>
            {last && next && (
              <motion.div
                key="peek"
                className="ly-idx-bar ly-idx-peek"
                style={{ background: next.bar, color: light(next.bar) ? '#1d1424' : '#fff' }}
                initial={{ y: '100%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.5, delay: 0.7, ease: EASE }}
              >
                <span>0{gi + 2}</span>
                <span>{next.title}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
        )}
      </AnimatePresence>
    </motion.figure>
  )
}
