import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useAnimationControls, useInView } from 'framer-motion'
import fx from '../fx-content.json'
import { Tile } from './Tiles'
import { X, tempo } from './motion'

/**
 * "Flipper for X", built the way heydolfin.com/flipper works:
 *  - the role tabs autoplay with a progress bar (paused while hovered);
 *  - the four role cards run in an endless sideways marquee;
 *  - hovering a card grows its coloured corner circle across the card and
 *    swaps the question for Flipper's side of the conversation.
 * Like the Salesken homepage mockup, a demo cursor drives it until the
 * visitor moves into the tile; then they are in control.
 */
type Seg = { text: string; color?: string }
type Card = {
  eyebrow: { text: string; color: string }
  message: Seg[]
  avatar: { type: string; src: string; bg: string }
  ellipse: { src: string }
  buttons?: { text: string }[]
  list?: string[]
  link?: { text: string; color: string }
}
const CARDS = fx.cards as Record<string, Card>
const ROLES = fx.roles as { slug: string; tab: string; title: string; body: string; overlay: string; bg: string; cards: string[] }[]

const W = 972
const H = 624
const TAB_MS = 3800
const REPEAT = 3 // copies of the four cards in the marquee track

export function FlipperXTile() {
  return (
    <Tile className="fx-tile" label="Flipper for every role: tabs and chat cards">
      {() => <FlipperXInner />}
    </Tile>
  )
}

function FlipperXInner() {
  const box = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [s, setS] = useState(1)
  const [role, setRole] = useState(0)
  const [active, setActive] = useState<string | null>(null) // `${slot}` of the open card
  const user = false // visitor's pointer is inside
  const [paused, setPaused] = useState(false)
  const on = useInView(box, { amount: 0.55 })
  const cursor = useAnimationControls()

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setS(Math.max(e.contentRect.width / W, e.contentRect.height / H)))
    if (box.current) ro.observe(box.current)
    return () => ro.disconnect()
  }, [])

  // tab autoplay (paused while someone is pointing at the cards)
  const [tick, setTick] = useState(0)
  useEffect(() => {
    if (!on || !user || paused || active) return // the demo cursor drives the tabs itself
    const t = window.setTimeout(() => setRole((r) => (r + 1) % ROLES.length), TAB_MS * tempo.hold)
    return () => clearTimeout(t)
  }, [on, paused, active, role, tick])

  // where an element sits inside the unscaled stage
  const at = useCallback(
    (el: Element | null) => {
      const st = stage.current
      if (!el || !st) return null
      const a = el.getBoundingClientRect()
      const b = st.getBoundingClientRect()
      return { x: (a.left + a.width / 2 - b.left) / s, y: (a.top + a.height / 2 - b.top) / s }
    },
    [s],
  )

  // demo cursor: hover a card, read it, click the next tab, repeat
  useEffect(() => {
    if (!on || user) return
    let live = true
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
    const go = async (p: { x: number; y: number } | null, d = 1) => {
      if (!p || !live) return
      await cursor.start({ x: p.x, y: p.y, opacity: 1, transition: { duration: d, ease: [0.45, 0, 0.2, 1] } })
    }
    ;(async () => {
      await cursor.start({ x: 760, y: 560, opacity: 0, transition: { duration: 0 } })
      await wait(700)
      let r = role
      while (live) {
        await wait(1800 * tempo.hold)
        if (!live) break
        r = (r + 1) % ROLES.length
        const tab = stage.current?.querySelectorAll('.fx-tab')[r] ?? null
        await go(at(tab), 0.5)
        if (!live) break
        setRole(r)
        setPaused(false)
        setTick((t) => t + 1)
        await wait(1500 * tempo.hold)
      }
    })()
    return () => {
      live = false
      cursor.stop()
      cursor.start({ opacity: 0, transition: { duration: 0.2 } })
      setActive(null)
      setPaused(false)
    }
    // role is read once at start; the loop advances its own copy
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, user, at])

  const r = ROLES[role]
  const track = Array.from({ length: REPEAT }, () => r.cards).flat()
  return (
    <div
      ref={box}
      className="layer fx-box"
    >
      <AnimatePresence initial={false}>
        <motion.div key={r.slug} className="fx-bg" initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9, ease: X }}>
          <img src={r.bg} alt="" />
          <i style={{ backgroundImage: r.overlay }} />
        </motion.div>
      </AnimatePresence>
      <div ref={stage} className="fx" style={{ transform: `translate(-50%, -50%) scale(${s})` }}>
        <div className="fx-tabs" role="tablist">
          {ROLES.map((x, i) => (
            <button key={x.slug} role="tab" aria-selected={i === role} className={`fx-tab${i === role ? ' on' : ''}`} tabIndex={-1}>
              <span className="fx-pill" />
              {i === role && (
                <span className="fx-prog" key={`${role}-${tick}`} style={{ animationDuration: `${TAB_MS * tempo.hold}ms`, animationPlayState: on && !paused && !active ? 'running' : 'paused' }} />
              )}
              <span className="fx-tab-t">{x.tab}</span>
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={r.slug} className="fx-copy" initial="hidden" animate="show" exit="out">
            <motion.h3 variants={{ hidden: { opacity: 0, y: 10, filter: 'blur(6px)' }, show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.55, ease: X } }, out: { opacity: 0, y: -6, filter: 'blur(6px)', transition: { duration: 0.22 } } }}>
              {r.title}
            </motion.h3>
            <motion.p variants={{ hidden: { opacity: 0, y: 8, filter: 'blur(6px)' }, show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.55, ease: X, delay: 0.06 } }, out: { opacity: 0, filter: 'blur(6px)', transition: { duration: 0.2 } } }}>
              {r.body}
            </motion.p>
          </motion.div>
        </AnimatePresence>
        <div className="fx-rail">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={r.slug}
              className={`fx-track${paused || active ? ' hold' : ''}`}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.6, ease: X, delay: 0.1 } }}
              exit={{ opacity: 0, y: -14, transition: { duration: 0.25 } }}
              onPointerLeave={() => setActive(null)}
            >
              {track.map((id, i) => (
                <div
                  key={i}
                  data-slot={String(i)}
                  className={`fx-slot${active === String(i) ? ' is-open' : ''}`}
                >
                  <FxCard q={CARDS[`${id}-user`]} a={CARDS[`${id}-flipper`]} />
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
        <motion.div className="fx-cursor" animate={cursor} initial={{ opacity: 0 }} aria-hidden>
          <svg viewBox="0 0 24 24"><path d="M5 3l14 8-6.2 1.6L10 19z" fill="#0b1b22" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg>
        </motion.div>
      </div>
    </div>
  )
}

/** One card: the question at rest; on open, the circle floods it and Flipper's side fades in. */
function FxCard({ q, a }: { q: Card; a: Card }) {
  if (!q || !a) return null
  const Bubble = ({ c, cls }: { c: Card; cls: string }) => (
    <div className={`fx-msg ${cls}`}>
      <div className="fx-bub">
        <p>{c.message.map((m, i) => <span key={i} style={m.color ? { color: m.color } : undefined}>{m.text}</span>)}</p>
        {c.list && <ul>{c.list.map((l) => <li key={l}>{l}</li>)}</ul>}
        {c.link && <a style={{ color: c.link.color }}>{c.link.text}</a>}
        {c.buttons && <div className="fx-btns">{c.buttons.map((b) => <span key={b.text}>{b.text}</span>)}</div>}
      </div>
      <span className={`fx-av${c.avatar.type === 'flipper' ? ' is-bot' : ''}`} style={{ background: c.avatar.bg }}>
        <img src={c.avatar.src} alt="" />
      </span>
    </div>
  )
  return (
    <div className="fx-card">
      <img className="fx-circle" src={a.ellipse.src} alt="" />
      <p className="fx-eye" style={{ ['--eye' as string]: q.eyebrow.color }}>{q.eyebrow.text}</p>
      <div className="fx-msgs">
        <Bubble c={q} cls="fx-q" />
        <Bubble c={a} cls="fx-a" />
      </div>
    </div>
  )
}
