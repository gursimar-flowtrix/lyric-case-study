import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { MotionConfig, animate, motion, useInView, useReducedMotion, type MotionValue, type Variants } from 'framer-motion'
import { Tile } from './Tiles'
import { X, useParallax } from './motion'
import '../comp.css'

/* Figma tall tiles are 474×600: every tile builds a fixed-px stage and scales it to cover the tile. */
const W = 474
const H = 600

function useStage(): [RefObject<HTMLDivElement>, number, boolean] {
  const box = useRef<HTMLDivElement>(null)
  const [s, setS] = useState(1)
  const on = useInView(box, { once: true, amount: 0.75 })
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setS(Math.max(e.contentRect.width / W, e.contentRect.height / H)))
    if (box.current) ro.observe(box.current)
    return () => ro.disconnect()
  }, [])
  return [box, s, on]
}

function Stage({ s, children }: { s: number; children: ReactNode }) {
  return (
    <div className="cp" style={{ transform: `translate(-50%, -50%) scale(${s})` }}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </div>
  )
}

const up = (delay: number, y = 14): Variants => ({
  hidden: { opacity: 0, y },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: X, delay } },
})

/* ───────── Plan list: woman writing, team rows ───────── */

const PLANS = [
  { name: 'SDR 🇬🇧', rules: '4 rules', av: [0, 1, 2, 3, 4, 5, 6], bg: { 2: '#d1baa9' } as Record<number, string> },
  { name: 'Customer Success 🇪🇸', rules: '3 rules', av: [7, 8, 9], bg: {} as Record<number, string> },
  { name: 'AEs 🇫🇷', rules: '2 rules', av: [10, 11, 12, 13], bg: { 10: '#d4afbd', 11: '#dbcabd', 12: '#d7c0dd', 13: '#b9cfd0' } as Record<number, string> },
]

export function PlanListTile() {
  return (
    <Tile shape="tall" label="Commission plans for SDR, Customer Success and AEs">
      {(p) => <PlanListInner p={p} />}
    </Tile>
  )
}
function PlanListInner({ p }: { p: MotionValue<number> }) {
  const y = useParallax(p, 3)
  const [box, s, on] = useStage()
  return (
    <div ref={box} className="layer cp-box">
      <Stage s={s}>
        <div className="cp-pl">
          <motion.div className="cp-pl-photo" style={{ y, scale: 1.06 }}>
            <img src="./img/cp/pl-photo.webp" alt="" draggable={false} />
          </motion.div>
          <motion.div className="cp-pl-rows" initial="hidden" animate={on ? 'show' : 'hidden'}>
            {PLANS.map((r, i) => {
              const d = 0.25 + i * 0.22
              return (
                <motion.div key={r.name} className="cp-pl-row" variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: X, delay: d } } }}>
                  <div className="cp-pl-l">
                    <span className="cp-pl-chev"><img src="./img/cp/chev.svg" alt="" /></span>
                    <span className="cp-pl-name">{r.name}</span>
                    <motion.span className="cp-pl-badge" variants={up(d + 0.25, 6)}>{r.rules}</motion.span>
                  </div>
                  <div className="cp-pl-avs">
                    {r.av.map((a, j) => (
                      <motion.span
                        key={a}
                        className="cp-av"
                        style={{ background: r.bg[a] }}
                        variants={{ hidden: { opacity: 0, scale: 0.3 }, show: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 420, damping: 18, delay: d + 0.35 + j * 0.06 } } }}
                      >
                        <img src={`./img/cp/av${a}.webp`} alt="" />
                      </motion.span>
                    ))}
                  </div>
                </motion.div>
              )
            })}
          </motion.div>
        </div>
      </Stage>
    </div>
  )
}

/* ───────── Monthly bonus: Flipper drawer with a simulated chat ───────── */

export function MonthlyBonusTile() {
  return (
    <Tile shape="tall" label="Monthly bonus simulated by Flipper">
      {(p) => <MonthlyBonusInner p={p} />}
    </Tile>
  )
}
function MonthlyBonusInner({ p }: { p: MotionValue<number> }) {
  const y = useParallax(p, 3)
  const [box, s, on] = useStage()
  const tabs = ['Simulate', 'Questions and Answers', 'Examples']
  return (
    <div ref={box} className="layer cp-box">
      <Stage s={s}>
        <div className="cp-mb">
          <motion.div className="cp-mb-photo" style={{ y, scale: 1.06 }}>
            <img src="./img/cp/mb-photo.webp" alt="" draggable={false} />
          </motion.div>
          <motion.div className="cp-mb-drawer" initial="hidden" animate={on ? 'show' : 'hidden'} variants={{ hidden: { opacity: 0, y: 40 }, show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: X, delay: 0.1 } } }}>
            <div className="cp-mb-head">
              <motion.span className="cp-mb-icon" variants={{ hidden: { scale: 0.4, opacity: 0 }, show: { scale: 1, opacity: 1, transition: { type: 'spring', stiffness: 380, damping: 16, delay: 0.45 } } }}>
                <img src="./img/cp/wallet.svg" alt="" />
              </motion.span>
              <motion.p variants={up(0.5, 8)}>Monthly bonus</motion.p>
            </div>
            <div className="cp-mb-tabs">
              {tabs.map((t, i) => (
                <div key={t} className={`cp-mb-tab${i === 0 ? ' on' : ''}`}>
                  <motion.span variants={up(0.65 + i * 0.08, 6)}>{t}</motion.span>
                  {i === 0 && <motion.i style={{ originX: 0 }} variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 0.7, ease: X, delay: 0.85 } } }} />}
                </div>
              ))}
            </div>
            <div className="cp-mb-content">
              <div className="cp-mb-me">
                <motion.span className="cp-mb-av" variants={{ hidden: { scale: 0, opacity: 0 }, show: { scale: 1, opacity: 1, transition: { type: 'spring', stiffness: 420, damping: 18, delay: 1.05 } } }}>
                  <img src="./img/cp/mb-av.webp" alt="" />
                </motion.span>
                <motion.div className="cp-mb-bubble" style={{ originX: 1, originY: 0 }} variants={{ hidden: { opacity: 0, scale: 0.85, y: 10 }, show: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.6, ease: X, delay: 1.15 } } }}>
                  Lets say that on January I close 27 deals, on February I close 12 deals, and on March 12 deals. All of them with an average value of 250€.
                </motion.div>
              </div>
              <div className="cp-mb-reply">
                <motion.p variants={up(1.7, 10)}>Assuming each deal adds €250 in MRR, here’s what you’d earn in this scenario:</motion.p>
                <p aria-hidden>​</p>
                <ul>
                  <motion.li variants={up(1.95, 10)}>January: 7 deals → €1,750 MRR<br />You miss your €2,000 target.<br /><br /></motion.li>
                  <motion.li variants={up(2.15, 10)}>February: 12 deals → €3,000 MRR<br />You exceed your €2,500 target.<br />Jan + Feb combined: €4,750 vs €4,500 target → you recover January and unlock the €1,000 monthly bonus.<br /><br /></motion.li>
                  <motion.li variants={up(2.35, 10)}>March: 12 deals → €3,000 MRR<br />Quarter total: €7,750 vs €7,500 target → you pass 100% for the quarter and unlock the €500 quarterly bonus.</motion.li>
                </ul>
                <motion.p variants={up(2.55, 10)}>Result: you unlock €1,000 (monthly bonus) + €500 (quarterly bonus), and your commission reflects your achievement each month.</motion.p>
              </div>
            </div>
          </motion.div>
        </div>
      </Stage>
    </div>
  )
}

/* ───────── Visibility: lime card, phone with commission ring ───────── */

const HEAD = ['Visibility when you need', 'it, where you need it.']

function Count({ to, on, delay, format }: { to: number; on: boolean; delay: number; format: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduce = useReducedMotion()
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!on || reduce) {
      el.textContent = format(reduce ? to : 0)
      return
    }
    const c = animate(0, to, { duration: 1.6, ease: X, delay, onUpdate: (v) => (el.textContent = format(Math.round(v))) })
    return () => c.stop()
  }, [on, to, delay, format, reduce])
  return <span ref={ref}>{format(reduce ? to : 0)}</span>
}
const eur = (n: number) => `${n.toLocaleString('en-US')}€`

/* Ring geometry measured on the 820×768 phone render: 9 dashes of 33° with 7° gaps, the first 3 teal. */
const RC = { x: 408.5, y: 264, r: 104 }
const CIRC = 2 * Math.PI * RC.r
const DASH = `${(CIRC * 33) / 360} ${(CIRC * 7) / 360}`

export function VisibilityTile() {
  return (
    <Tile shape="tall" label="Visibility when you need it, where you need it">
      {() => <VisibilityInner />}
    </Tile>
  )
}
function VisibilityInner() {
  const [box, s, on] = useStage()
  const a = on ? 'show' : 'hidden'
  return (
    <div ref={box} className="layer cp-box cp-vis-box">
      <Stage s={s}>
        <motion.div className="cp-vis" initial="hidden" animate={a}>
          <div className="cp-vis-text">
            <h3 className="cp-vis-h">
              {HEAD.map((l, i) => (
                <span key={i} className="cp-line">
                  <motion.span variants={{ hidden: { y: '105%' }, show: { y: '0%', transition: { duration: 0.9, ease: X, delay: 0.1 + i * 0.12 } } }}>{l}</motion.span>
                </span>
              ))}
            </h3>
            <motion.p className="cp-vis-p" variants={{ hidden: { opacity: 0, y: 16, filter: 'blur(4px)' }, show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.8, ease: X, delay: 0.4 } } }}>
              See your live earnings, progress toward tiers, and which deals to close next. Updates the moment a deal closes in your CRM.
            </motion.p>
          </div>
          <motion.div className="cp-phone" variants={{ hidden: { y: 40, opacity: 0 }, show: { y: 0, opacity: 1, transition: { duration: 1, ease: X, delay: 0.5 } } }}>
            <div className="cp-phone-in">
              <img src="./img/cp/vis-phone.webp" alt="" draggable={false} />
              <svg className="cp-ring" viewBox="0 0 820 768">
                <defs>
                  <mask id="cp-dash" maskUnits="userSpaceOnUse">
                    <circle cx={RC.x} cy={RC.y} r={RC.r} fill="none" stroke="#fff" strokeWidth="9" strokeDasharray={DASH} transform={`rotate(-90 ${RC.x} ${RC.y})`} />
                  </mask>
                </defs>
                {/* hide the baked ring, then redraw it */}
                <circle cx={RC.x} cy={RC.y} r={RC.r} fill="none" stroke="#002639" strokeWidth="14" />
                <g mask="url(#cp-dash)">
                  <motion.circle
                    cx={RC.x} cy={RC.y} r={RC.r} fill="none" stroke="#e1e9f0" strokeWidth="9" transform={`rotate(-90 ${RC.x} ${RC.y})`}
                    variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1, transition: { duration: 1.6, ease: X, delay: 0.9 } } }}
                  />
                  <motion.circle
                    cx={RC.x} cy={RC.y} r={RC.r} fill="none" stroke="#3598ad" strokeWidth="9" transform={`rotate(-90 ${RC.x} ${RC.y})`}
                    variants={{ hidden: { pathLength: 0 }, show: { pathLength: 0.325, transition: { duration: 1.4, ease: X, delay: 1.1 } } }}
                  />
                </g>
              </svg>
              {/* centre of the ring (Level 3 · 13% · commission) */}
              <motion.span className="cp-cover cp-c-ring" variants={{ hidden: { opacity: 1 }, show: { opacity: 0, transition: { duration: 0.6, ease: X, delay: 1.3 } } }} />
              {/* total: baked figure hidden, live counter on top */}
              <span className="cp-cover cp-c-total" />
              <span className="cp-total"><Count to={15543} on={on} delay={1.2} format={eur} /></span>
              {[0, 1].map((i) => (
                <motion.span key={i} className={`cp-cover cp-c-row${i}`} variants={{ hidden: { opacity: 1 }, show: { opacity: 0, transition: { duration: 0.6, ease: X, delay: 1.9 + i * 0.25 } } }} />
              ))}
            </div>
          </motion.div>
        </motion.div>
      </Stage>
    </div>
  )
}

/* ───────── Notification: man looking at his phone ───────── */

const SOFT = [0.16, 1, 0.3, 1] as const
function NtCard({ on, d, lift = 0, icon, text, time }: { on: boolean; d: number; lift?: number; icon: string; text: ReactNode; time: string }) {
  // starts as a small, blurred, see-through card sitting on the phone screen (≈ x 52, y 312),
  // then rises to its spot; an optional second move lifts it to make room for the next one
  const from = { opacity: 0, x: -78, y: 62, scale: 0.22, filter: 'blur(8px)' }
  const at = { opacity: 1, x: 0, y: 0, scale: 1, filter: 'blur(0px)' }
  return (
    <motion.div className="cp-nt-card" style={{ transformOrigin: '0% 50%' }} initial={from}
      animate={on ? (lift ? { ...at, y: [62, 0, 0, lift], opacity: [0, 1, 1, 1], x: [-78, 0, 0, 0], scale: [0.22, 1, 1, 0.97], filter: ['blur(8px)', 'blur(0px)', 'blur(0px)', 'blur(0px)'] } : at) : from}
      transition={lift ? { duration: 2.6, times: [0, 0.42, 0.62, 1], ease: SOFT, delay: d } : { duration: 1.1, ease: SOFT, delay: d }}>
      <span className="cp-nt-icon">
        <img src={icon} alt="" />
      </span>
      <div className="cp-nt-txt"><p>{text}</p><small>{time}</small></div>
    </motion.div>
  )
}
export function NotifyTile() {
  return (
    <Tile shape="tall" label="You’ve earned a new compensation! $950 from Novara Group">
      {(p) => <NotifyInner p={p} />}
    </Tile>
  )
}
function NotifyInner({ p }: { p: MotionValue<number> }) {
  const y = useParallax(p, 3)
  const [box, s, on] = useStage()
  return (
    <div ref={box} className="layer cp-box">
      <Stage s={s}>
        <div className="cp-nt">
          <motion.div className="cp-nt-photo" style={{ y, scale: 1.06 }}>
            <img src="./img/cp/nt-photo.webp" alt="" draggable={false} />
          </motion.div>
          {/* the notification floats up out of his phone */}
          <NtCard on={on} d={0.5} icon="./img/cp/coins.svg"
            text={<>You’ve earned a new compensation! <b>$950</b> from <b>Novara Group</b>. Check your details.</>} time="now" />
        </div>
      </Stage>
    </div>
  )
}
