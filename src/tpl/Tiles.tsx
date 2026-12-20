import { MissionScroll } from './MissionScroll'
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { animate, motion, useInView, useMotionValue, useReducedMotion, type MotionValue } from 'framer-motion'
import { STAGGER, VIEW, VIEW_EAGER, X, introLeft, tempo, useParallax, useTileScroll, vCard } from './motion'
import { GrainGradient } from '../components/GrainGradient'
import { DolfinScreen, SCREEN_H, SCREEN_W } from '../components/DolfinLiveHero'
import { customerQuotes, swatches } from '../content'

/**
 * Gallery tile, as in the template: rises in with the card entrance, the
 * second tile of a pair waits a beat, and children get the tile's scroll
 * progress for parallax. Each tile is a slot for its own animation later.
 */
export function Tile({
  shape = 'wide',
  className = '',
  label,
  eager,
  children,
}: {
  shape?: 'wide' | 'tall'
  className?: string
  label?: string
  eager?: boolean
  children: (p: MotionValue<number>) => ReactNode
}) {
  const [ref, p] = useTileScroll()
  const [delay, setDelay] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    if (el?.parentElement?.classList.contains('row2') && el.previousElementSibling) setDelay(STAGGER * 1.5)
  }, [ref])
  // replay: once the card has fully left the screen, its contents are reset so every
  // animation inside plays again from the start the next time it scrolls into view
  const seen = useInView(ref, { amount: 0 })
  const [gen, setGen] = useState(0)
  const was = useRef(false)
  useEffect(() => {
    if (seen) was.current = true
    else if (was.current) { was.current = false; setGen((g) => g + 1) }
  }, [seen])
  return (
    <motion.div
      ref={ref}
      className={`tile ${shape} ${className}`}
      initial="hidden"
      whileInView="show"
      viewport={eager ? VIEW_EAGER : VIEW}
      variants={{ ...vCard, show: () => ({ ...(vCard.show as object), transition: { duration: 1, ease: X, delay: delay + introLeft() } }) }}
      aria-label={label}
      role={label ? 'img' : undefined}
    >
      <Fragment key={gen}>{children(p)}</Fragment>
    </motion.div>
  )
}

/** A Dolfin visual exported from Figma, with the template's gentle parallax. */
export function ImageTile({ src, label, shape = 'wide', amount = 3 }: { src: string; label: string; shape?: 'wide' | 'tall'; amount?: number }) {
  return (
    <Tile shape={shape} label={label}>
      {(p) => <ParallaxImg p={p} src={src} amount={amount} />}
    </Tile>
  )
}
function ParallaxImg({ p, src, amount }: { p: MotionValue<number>; src: string; amount: number }) {
  const y = useParallax(p, amount)
  return (
    <motion.div className="layer" style={{ y, scale: 1.06 }}>
      <img className="layer" src={src} alt="" draggable={false} loading="lazy" />
    </motion.div>
  )
}

/* ───────── 1. Hero mockup: the laptop shows Dolfin's live hero, rebuilt in code ───────── */

// Mockup image (1944×1248) and the laptop screen's corners in it: TL, TR, BR, BL.
const MOCK_W = 1944
const MOCK_H = 1248
const SCREEN: [number, number][] = [
  [453, 285],
  [1527, 80],
  [1533, 1015],
  [470, 1001],
]

/** CSS matrix3d that maps a w×h box onto a quad (projective / homography). */
function quadMatrix(w: number, h: number, q: [number, number][]) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3
  const den = dx1 * dy2 - dx2 * dy1
  const g = (dx3 * dy2 - dx2 * dy3) / den
  const k = (dx1 * dy3 - dx3 * dy1) / den
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3
  const d = y1 - y0 + g * y1, e = y3 - y0 + k * y3
  return `matrix3d(${a / w},${d / w},0,${g / w},${b / h},${e / h},0,${k / h},0,0,1,0,${x0},${y0},0,1)`
}
const SCREEN_MATRIX = quadMatrix(SCREEN_W, SCREEN_H, SCREEN)

export function LiveTile() {
  return (
    <Tile eager label="Dolfin homepage hero, live on a laptop">
      {(p) => <LiveInner p={p} />}
    </Tile>
  )
}
function LiveInner({ p }: { p: MotionValue<number> }) {
  const y = useParallax(p, 3)
  const box = useRef<HTMLDivElement>(null)
  const [s, setS] = useState(0.47)
  const inView = useInView(box, { once: true, amount: 0.3 })
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setS(e.contentRect.width / MOCK_W))
    if (box.current) ro.observe(box.current)
    return () => ro.disconnect()
  }, [])
  return (
    <motion.div ref={box} className="layer" style={{ y, scale: 1.06 }}>
      <div className="mock" style={{ width: MOCK_W, height: MOCK_H, transform: `scale(${s})` }}>
        <img src="./img/hero-mockup.webp" alt="" width={MOCK_W} height={MOCK_H} draggable={false} />
        <MockAmbient />
        <div className="mock-screen" style={{ width: SCREEN_W, height: SCREEN_H, transform: SCREEN_MATRIX }}>
          <DolfinScreen play={inView} />
        </div>
      </div>
    </motion.div>
  )
}

/**
 * Quiet life around the laptop, kept off the screen so the mockup stays the
 * focus: a slow light drift across the backdrop, the sprout swaying, and a
 * small glint now and then travelling along each glass ribbon.
 */
/**
 * Quiet life around the laptop, kept off the screen so the mockup stays the
 * focus: a slow light drift across the backdrop, the sprout swaying, and a
 * small glint now and then travelling along each glass ribbon.
 */
function MockAmbient() {
  return (
    <div className="mock-amb" aria-hidden>
      <div className="mock-patch mock-rib-l" style={{ backgroundImage: 'url(./img/hero-mockup.webp)' }} />
      <div className="mock-patch mock-rib-r" style={{ backgroundImage: 'url(./img/hero-mockup.webp)' }} />
      <div className="mock-patch mock-sprout" style={{ backgroundImage: 'url(./img/hero-mockup.webp)' }} />
    </div>
  )
}

/* ───────── Cards tile: customer quotes drifting across a navy grain field ───────── */

export function QuotesTile({ tall }: { tall?: boolean }) {
  const row = [...customerQuotes, ...customerQuotes]
  return (
    <Tile shape={tall ? 'tall' : 'wide'} className={`tile-cards${tall ? ' qt-tall' : ''}`} label="What Dolfin’s customers say">
      {() => (
        <>
          <div className="layer">
            <GrainGradient
              colors={tall ? ['#9FE03B', '#BEF04E', '#3398A7', '#007E8A'] : ['#001722', '#002233', '#007E8A', '#3398A7']}
              grain={0.08}
              speed={0.6}
              pointer={0.25}
            />
          </div>
          <div className="qt-track" aria-hidden>
            {row.map((q, i) => (
              <figure key={i} className="qt-card">
                <blockquote>“{q.quote}”</blockquote>
                <figcaption>
                  <b>{q.name}</b>
                  <span>{q.role}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </>
      )}
    </Tile>
  )
}

/* ───────── 2. "We bridge the gap": rebuilt from the Figma layers ───────── */

const BW_W = 972
const BW_H = 624
const LINES = ['We bridge the gap', 'between human ambition', 'and business goals.']

export function BonusTile() {
  return (
    <Tile label="We bridge the gap between human ambition and business goals">
      {(p) => <BonusInner p={p} />}
    </Tile>
  )
}
function BonusInner({ p }: { p: MotionValue<number> }) {
  const y = useParallax(p, 3)
  const box = useRef<HTMLDivElement>(null)
  const [s, setS] = useState(1)
  const on = useInView(box, { once: true, amount: 0.75 })
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setS(Math.max(e.contentRect.width / BW_W, e.contentRect.height / BW_H)))
    if (box.current) ro.observe(box.current)
    return () => ro.disconnect()
  }, [])
  const a = on ? 'show' : 'hidden'
  return (
    <div ref={box} className="layer bw-box">
      <motion.img className="bw-photo" src="./img/bw-photo.webp" alt="" style={{ y, scale: 1.08 }} draggable={false} />
      <div className="bw-shade" />
      <div className="bw" style={{ transform: `translate(-50%, -50%) scale(${s})` }}>
        {/* message card */}
        <motion.div className="bw-msg" initial="hidden" animate={a}>
          <motion.span
            className="bw-smile"
            variants={{ hidden: { scale: 0, rotate: -30 }, show: { scale: 1, rotate: 0, transition: { type: 'spring', stiffness: 380, damping: 14, delay: 0.35 } } }}
          >
            <img src="./img/bw-smile.svg" alt="" />
          </motion.span>
          <motion.div
            className="bw-card"
            style={{ transformOrigin: '0 0' }}
            variants={{ hidden: { opacity: 0, scale: 0.6, y: 10 }, show: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.7, ease: X, delay: 0.5 } } }}
          >
            <div className="bw-row">
              <motion.p variants={{ hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: X, delay: 0.85 } } }}>
                You’re one step away from unlocking the Quarterly Bonus!
                <br />
                Reach it and you’ll earn 2,000€—enough to hit your personal goal!
              </motion.p>
              <div className="bw-ring">
                <img className="bw-car" src="./img/bw-car.png" alt="" />
                <svg viewBox="0 0 70.25 70.25">
                  <circle cx="35.13" cy="35.13" r="31.93" stroke="#EDEDED" strokeWidth="6.39" fill="none" />
                  <motion.circle
                    cx="35.13" cy="35.13" r="31.93" stroke="#F9A8D4" strokeWidth="6.39" fill="none" strokeLinecap="round"
                    transform="rotate(-90 35.13 35.13)"
                    variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1, transition: { duration: 1.8, ease: X, delay: 1.1 } } }}
                  />
                </svg>
              </div>
            </div>
            <motion.button
              type="button"
              tabIndex={-1}
              className="bw-cta"
              variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: X, delay: 1.3 } } }}
            >
              <span>Show best deals to hit my bonus</span>
            </motion.button>
          </motion.div>
        </motion.div>
        {/* headline + plus signs */}
        <div className="bw-foot">
          <h3 className="bw-h">
            {LINES.map((l, i) => (
              <span key={i} className="bw-line">
                <motion.span
                  initial={{ y: '105%' }}
                  animate={on ? { y: '0%' } : undefined}
                  transition={{ duration: 0.9, ease: X, delay: 0.15 + i * 0.12 }}
                >
                  {l}
                </motion.span>
              </span>
            ))}
          </h3>
          <div className="bw-plus">
            {[0, 1, 2].map((i) => (
              <motion.svg
                key={i}
                viewBox="0 0 44.7 44.7"
                initial={{ opacity: 0, scale: 0.4, rotate: -90 }}
                animate={on ? { opacity: 1, scale: 1, rotate: 0 } : undefined}
                transition={{ duration: 0.8, ease: X, delay: 0.5 + i * 0.12 }}
              >
                <g className={`bw-plus-i bw-plus-${i}`}>
                  <path d="M42.4 14.4H32.6c-1.3 0-2.3-1-2.3-2.3V2.3c0-1.3-1-2.3-2.3-2.3H16.7c-1.3 0-2.3 1-2.3 2.3v9.8c0 1.3-1 2.3-2.3 2.3H2.3C1 14.4 0 15.4 0 16.7v11.4c0 1.3 1 2.3 2.3 2.3h9.8c1.3 0 2.3 1 2.3 2.3v9.8c0 1.3 1 2.3 2.3 2.3h11.4c1.3 0 2.3-1 2.3-2.3v-9.8c0-1.3 1-2.3 2.3-2.3h9.8c1.3 0 2.3-1 2.3-2.3V16.7c0-1.3-1-2.3-2.3-2.3z" fill="#F9F8F5" />
                </g>
              </motion.svg>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ───────── Customer quotes column (Figma "Testimonials"): endless upward scroll ───────── */

const FIG_QUOTES = [
  { q: 'With Dolfin we have managed to increase the impact that commissions have on the motivation of our teams and save dozens of hours each month in managing the process for admins.', n: 'Carlos Edo', r: 'CRO at Sesame', a: './img/qa-1.webp', more: true },
  { q: 'With Dolfin, we scaled revenue operations without adding headcount, built trust at scale by giving reps real-time visibility into commissions, and motivated performance by finally making the carrot visible.', n: 'Frédéric Cadet', r: 'CRO at Amenitiz', a: './img/qa-2.webp', more: true },
  { q: 'We have seen a significant increase in agent satisfaction, with an adoption rate of 80% MAU. Our team now has real-time access to goal achievement, which has elevated their motivation and performance', n: 'Juan-Galo Macià', r: 'CEO of Engel & Völkers Iberia & Latam', a: './img/qa-3.webp', more: true },
  { q: 'In a year where we rolled out seven different tools, Dolfin was by far the best implementation experience. It turned a high-stress monthly task into a process characterized by total calm and confidence for both our admins and our reps.', n: 'Jan Göbel', r: 'Head of Operations at Aufinity Group', a: './img/qa-4.webp', more: false },
  { q: 'Dolfin gave us the visibility and control we were missing across our mortgage advisor sales compensation. What used to take days of manual work is now automated, transparent, and scalable - allowing our teams to focus on performance instead of admin work', n: 'Matthias Knoche', r: 'COO at McMakler Finanz', a: './img/qa-5.webp', more: false },
]
export function QuoteColumnTile() {
  return (
    <Tile shape="tall" className="qc-tile" label="What Dolfin’s customers say">
      {() => <QuoteColumnInner />}
    </Tile>
  )
}
function QuoteColumnInner() {
  const box = useRef<HTMLDivElement>(null)
  const [s, setS] = useState(1)
  const [h, setH] = useState(600)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => { const k = e.contentRect.width / 474; setS(k); setH(e.contentRect.height / k) })
    if (box.current) ro.observe(box.current)
    return () => ro.disconnect()
  }, [])
  // one quote open in the middle, its neighbours folded into slim bars above and below;
  // every few seconds the open card folds up and the next bar unfolds into the open card
  const reduce = useReducedMotion()
  const on = useInView(box, { amount: 0.4 })
  const N = FIG_QUOTES.length
  // k counts up forever; the quote shown is k mod N. The column holds cards k-2..k+2 edge to edge
  const [k, setK] = useState(0)
  useEffect(() => {
    if (!on || reduce) return
    const t = setTimeout(() => setK((i) => i + 1), 4600 * tempo.hold)
    return () => clearTimeout(t)
  }, [on, k, reduce])
  // measure each quote's open height once (hidden copies)
  const meas = useRef<HTMLDivElement>(null)
  const [hs, setHs] = useState<number[] | null>(null)
  useLayoutEffect(() => {
    const m = () => { const el = meas.current; if (el) setHs(Array.from(el.children).map((c) => (c as HTMLElement).offsetHeight)) }
    m(); document.fonts?.ready.then(m)
  }, [])
  const BAR = 64, GAP = 14
  const EASE = [0.65, 0, 0.35, 1] as const
  const D = 1.25
  const q = (j: number) => FIG_QUOTES[((j % N) + N) % N]
  const card = (t: (typeof FIG_QUOTES)[number], open: boolean) => (<>
    <motion.div className="qc-fold-body" initial={false} animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0, filter: open ? 'blur(0px)' : 'blur(4px)' }}
      transition={{ height: { duration: D, ease: EASE }, opacity: { duration: open ? 0.7 : 0.45, delay: open ? 0.55 : 0 }, filter: { duration: open ? 0.7 : 0.45, delay: open ? 0.55 : 0 } }}>
      <blockquote>"{t.q}"</blockquote>
    </motion.div>
    <figcaption>
      <motion.img src={t.a} alt="" initial={false} animate={{ width: open ? 48 : 34, height: open ? 48 : 34 }} transition={{ duration: D, ease: EASE }} />
      <span><b>{t.n}</b><small>{t.r}</small></span>
    </figcaption>
    {t.more && (
      <motion.div className="qc-fold-body qc-more" initial={false} animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
        transition={{ height: { duration: D, ease: EASE }, opacity: { duration: 0.5, delay: open ? 0.75 : 0 } }}>
        <em>Read the full Story</em>
      </motion.div>
    )}
  </>)
  // camera: keep the open card (third in the column) centred
  const cam = useMotionValue(0)
  const target = (kk: number) => h / 2 - (hs ? hs[((kk % N) + N) % N] : 300) / 2 - 2 * (BAR + GAP)
  const prevK = useRef(k)
  useLayoutEffect(() => {
    if (!hs) return
    if (prevK.current !== k) {
      // the column dropped its top card: shift up by one bar so nothing jumps, then glide
      cam.jump(cam.get() + (BAR + GAP) * (k - prevK.current))
      prevK.current = k
      const c = animate(cam, target(k), { duration: D, ease: EASE })
      return () => c.stop()
    }
    cam.jump(target(k))
  }, [k, hs, h]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div ref={box} className="layer qc-box">
      <div className="qc" style={{ transform: `translateX(-50%) scale(${s})`, height: h }}>
        <div ref={meas} className="qc-meas" aria-hidden>
          {FIG_QUOTES.map((t, i) => <figure key={i} className="qc-card">{card(t, true)}</figure>)}
        </div>
        {hs && (
          <motion.div className="qc-col" style={{ y: cam }}>
            {[-2, -1, 0, 1, 2].map((d) => {
              const j = k + d
              const open = d === 0
              return (
                <motion.figure key={j} className={`qc-card${open ? '' : ' qc-fold'}`} aria-hidden={!open}
                  initial={{ opacity: 0 }} animate={{ opacity: open ? 1 : Math.abs(d) === 1 ? 0.85 : 0 }} transition={{ duration: D, ease: EASE }}>
                  {card(q(j), open)}
                </motion.figure>
              )
            })}
          </motion.div>
        )}
      </div>
    </div>
  )
}

/* ───────── Flipper chat (Figma Section 10, left): answer reveals, the input types questions ───────── */

const FL_PARAS = [
  'Your current plan rewards revenue growth, but it may not drive the behaviours you want next quarter.',
  'Top performers are already reaching accelerators early, while mid-tier reps have limited incentive to stretch beyond their base target. The bonus structure is also weighted toward volume, but not enough toward margin or strategic product adoption.',
  'I’d recommend adjusting the tier thresholds, adding a challenge for priority products, and capping accelerators earlier to keep payouts aligned with budget.',
  'Want me to simulate the impact of these changes before you launch the plan?',
]
const FL_ASKS = ['Yes, simulate it for Q3', 'Which reps gain the most?', 'Show the budget impact']

function useStage(w: number, mode: 'width' | 'cover' = 'width') {
  const box = useRef<HTMLDivElement>(null)
  const [s, setS] = useState(1)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => {
      const r = e.contentRect
      setS(mode === 'width' ? r.width / w : Math.max(r.width / w, r.height / 600))
    })
    if (box.current) ro.observe(box.current)
    return () => ro.disconnect()
  }, [w, mode])
  return [box, s] as const
}

function Typing({ on, lines }: { on: boolean; lines: string[] }) {
  const [txt, setTxt] = useState('')
  useEffect(() => {
    if (!on) return
    let li = 0, ci = 0, dir = 1, t = 0
    const tick = () => {
      const line = lines[li]
      if (dir === 1) {
        ci++
        setTxt(line.slice(0, ci))
        if (ci >= line.length) { dir = -1; t = window.setTimeout(tick, 1800); return }
        t = window.setTimeout(tick, 55 + Math.random() * 50)
      } else {
        ci--
        setTxt(line.slice(0, ci))
        if (ci <= 0) { dir = 1; li = (li + 1) % lines.length; t = window.setTimeout(tick, 600); return }
        t = window.setTimeout(tick, 22)
      }
    }
    t = window.setTimeout(tick, 2600)
    return () => clearTimeout(t)
  }, [on, lines])
  return (
    <p className={txt ? 'fl-typed' : 'fl-ph'}>
      {txt || 'Ask Flipper...'}
      {txt && <i className="fl-caret" />}
    </p>
  )
}

/**
 * The Flipper drawer, shared by both chat tiles. Entrance, in order: the
 * drawer rises from below, the brand pill and BETA badge pop, the header
 * icons drop in one by one, then the conversation, then the input starts typing.
 */
function FlipperDrawer({ on, className, children, asks }: { on: boolean; className: string; children: ReactNode; asks: string[] }) {
  const pop = (d: number) => ({ initial: { opacity: 0, scale: 0.6 }, animate: on ? { opacity: 1, scale: 1 } : undefined, transition: { type: 'spring' as const, stiffness: 420, damping: 22, delay: d } })
  return (
    <motion.div
      className={`fl-drawer ${className}`}
      initial={{ y: 140, opacity: 0 }}
      animate={on ? { y: 0, opacity: 1 } : undefined}
      transition={{ duration: 0.9, ease: X }}
    >
      <div className="fl-head">
        <motion.div className="fl-brand" {...pop(0.55)} style={{ transformOrigin: '0 50%' }}>
          <span className="fl-logo"><img src="./img/bw-smile.svg" alt="" /></span>
          <b>Flipper</b>
        </motion.div>
        <motion.span className="fl-beta" {...pop(0.7)}>BETA</motion.span>
        <div className="fl-actions">
          {['edit', 'history', 'max', 'close'].map((n, i) => (
            <motion.img key={n} src={`./img/fl/${n}.svg`} alt="" initial={{ opacity: 0, y: -8 }} animate={on ? { opacity: 1, y: 0 } : undefined} transition={{ duration: 0.45, ease: X, delay: 0.8 + i * 0.08 }} />
          ))}
        </div>
      </div>
      <div className="fl-body">{children}</div>
      <motion.div className="fl-input" initial={{ opacity: 0, y: 12 }} animate={on ? { opacity: 1, y: 0 } : undefined} transition={{ duration: 0.6, ease: X, delay: 1.1 }}>
        <Typing on={on} lines={asks} />
      </motion.div>
    </motion.div>
  )
}
const fadeUp = (on: boolean, d: number) => ({ initial: { opacity: 0, y: 10 }, animate: on ? { opacity: 1, y: 0 } : undefined, transition: { duration: 0.7, ease: X, delay: d } })

export function FlipperChatTile() {
  return (
    <Tile shape="tall" className="fl-tile" label="Asking Flipper about a comp plan">
      {() => <FlipperChatInner />}
    </Tile>
  )
}
function FlipperChatInner() {
  const [box, s] = useStage(474)
  const on = useInView(box, { once: true, amount: 0.6 })
  return (
    <div ref={box} className="layer fl-box">
      <img className="fl-bg" src="./img/fl/chat-bg.webp" alt="" />
      <div className="fl" style={{ transform: `translateX(-50%) scale(${s})` }}>
        <FlipperDrawer on={on} className="fl-d-chat" asks={FL_ASKS}>
          {FL_PARAS.map((t, i) => <motion.p key={i} {...fadeUp(on, 1.2 + i * 0.4)}>{t}</motion.p>)}
        </FlipperDrawer>
      </div>
    </div>
  )
}

/* ───────── Workflow builder (Figma Section 5, left): blocks build top-down ───────── */

const WF = [
  { icon: 'play', title: 'Start when...', rows: [[['Invoice'], ['is', 'g'], ['Paid', 'n']]] },
  {
    icon: 'filter',
    title: 'Continue only if...',
    rows: [
      [['Type'], ['is', 'g'], ['Subscription', 'n']],
      [['Contract type'], ['is not', 'r'], ['Renewal', 'n']],
      [['Contract length'], ['greater than', 't'], ['24 months', 'n']],
    ],
  },
]
function WfIcon({ k }: { k: string }) {
  const p = { fill: 'none', stroke: '#84cc16', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  if (k === 'play') return <svg viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z" {...p} /></svg>
  if (k === 'filter') return <svg viewBox="0 0 24 24"><path d="M3.5 5h17l-6.6 7.8V19l-3.8 1.8v-8z" {...p} /></svg>
  return <svg viewBox="0 0 24 24"><path d="M19 5 5 19" {...p} /><circle cx="6.5" cy="6.5" r="1.6" fill="#84cc16" /><circle cx="17.5" cy="17.5" r="1.6" fill="#84cc16" /></svg>
}
const Help = () => <svg className="wf-help" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="#94a3b8" strokeWidth="1.6" /><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6M12 17h.01" fill="none" stroke="#94a3b8" strokeWidth="1.6" strokeLinecap="round" /></svg>

export function WorkflowTile() {
  return (
    <Tile shape="tall" className="wf-tile" label="Commission workflow builder">
      {() => <WorkflowInner />}
    </Tile>
  )
}
function WorkflowInner() {
  const [box, s] = useStage(474)
  const seen = useInView(box, { once: true, amount: 0.5 })
  const reduce = useReducedMotion()
  // loops: every pass remounts the flow so it builds again
  const [pass, setPass] = useState(0)
  useEffect(() => {
    if (!seen || reduce) return
    const t = setTimeout(() => setPass((n) => n + 1), 9000)
    return () => clearTimeout(t)
  }, [seen, pass, reduce])
  return (
    <div ref={box} className="layer wf-box">
      <div className="wf" style={{ transform: `translateX(-50%) scale(${s})` }}>
        {seen && <WorkflowBuild key={pass} reduce={!!reduce} vis={(box.current?.clientHeight ?? 600) / s} />}
      </div>
    </div>
  )
}
const WF_EASE = [0.65, 0, 0.35, 1] as const
function WorkflowBuild({ reduce, vis }: { reduce: boolean; vis: number }) {
  const on = true
  const T = (i: number) => 0.4 + i * 1.5 // each block's start
  const col = useRef<HTMLDivElement>(null)
  const cam = useMotionValue(120)
  // camera: follow the newest block (keep it around the middle), then pull back to show the whole flow
  useEffect(() => {
    const el = col.current
    if (!el) return
    if (reduce) { cam.set((vis - el.offsetHeight) / 2 - el.offsetTop); return }
    const blocks = Array.from(el.querySelectorAll<HTMLElement>('.wf-block'))
    // where the finished flow sits: centred in the card
    const end = (vis - el.offsetHeight) / 2 - el.offsetTop
    const ts: ReturnType<typeof setTimeout>[] = []
    blocks.forEach((b, i) => {
      ts.push(setTimeout(() => {
        const mid = b.offsetTop + b.offsetHeight / 2
        animate(cam, Math.max(end, Math.min(120, vis / 2 - mid)), { duration: 1.1, ease: WF_EASE })
      }, (T(i) - 0.15) * 1000))
    })
    ts.push(setTimeout(() => animate(cam, end, { duration: 1.3, ease: WF_EASE }), (T(blocks.length - 1) + 1.6) * 1000))
    return () => ts.forEach(clearTimeout)
  }, [cam, reduce, vis])
  const block = (i: number, title: string, icon: string, body: ReactNode) => (
    <motion.div className="wf-block" initial={{ opacity: 0, y: 36, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.8, ease: X, delay: T(i) }}>
      <div className="wf-h">
        <motion.span className="wf-ic" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease: X, delay: T(i) + 0.2 }}>
          <WfIcon k={icon} />
        </motion.span>
        {/* the title wipes in left to right with a soft leading edge */}
        <motion.b initial={{ maskPosition: '100% 0' } as never} animate={{ maskPosition: '0% 0' } as never} transition={{ duration: 0.9, ease: 'linear', delay: T(i) + 0.3 }}
          style={{ WebkitMaskImage: 'linear-gradient(90deg, #000 40%, transparent 60%)', WebkitMaskSize: '260% 100%', maskImage: 'linear-gradient(90deg, #000 40%, transparent 60%)', maskSize: '260% 100%' }}>{title}</motion.b>
        <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: T(i) + 0.6 }} style={{ display: 'grid' }}><Help /></motion.span>
      </div>
      <div className="wf-b">{body}</div>
    </motion.div>
  )
  const arrow = (i: number) => (
    <div className="wf-arrow">
      <svg viewBox="0 0 16 24">
        <motion.path d="M8 2v19M3 16l5 5 5-5" fill="none" stroke="#c5d3df" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 0.5, ease: X, delay: T(i) + 1.05 }} />
      </svg>
    </div>
  )
  return (
    <motion.div ref={col} className="wf-col" style={{ y: cam }}>
      {WF.map((b, i) => (
        <div key={i}>
          {block(i, b.title, b.icon, b.rows.map((row, r) => (
            <div className="wf-row" key={r}>
              {row.map(([t, c], k) => (
                <motion.span key={k} className={c ? `wf-chip wf-${c}` : 'wf-lbl'} initial={{ opacity: 0, x: -6 }} animate={{ opacity: on ? 1 : 0, x: 0 }} transition={{ duration: 0.45, ease: X, delay: T(i) + 0.55 + r * 0.12 + k * 0.06 }}>
                  {t}
                </motion.span>
              ))}
            </div>
          )))}
          {arrow(i)}
        </div>
      ))}
      {block(2, 'Calculate commission', 'pct', (
        <motion.div className="wf-table" {...fadeUp(on, T(2) + 0.55)}>
          <div className="wf-tr wf-th"><span>Attainment</span><span>Commission rate</span></div>
          <div className="wf-tr"><span>&lt;35%</span><span>2%</span></div>
        </motion.div>
      ))}
    </motion.div>
  )
}

/* ───────── Flipper answer (Figma Section 5, right) ───────── */

export function FlipperAnswerTile() {
  return (
    <Tile shape="tall" className="fa-tile" label="Flipper explains a metric">
      {() => <FlipperAnswerInner />}
    </Tile>
  )
}
function FlipperAnswerInner() {
  const [box, s] = useStage(474)
  const on = useInView(box, { once: true, amount: 0.6 })
  return (
    <div ref={box} className="layer fl-box">
      <img className="fa-bg" src="./img/wf/panel-bg.webp" alt="" />
      <div className="fl" style={{ transform: `translateX(-50%) scale(${s})` }}>
        <div className="fa-wrap">
          <FlipperDrawer on={on} className="fl-d-answer" asks={['Show my Expansion Revenue', 'Which deals count as new?']}>
            <motion.div className="fa-user" {...fadeUp(on, 1.2)}>
              <img src="./img/wf/lana.webp" alt="" />
              <p>Why doesn’t the deal 263 “ACME – Enterprise Plan (Q1)” count towards my “New Revenue” metric?</p>
            </motion.div>
            <div className="fa-ans">
              <motion.p {...fadeUp(on, 1.8)}>The deal is excluded from the “New Revenue” metric because it does not meet the metric’s qualification rules.</motion.p>
              <motion.p {...fadeUp(on, 2.1)}>Here’s the breakdown:</motion.p>
              <ul>
                <motion.li {...fadeUp(on, 2.35)}><b>Metric definition: </b>The “New Revenue” metric only includes revenue from new customers.</motion.li>
                <motion.li {...fadeUp(on, 2.55)}><b>Account history:</b> The account “ACME Corp” already had a Closed Won deal in November last year.</motion.li>
                <motion.li {...fadeUp(on, 2.75)}><b>Metric logic: </b>Since this account is not classified as a new customer, the revenue from this deal is categorized as Expansion, not New Revenue.</motion.li>
              </ul>
              <motion.p {...fadeUp(on, 3)}>For this reason, the deal does not contribute to your “New Revenue” metric, although it may count toward other metrics such as “Expansion Revenue” or “Total Revenue.”</motion.p>
            </div>
          </FlipperDrawer>
        </div>
      </div>
    </div>
  )
}

/* ───────── Mission phone (Figma Section 10, right): the screen scrolls ───────── */

// Screen rect inside phone.webp (1024×1536): left, top, width, height.
const PH = { x: 316, y: 216, w: 437, h: 1015 }

export function MissionPhoneTile() {
  return (
    <Tile shape="tall" className="ph-tile" label="Dolfin mission page scrolling on a phone">
      {(p) => <MissionPhoneInner p={p} />}
    </Tile>
  )
}
function MissionPhoneInner({ p }: { p: MotionValue<number> }) {
  const [box, s] = useStage(474)
  const y = useParallax(p, 2)
  const on = useInView(box, { once: false, amount: 0.5 })
  const k = (s * 514) / 1024 // phone.webp px → tile px
  return (
    <div ref={box} className="layer ph-box">
      <motion.div className="layer" style={{ y }}>
      <div className="ph" style={{ width: 1024, height: 1536, transform: `translateX(-50%) scale(${k})`, top: -45 * s }}>
        <img src="./img/fl/phone.webp" alt="" draggable={false} />
        <div className="ph-screen" style={{ left: PH.x, top: PH.y, width: PH.w, height: PH.h }}>
          <div className="ph-status">
            <b>9:41</b>
            <span className="ph-island" />
            <span className="ph-icons">
              <svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
              <svg viewBox="0 0 16 12"><path d="M8 11.5 5.6 9a3.4 3.4 0 0 1 4.8 0zM3.5 6.9a6.4 6.4 0 0 1 9 0l-1.4 1.4a4.4 4.4 0 0 0-6.2 0zM1.3 4.6a9.6 9.6 0 0 1 13.4 0l-1.4 1.4a7.6 7.6 0 0 0-10.6 0z" /></svg>
              <svg viewBox="0 0 27 12"><rect x=".5" y=".5" width="22" height="11" rx="3" fill="none" stroke="currentColor" opacity=".45" /><rect x="2" y="2" width="16" height="8" rx="1.8" /><rect x="24" y="4" width="2" height="4" rx="1" opacity=".45" /></svg>
            </span>
          </div>
          <div className="ph-scroll">{on && <MissionScroll />}</div>
        </div>
      </div>
      </motion.div>
    </div>
  )
}

/* ───────── Complexity tile (Figma: multi-currency + "Complexity?") ───────── */

const TOPICS = [
  ['Clawbacks', 'True-up', 'Multi-currency', 'On Target Earnings', 'Multitiers', 'Payment installments', 'Decelerators'],
  ['Approvals', 'Overrides', 'Data health check', 'Bonuses', 'SPIFs', 'Accelerators', 'Mid-period changes', 'Splits'],
  ['Multipliers', 'Employee leaves', 'Simulations', 'Manual adjustments', 'Prorations', 'Ramp up', 'Retroactive changes'],
]
const CX_W = 972
const CX_H = 624

export function ComplexityTile() {
  return (
    <Tile className="cx-tile" label="Multi-currency, with control. Complexity is part of the game.">
      {() => <ComplexityInner />}
    </Tile>
  )
}
function ComplexityInner() {
  const box = useRef<HTMLDivElement>(null)
  const [s, setS] = useState(1)
  const on = useInView(box, { once: true, amount: 0.6 })
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setS(Math.min(e.contentRect.width / CX_W, e.contentRect.height / CX_H)))
    if (box.current) ro.observe(box.current)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={box} className="layer cx-box">
      <div className="cx" style={{ transform: `translate(-50%, -50%) scale(${s})` }}>
        <div className="cx-h">
          <Currency on={on} />
          <RevealCopy on={on} delay={1.5} title={['Multi-currency,', 'with control.']}>
            Use live exchange rates or set your own — Dolfin gives you full control over how conversions are applied, so everything stays consistent and predictable.
          </RevealCopy>
        </div>
        <div className="cx-g">
          <img className="cx-bg" src="./img/cx-bg.webp" alt="" />
          <RevealCopy on={on} delay={0.3} className="cx-copy-g" title={['Complexity?', 'Is part of the game']}>
            Compensation is complex by nature — changing plans, edge cases, constant updates. Dolfin manages it behind the scenes, keeping everything consistent and up to date, so you don’t have to deal with the complexity yourself.
          </RevealCopy>
          <div className="cx-topics" aria-hidden>
            {TOPICS.map((row, r) => (
              <div key={r} className={`cx-row cx-row-${r}`}>
                {[...row, ...row].map((t, i) => <span key={i}>{t}</span>)}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/** Title lines slide up from a mask, then the body fades up: the same quiet reveal as the bonus tile. */
function RevealCopy({ on, delay, title, className = '', children }: { on: boolean; delay: number; title: string[]; className?: string; children: ReactNode }) {
  return (
    <div className={`cx-copy ${className}`}>
      <h4>
        {title.map((l, i) => (
          <span key={i} className="bw-line">
            <motion.span initial={{ y: '105%' }} animate={on ? { y: '0%' } : undefined} transition={{ duration: 0.9, ease: X, delay: delay + i * 0.12 }}>
              {l}
            </motion.span>
          </span>
        ))}
      </h4>
      <motion.p initial={{ opacity: 0, y: 10 }} animate={on ? { opacity: 1, y: 0 } : undefined} transition={{ duration: 0.8, ease: X, delay: delay + 0.35 }}>
        {children}
      </motion.p>
    </div>
  )
}

// The euro splits into £ / $ / € for three reps: dashed branches draw in,
// then a small pulse keeps travelling down each one.
const TRUNK = 'M206 76 V112'
const BRANCHES = ['M206 112 Q206 124 194 124 H76 Q44 124 44 156 V228', 'M206 112 V228', 'M206 112 Q206 124 218 124 H330 Q362 124 362 156 V228']
const TIPS = [44, 206, 362]
const PEOPLE = [
  { x: 44, sym: '£', bg: '#F9A8D4', face: './img/face-1.webp' },
  { x: 206, sym: '$', bg: '#7FD3DB', face: './img/face-2.webp' },
  { x: 362, sym: '€', bg: '#DAFF87', face: './img/face-3.webp' },
]
function Currency({ on }: { on: boolean }) {
  const a = on ? 'show' : 'hidden'
  return (
    <svg className="cx-cur" viewBox="0 0 412 384" aria-hidden>
      <defs>
        {PEOPLE.map((p, i) => (
          <clipPath key={i} id={`cxf${i}`}><circle cx={p.x} cy={330} r={46} /></clipPath>
        ))}
      </defs>
      <path className="cx-dash" d={TRUNK} fill="none" stroke="#C5D3DF" strokeWidth="2" strokeDasharray="5 5" mask="url(#cxmt)" />
      <mask id="cxmt" maskUnits="userSpaceOnUse" x="0" y="0" width="412" height="384">
        <motion.path d={TRUNK} fill="none" stroke="#fff" strokeWidth="8" initial={{ pathLength: 0 }} animate={a} variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1, transition: { duration: 0.35, ease: 'linear', delay: 0.55 } } }} />
      </mask>
      {BRANCHES.map((d, i) => (
        <g key={i}>
          <mask id={`cxm${i}`} maskUnits="userSpaceOnUse" x="0" y="0" width="412" height="384">
            <motion.path
              d={d} fill="none" stroke="#fff" strokeWidth="8"
              initial={{ pathLength: 0 }} animate={a} variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1, transition: { duration: 0.9, ease: [0.45, 0, 0.55, 1], delay: 0.9 } } }}
            />
          </mask>
          <path className="cx-dash" d={d} fill="none" stroke="#C5D3DF" strokeWidth="2" strokeDasharray="5 5" mask={`url(#cxm${i})`} />
          {/* arrowhead lands at the end of its line once the line has drawn */}
          <motion.path
            d={`M${TIPS[i] - 6} 224 L${TIPS[i]} 231 L${TIPS[i] + 6} 224`} fill="none" stroke="#9FB3C4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            initial={{ opacity: 0, y: -8 }} animate={a} variants={{ hidden: { opacity: 0, y: -8 }, show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: X, delay: 1.75 } } }}
          />
        </g>
      ))}
      <motion.g initial={{ scale: 0 }} animate={a} style={{ transformOrigin: '206px 42px' }} variants={{ hidden: { scale: 0 }, show: { scale: 1, transition: { type: 'spring', stiffness: 300, damping: 16, delay: 0.2 } } }}>
        <circle cx="206" cy="42" r="32" fill="#F4F2EC" />
        <text x="206" y="53" textAnchor="middle" className="cx-sym">€</text>
      </motion.g>
      {PEOPLE.map((p, i) => (
        <motion.g key={i} initial={{ opacity: 0, y: 14 }} animate={a} variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: X, delay: 1.9 + i * 0.12 } } }}>
          <image href={p.face} x={p.x - 46} y={284} width={92} height={92} clipPath={`url(#cxf${i})`} preserveAspectRatio="xMidYMid slice" />
          <circle cx={p.x} cy={268} r={30} fill={p.bg} />
          <text x={p.x} y={279} textAnchor="middle" className="cx-sym">{p.sym}</text>
        </motion.g>
      ))}
    </svg>
  )
}

/* ───────── Jessica quote card (Figma: left of her portrait) ───────── */

export function JessicaQuoteTile() {
  return (
    <Tile shape="tall" className="jq-tile" label="Quote from Jessica Carneiro">
      {() => (
        <div className="jq">
          <img className="jq-logo" src="./img/dolfin-logo.svg" alt="Dolfin" />
          <blockquote>“Even without the price difference, I’d still have picked Flowtrix”</blockquote>
          <div className="jq-who">
            <b>Jessica Carneiro</b>
            <span>Head of marketing at Dolfin</span>
          </div>
        </div>
      )}
    </Tile>
  )
}

/* ───────── Typeface tile ───────── */

export function TypeTile() {
  return (
    <Tile label="Typefaces: Bricolage Grotesque and Plus Jakarta Sans">
      {() => (
        <div className="type-tile">
          <div className="type-l">
            <div className="type-row">
              <span>Typeface</span>
              <span>Headlines</span>
            </div>
            <div className="type-name">Bricolage Grotesque</div>
            <p>Body copy and product UI are set in Plus Jakarta Sans, so dense plans and payouts stay easy to read.</p>
          </div>
          <div className="type-r">
            <motion.span
              className="type-aa"
              aria-hidden
              variants={{ hidden: { opacity: 0, y: 40 }, show: { opacity: 1, y: 0, transition: { duration: 1.2, ease: X, delay: 0.3 } } }}
            >
              Aa
            </motion.span>
          </div>
        </div>
      )}
    </Tile>
  )
}

/* ───────── Palette tile: 2×2 swatches over a grain field ───────── */

export function PaletteTile() {
  const [copied, setCopied] = useState<string | null>(null)
  return (
    <Tile shape="tall" label="Dolfin colour palette">
      {() => (
        <>
          <div className="layer">
            <GrainGradient colors={['#e9f3ee', '#cfe9e4', '#eaf7c9', '#fbe3f0']} grain={0.06} speed={0.5} pointer={0.2} />
          </div>
          <div className="pal-grid">
            {swatches.map((s, i) => (
              <motion.button
                key={s.hex}
                className="pal-sw"
                style={{ background: s.hex, color: s.ink }}
                onClick={() => {
                  navigator.clipboard?.writeText(s.hex).catch(() => {})
                  setCopied(s.hex)
                  setTimeout(() => setCopied(null), 1200)
                }}
                variants={{ hidden: { opacity: 0, scale: 0.9 }, show: { opacity: 1, scale: 1, transition: { duration: 0.6, ease: X, delay: 0.25 + i * 0.08 } } }}
              >
                <b>{s.name}</b>
                <span>{copied === s.hex ? 'Copied' : s.hex}</span>
              </motion.button>
            ))}
          </div>
        </>
      )}
    </Tile>
  )
}

