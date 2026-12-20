import { useEffect, useRef, useState } from 'react'
import { animate, motion, useInView, useMotionValue, useReducedMotion, type Variants } from 'framer-motion'
import { X, tempo, useParallax } from './motion'
import { Tile } from './Tiles'
import '../billboard.css'

const W = 972
const H = 624

/** Scales a fixed 972×624 stage to cover its tile. */
function useCover() {
  const box = useRef<HTMLDivElement>(null)
  const [s, setS] = useState(1)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setS(Math.max(e.contentRect.width / W, e.contentRect.height / H)))
    if (box.current) ro.observe(box.current)
    return () => ro.disconnect()
  }, [])
  return [box, s] as const
}

const up = (delay: number, y = 10): Variants => ({
  hidden: { opacity: 0, y, filter: 'blur(3px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.8, ease: X, delay } },
})

function Count({ on, to, delay, fmt }: { on: boolean; to: number; delay: number; fmt: (n: number) => string }) {
  const reduce = useReducedMotion()
  const mv = useMotionValue(reduce ? to : 0)
  const [txt, setTxt] = useState(fmt(reduce ? to : 0))
  useEffect(() => mv.on('change', (v) => setTxt(fmt(v))), [mv, fmt])
  useEffect(() => {
    if (!on || reduce) return
    const c = animate(mv, to, { duration: 1.4, ease: X, delay })
    return () => c.stop()
  }, [on, reduce, mv, to, delay])
  return <>{txt}</>
}
const eur = (n: number) => `${Math.round(n).toLocaleString('en-US')}€`
const pct = (n: number) => `${Math.round(n)}%`

/* ------------------------------------------------------------------ */
/* 1) Your commissions, in your pocket (flat pink poster + phone)      */
/* ------------------------------------------------------------------ */

export function BillboardTile() {
  return (
    <Tile label="Billboard: Your commissions, in your pocket">
      {(p) => <BillboardInner p={p} />}
    </Tile>
  )
}

const BUBBLE = 'Obtain 2,154€ more on MRR and unblock 17% on commissions!'

/** Typing dots, then the text types out char by char. */
function Typer({ on, delay, text }: { on: boolean; delay: number; text: string }) {
  const reduce = useReducedMotion()
  const [n, setN] = useState(reduce ? text.length : -1)
  useEffect(() => {
    if (!on || reduce) return
    let raf = 0
    const t0 = performance.now() + delay * 1000
    const tick = (now: number) => {
      const e = now - t0
      const v = e < 0 ? -1 : e < 800 ? 0 : Math.min(text.length, Math.floor((e - 800) / 24) + 1)
      setN(v)
      if (v < text.length) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [on, reduce, delay, text])
  const done = n >= text.length
  return (
    <>
      {n === 0 && (
        <span className="pk-typing" aria-hidden>
          <i />
          <i />
          <i />
        </span>
      )}
      <p style={{ visibility: n > 0 ? 'visible' : 'hidden' }}>
        {text.slice(0, Math.max(n, 0))}
        {n > 0 && !done && <span className="pk-caret" />}
      </p>
      <motion.span className="pk-cta" initial={{ opacity: 0 }} animate={{ opacity: done ? 1 : 0 }} transition={{ duration: 0.4 }}>
        See the best deals
      </motion.span>
    </>
  )
}

const ROWS: [string, string, number, string][] = [
  ['%', 'New Business Commission', 2543, '#dafb93'],
  ['★', 'Expansion Commission', 3578, '#fde68a'],
  ['↻', 'Annual Bonus', 10000, '#a5f3fc'],
]

function BillboardInner({ p }: { p: Parameters<typeof useParallax>[0] }) {
  const y = useParallax(p, 2)
  const [box, s] = useCover()
  const reduce = useReducedMotion()
  const inView = useInView(box, { once: true, amount: 0.6 })
  const on = inView || !!reduce
  const a = on ? 'show' : 'hidden'
  const R = 36
  const C = 2 * Math.PI * R
  const SEG = 14
  return (
    <div ref={box} className="layer bb-box">
      <motion.div className="bb" initial="hidden" animate={a} style={{ transform: `translate(-50%, -50%) scale(${s})` }}>
        <img className="bb-scene" src="./img/bb/bb-street.webp" alt="" draggable={false} />
        <div className="pk-panel">
        <div className="pk">
        <h3 className="pk-h">
          {[['Your', 'commissions,'], ['in', 'your', 'pocket']].map((ws, li) => (
            <span className="pk-line" key={li}>
              {ws.map((w, wi) => (
                <span className="pk-wmask" key={w}>
                  <motion.span variants={{ hidden: { y: '110%' }, show: { y: 0, transition: { duration: 0.85, ease: X, delay: 0.1 + (li * 2 + wi) * 0.07 } } }}>
                    {w}
                    {li === 1 && wi === 2 && <i>.</i>}
                  </motion.span>
                </span>
              ))}
            </span>
          ))}
        </h3>
        <motion.p className="pk-sub" variants={up(0.55, 12)}>
          Your reps see earnings, unlockable bonuses, and next-deal guidance wherever they are.
        </motion.p>

        <div className="pk-phone-clip">
          <motion.div className="pk-phone" style={{ y, scale: 0.75, originX: 0, originY: 0 }} variants={{ hidden: { y: 40, opacity: 0 }, show: { y: 0, opacity: 1, transition: { duration: 1, ease: X, delay: 0.2 } } }}>
            <div className="pk-screen">
              {/* dashed ring draws segment by segment */}
              <svg className="pk-ring" viewBox="0 0 90 90">
                {Array.from({ length: SEG }, (_, k) => {
                  const len = C / SEG - 5
                  return (
                    <motion.circle
                      key={k} cx="45" cy="45" r={R} fill="none" strokeWidth="2.6" strokeLinecap="round"
                      stroke={k < 4 ? '#3fb3c4' : '#e6eef3'}
                      strokeDasharray={`${len} ${C}`}
                      transform={`rotate(${-90 + (360 / SEG) * k + 6} 45 45)`}
                      variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.18, delay: 0.7 + k * 0.05 } } }}
                    />
                  )
                })}
              </svg>
              <motion.div className="pk-ring-txt" variants={up(1.0, 4)}>
                <span className="pk-lvl">
                  Level <Count on={on} to={3} delay={1.0} fmt={(n) => String(Math.max(1, Math.round(n)))} />
                </span>
                <b>
                  <Count on={on} to={13} delay={1.0} fmt={pct} />
                </b>
                <span>commission</span>
              </motion.div>

              <motion.img className="pk-smile" src="./img/lt/flipper.svg" alt="" variants={{ hidden: { scale: 0 }, show: { scale: 1, transition: { type: 'spring', stiffness: 400, damping: 16, delay: 1.6 } } }} />
              <motion.div className="pk-bubble" variants={{ hidden: { opacity: 0, scale: 0.85 }, show: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: X, delay: 1.7 } } }}>
                <Typer on={on} delay={1.8} text={BUBBLE} />
              </motion.div>

              <motion.div className="pk-streak" variants={{ hidden: { opacity: 0, x: 60 }, show: { opacity: 1, x: 0, transition: { duration: 0.8, ease: X, delay: 4.1 } } }}>
                <motion.svg viewBox="0 0 32 40" className="pk-flame" animate={on && !reduce ? { scale: [1, 1.08, 1], rotate: [0, -3, 0] } : {}} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut', delay: 5 }}>
                  <path d="M16 2c2 7 10 11 10 22a10 10 0 0 1-20 0c0-6 3-9 5-11 0 4 2 6 4 6-2-6 0-12 1-17z" fill="#f97316" />
                  <path d="M16 20c1 4 5 6 5 11a5 5 0 0 1-10 0c0-3 2-5 3-6 0 2 1 3 2 3-1-3 0-6 0-8z" fill="#fdba74" />
                </motion.svg>
                <div>
                  <b>
                    <Count on={on} to={3} delay={4.3} fmt={(n) => String(Math.round(n))} />
                  </b>
                  <strong>Streak Months</strong>
                  <span>You outperformed yourself for 3 months in a row!</span>
                </div>
              </motion.div>
              <motion.div className="pk-sliver" variants={{ hidden: { opacity: 0, x: 30 }, show: { opacity: 1, x: 0, transition: { duration: 0.8, ease: X, delay: 4.2 } } }} />
              <motion.div className="pk-dots" variants={up(4.3, 4)}>
                <i className="on" />
                <i />
                <i />
                <i />
              </motion.div>

              <motion.div className="pk-mtd" variants={up(4.4, 14)}>
                <div className="pk-mtd-top">
                  <span>GENERATED MTD</span>
                  <b>
                    <Count on={on} to={15543} delay={4.5} fmt={eur} />
                  </b>
                </div>
                {ROWS.map(([ic, t, v, c], k) => (
                  <motion.div className="pk-row" key={t} variants={up(4.8 + k * 0.18, 6)}>
                    <i style={{ background: c }}>{ic}</i>
                    <span>{t}</span>
                    <b>
                      <Count on={on} to={v} delay={4.8 + k * 0.18} fmt={eur} />
                    </b>
                  </motion.div>
                ))}
              </motion.div>
            </div>
            <img className="pk-frame" src="./img/bb/bb-iphone.png" alt="" draggable={false} />
          </motion.div>
        </div>

        <div className="pk-strip">
          <motion.p variants={up(0.8, 8)}>All the information that drives the next deal, always within reach.</motion.p>
          <motion.div className="pk-badges" variants={up(0.95, 8)}>
            <span className="pk-badge">
              <svg viewBox="0 0 24 24" width="17" height="17" fill="#fff"><path d="M16.4 12.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9s-1.8-.9-3-.8c-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.8-2.3.9-1.3 1.3-2.6 1.3-2.6s-2.5-1-2.5-3.8zM14.1 5.8c.6-.8 1.1-1.9 1-3-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.8-1 2.9 1 .1 2.1-.5 2.7-1.3z" /></svg>
              <span><small>Download on the</small>App Store</span>
            </span>
            <span className="pk-badge">
              <svg viewBox="0 0 24 24" width="16" height="16"><path d="M4 2.5l10.2 9.5L4 21.5z" fill="#34a853" /><path d="M4 2.5l13.4 7.3-3.2 2.2z" fill="#4285f4" /><path d="M4 21.5l13.4-7.3-3.2-2.2z" fill="#ea4335" /><path d="M17.4 9.8l3.1 1.7c.6.4.6.6 0 1l-3.1 1.7-3.2-2.2z" fill="#fbbc04" /></svg>
              <span><small>GET IT ON</small>Google Play</span>
            </span>
          </motion.div>
        </div>
        </div>
        </div>
        {/* blurred car drives in from the right and parks in the foreground */}
        <motion.img
          className="pk-car" src="./img/bb/bb-carcut.webp" alt="" draggable={false}
          variants={{ hidden: { x: 520, opacity: 1 }, show: { x: 0, transition: { duration: 1.8, ease: [0.16, 1, 0.3, 1], delay: 0.1 } } }}
        />
      </motion.div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 2) Mission / manifesto screen in the hall                           */
/* ------------------------------------------------------------------ */

const MISSION = ['Ensure businesses achieve their', 'goals through clear, actionable,', 'and motivating incentives that', 'people want to follow']
const POINTS = [
  'Incentives should guide behavior, not just reward it.',
  'Every rep should know exactly how they get paid.',
  'Plans should adapt as fast as the business does.',
  'Trust grows when payouts are clear and on time.',
]
const BG = ['#dafb93', '#013752']
const HOLD = 3500
const INTRO = [1000, 1600]
const T = [0.22, 1, 0.36, 1] as const
const WIPE = [0.65, 0, 0.35, 1] as const

const lineIn = (delay: number): Variants => ({
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: T, delay } },
})

function Slide({ i }: { i: number }) {
  if (i === 0)
    return (
      <motion.div className="ms-slide ms-mission" initial="hidden" animate="show" >
        <motion.p className="ms-eyebrow" variants={lineIn(0.05)}>
          OUR MISION
        </motion.p>
        <h3>
          {MISSION.map((l, k) => (
            <span className="ms-line" key={l}>
              <motion.span variants={{ hidden: { y: '110%' }, show: { y: 0, transition: { duration: 0.8, ease: T, delay: 0.15 + k * 0.1 } } }}>
                {l}
                {k === 3 && <i>.</i>}
              </motion.span>
            </span>
          ))}
        </h3>
      </motion.div>
    )
  return (
    <motion.div className="ms-slide ms-manifesto" initial="hidden" animate="show" >
      <div className="ms-left">
        <motion.p className="ms-eyebrow" variants={lineIn(0.05)}>
          MANIFESTO
        </motion.p>
        <h3>
          {['Rethinking', 'compensation'].map((l, k) => (
            <span className="ms-line" key={l}>
              <motion.span variants={{ hidden: { y: '110%' }, show: { y: 0, transition: { duration: 0.8, ease: T, delay: 0.15 + k * 0.1 } } }}>
                {l}
                {k === 1 && <i>.</i>}
              </motion.span>
            </span>
          ))}
        </h3>
      </div>
      <ol className="ms-points">
        {POINTS.map((t, k) => (
          <motion.li key={t} variants={lineIn(0.4 + k * 0.14)}>
            <motion.span className="ms-rule" variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 0.8, ease: T, delay: 0.4 + k * 0.14 } } }} />
            <b>{String(k + 1).padStart(2, '0')}.</b>
            <span>{t}</span>
          </motion.li>
        ))}
      </ol>
    </motion.div>
  )
}

/** Current slide collapses upward, next colour wipes up from the bottom, new text rises in. */
function Screen({ i, leaving, wipe }: { i: number; leaving: boolean; wipe: number | null }) {
  return (
    <div className="ms-screen" style={{ background: BG[i] }}>
      <motion.div
        key={i}
        className="ms-slot"
        style={{ transformOrigin: '50% 0%' }}
        initial={false}
        animate={leaving ? { scale: 0.55, y: -70, opacity: 0, filter: 'blur(4px)' } : { scale: 1, y: 0, opacity: 1, filter: 'blur(0px)' }}
        transition={{ duration: 0.55, ease: WIPE }}
      >
        <Slide i={i} />
      </motion.div>
      {wipe !== null && (
        <motion.div
          className="ms-wipe"
          style={{ background: BG[wipe] }}
          initial={{ clipPath: 'inset(100% 0 0 0)' }}
          animate={{ clipPath: 'inset(0% 0 0 0)' }}
          transition={{ duration: 0.62, ease: WIPE }}
        />
      )}
    </div>
  )
}

export function MissionSlideTile() {
  return (
    <Tile label="Our mission: ensure businesses achieve their goals through clear, actionable, and motivating incentives that people want to follow">
      {(p) => <MissionInner p={p} />}
    </Tile>
  )
}

function MissionInner({ p }: { p: Parameters<typeof useParallax>[0] }) {
  const y = useParallax(p, 2)
  const [box, s] = useCover()
  const reduce = useReducedMotion()
  const inView = useInView(box, { amount: 0.5 })
  const [i, setI] = useState(0)
  const [phase, setPhase] = useState<'hold' | 'out' | 'wipe'>('hold')
  const [started, setStarted] = useState(false)
  const [first, setFirst] = useState(true)
  useEffect(() => {
    if (inView) setStarted(true)
  }, [inView])
  useEffect(() => {
    if (!inView || reduce) return
    const next = (i + 1) % 2
    const ms =
      phase === 'hold' ? (first ? 1900 : INTRO[i] + HOLD * tempo.hold) : phase === 'out' ? 380 : 640
    const t = setTimeout(() => {
      if (phase === 'hold') setPhase('out')
      else if (phase === 'out') setPhase('wipe')
      else {
        setI(next)
        setFirst(false)
        setPhase('hold')
      }
    }, ms)
    return () => clearTimeout(t)
  }, [inView, reduce, i, phase, first])
  const wipe = phase === 'wipe' ? (i + 1) % 2 : null
  const content = started || reduce ? <Screen i={i} leaving={phase !== 'hold'} wipe={wipe} /> : <div className="ms-screen" style={{ background: BG[i] }} />
  return (
    <div ref={box} className="layer bb-box">
      <motion.div className="bb" style={{ transform: `translate(-50%, -50%) scale(${s})` }}>
        <motion.div className="ms-world" style={{ y, scale: 1.04 }}>
          <img className="bb-scene" src="./img/bb/mission-scene.webp" alt="" draggable={false} />
          <div className="ms-screen-wrap">{content}</div>
          <div className="ms-floor" aria-hidden>
            <div className="ms-reflect">{content}</div>
          </div>
          <img className="ms-man" src="./img/bb/mission-man.webp" alt="" draggable={false} />
        </motion.div>
      </motion.div>
    </div>
  )
}
