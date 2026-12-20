import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

/* s10b, rebuilt from Figma pPV6RlOnbIKeIiU2nTQKH7 1:13883 (General Sans
   specimen) and 30:1468 (Chivo Mono). The panel holds a screen for a few
   seconds, then its four corner knots slide together and collide at the
   centre, closing the panel, and spring back out onto the other typeface. Kept slow so it sits
   quietly beside the colour index. */

const FACES = [
  { name: 'General Sans', cls: 'gs' },
  { name: 'Chivo Mono', cls: 'cm' },
] as const
const WEIGHTS = [
  ['Regular', 400],
  ['Medium', 500],
  ['Semibold', 600],
  ['Bold', 700],
] as const
const EASE = [0.76, 0, 0.24, 1] as const
const HOLD = 4200

export default function TypeSpecimen() {
  const [i, setI] = useState(0)
  const [shut, setShut] = useState(false)
  useEffect(() => {
    if (shut) {
      const t = setTimeout(() => {
        setI((v) => (v + 1) % FACES.length)
        setShut(false)
      }, 1250)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setShut(true), HOLD)
    return () => clearTimeout(t)
  }, [shut])
  const f = FACES[i]
  /* frame edges in % of the tile; when shut, all four meet at the centre */
  const L = shut ? 49.8 : 11, R = shut ? 49.8 : 88.6, T = shut ? 49.85 : 18, B = shut ? 49.85 : 81.7
  const move = { duration: 1.05, ease: EASE }

  return (
    <motion.figure
      className="ly-shot tall ly-spec"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Lyric typefaces: General Sans and Chivo Mono, Regular to Bold"
    >
      {/* hatched corners reach to the knots, so they close in with them */}
      <motion.span className="ly-spec-hatch" aria-hidden style={{ left: 0, top: 0 }} animate={{ width: `${L}%`, height: `${T}%` }} transition={move} />
      <motion.span className="ly-spec-hatch" aria-hidden style={{ right: 0, top: 0, backgroundPosition: 'right top' }} animate={{ width: `${100 - R}%`, height: `${T}%` }} transition={move} />
      <motion.span className="ly-spec-hatch" aria-hidden style={{ left: 0, bottom: 0, backgroundPosition: 'left bottom' }} animate={{ width: `${L}%`, height: `${100 - B}%` }} transition={move} />
      <motion.span className="ly-spec-hatch" aria-hidden style={{ right: 0, bottom: 0, backgroundPosition: 'right bottom' }} animate={{ width: `${100 - R}%`, height: `${100 - B}%` }} transition={move} />
      <motion.span className="ly-spec-guide v" aria-hidden animate={{ left: `${L}%` }} transition={move} />
      <motion.span className="ly-spec-guide v" aria-hidden animate={{ left: `${R}%` }} transition={move} />
      <motion.span className="ly-spec-guide h" aria-hidden animate={{ top: `${T}%` }} transition={move} />
      <motion.span className="ly-spec-guide h" aria-hidden animate={{ top: `${B}%` }} transition={move} />
      {([[L, T], [R, T], [L, B], [R, B]] as const).map(([x, y], c) => (
        <motion.span key={c} className="ly-spec-knot" aria-hidden animate={{ left: `${x}%`, top: `${y}%` }} transition={move} />
      ))}

      <motion.div
        className="ly-spec-panel"
        animate={{ clipPath: shut ? 'inset(50% 50% 50% 50%)' : 'inset(0% 0% 0% 0%)' }}
        transition={move}
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={i}
            className={`ly-spec-screen ${f.cls}`}
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.01 } }}
          >
            <motion.h4
              initial={{ y: '60%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.35, ease: EASE }}
            >
              {f.name}
            </motion.h4>
            <ul>
              {WEIGHTS.map(([w, n], k) => (
                <motion.li
                  key={w}
                  style={{ fontWeight: n }}
                  initial={{ x: -14, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ duration: 0.7, delay: 0.55 + k * 0.12, ease: EASE }}
                >
                  <span aria-hidden>›</span>
                  {w}
                </motion.li>
              ))}
            </ul>
            <motion.p
              className="ly-spec-glyphs"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 1.05 }}
            >
              ABCDEFGHIJKLMNOPQRSTUVWXYZ
              <br />
              abcdefghijklmnopqrstuvwxyz
              <br />
              0123456789!#$%^&amp;*()
            </motion.p>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </motion.figure>
  )
}
