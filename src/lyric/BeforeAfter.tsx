import { motion } from 'framer-motion'
import { useRef, useState } from 'react'
const img = (f: string) => `./img/lyric/${f}.webp`

/** Figma 12:726: draggable before/after of the old and new Lyric homepage. */
export function BeforeAfter() {
  const box = useRef<HTMLDivElement>(null)
  const [p, setP] = useState(24)
  const move = (x: number) => {
    const r = box.current!.getBoundingClientRect()
    setP(Math.min(100, Math.max(0, ((x - r.left) / r.width) * 100)))
  }
  const down = (e: React.PointerEvent) => {
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    move(e.clientX)
  }
  return (
    <motion.figure
      className="ly-shot wide ly-ba"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className="ly-ba-l">BEFORE</span>
      <span className="ly-ba-r">AFTER</span>
      <div className="ly-ba-win">
        <div className="ly-ba-bar"><i /><i /><i /></div>
        <div
          className="ly-ba-view"
          ref={box}
          onPointerDown={down}
          onPointerMove={(e) => e.buttons && move(e.clientX)}
        >
          <img src={img('ba-after')} alt="The new Lyric homepage" draggable={false} />
          <img
            src={img('ba-before')}
            alt="The old Lyric homepage"
            draggable={false}
            style={{ clipPath: `inset(0 ${100 - p}% 0 0)` }}
          />
          <div className="ly-ba-div" style={{ left: `${p}%` }}>
            <span className="ly-ba-knob">
              <svg viewBox="0 0 10 10"><path d="M7 1 2 5l5 4z" fill="currentColor" /></svg>
              Drag
              <svg viewBox="0 0 10 10"><path d="M3 1l5 4-5 4z" fill="currentColor" /></svg>
            </span>
          </div>
        </div>
      </div>
    </motion.figure>
  )
}
