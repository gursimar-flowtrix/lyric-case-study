import { useEffect, useRef, useState, type ReactNode } from 'react'

const CELL = 120 // target block size in px; the grid adapts to the card
const STEPS = 6 // frames the reveal takes, a few blocks per frame
const FRAME = 45 // ms per frame

/**
 * Hover treatment for one mockup card, after Studio Freight's work grid: on
 * pointer-in and pointer-out, square blocks pop over the card in random
 * order, each one a coarse blurred "pixel" of what is under it, then pop off
 * again, leaving the card in full colour. Each block is a backdrop-filter
 * cell, so the live mockup underneath keeps running.
 * A hairline frames the card while hovered.
 */
export function SfHover({ label, children }: { label: string; children: ReactNode }) {
  const [on, setOn] = useState(false)
  const media = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const [dims, setDims] = useState({ c: 9, r: 6 })
  const timer = useRef<number>(0)

  useEffect(() => {
    const el = media.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => {
      const { width: w, height: h } = e.contentRect
      if (!w || !h) return
      const c = Math.max(3, Math.round(w / CELL))
      setDims({ c, r: Math.max(2, Math.round(h / (w / c))) })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  useEffect(() => () => window.clearTimeout(timer.current), [])

  /** Flip every block to `to` in shuffled batches; `done` runs after the last batch. */
  const wipe = (to: boolean, done?: () => void) => {
    window.clearTimeout(timer.current)
    const cells = Array.from(grid.current?.children ?? []) as HTMLElement[]
    const order = cells.map((_, i) => i).sort(() => Math.random() - 0.5)
    const per = Math.ceil(order.length / STEPS)
    let k = 0
    const step = () => {
      for (const i of order.slice(k, k + per)) cells[i].classList.toggle('on', to)
      k += per
      if (k < order.length) timer.current = window.setTimeout(step, FRAME)
      else done?.()
    }
    step()
  }

  /** One pass of blocks: they pop on in random order, then pop off again, leaving the card as it was. */
  const pass = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    wipe(true, () => {
      timer.current = window.setTimeout(() => wipe(false), FRAME * 2)
    })
  }
  const enter = () => {
    setOn(true)
    pass()
  }
  const leave = () => {
    setOn(false)
    pass()
  }

  return (
    <div
      className={`sf${on ? ' on' : ''}`}
      onPointerEnter={(e) => e.pointerType === 'mouse' && enter()}
      onPointerLeave={(e) => e.pointerType === 'mouse' && leave()}
      onFocus={enter}
      onBlur={leave}
      tabIndex={0}
      aria-label={label}
    >
      <div className="sf-box">
        <div ref={media} className="sf-media">
          {children}
        </div>
        <div ref={grid} className="sf-grid" aria-hidden style={{ gridTemplateColumns: `repeat(${dims.c}, 1fr)`, gridTemplateRows: `repeat(${dims.r}, 1fr)` }}>
          {Array.from({ length: dims.c * dims.r }, (_, i) => (
            <i key={i} />
          ))}
        </div>
        <i className="sf-frame" aria-hidden />
      </div>
    </div>
  )
}
