import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform, type Variants } from 'framer-motion'
import { X } from './motion'
import { Tile } from './Tiles'
import '../late.css'
import '../zoomgrid.css'
import { ZoomGridInner } from './ZoomGrid'

/* Fixed-px stage scaled to cover its tile (same idea as BonusInner). */
function useCover(w: number, h: number) {
  const box = useRef<HTMLDivElement>(null)
  const [s, setS] = useState(1)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setS(Math.max(e.contentRect.width / w, e.contentRect.height / h)))
    if (box.current) ro.observe(box.current)
    return () => ro.disconnect()
  }, [w, h])
  return [box, s] as const
}
function Stage({ w, h, className, children }: { w: number; h: number; className: string; children: (on: boolean, rm: boolean) => ReactNode }) {
  const [box, s] = useCover(w, h)
  const on = useInView(box, { once: true, amount: 0.75 })
  const rm = !!useReducedMotion()
  return (
    <div ref={box} className={`layer lt-box ${className}`}>
      <div className="lt-stage" style={{ width: w, height: h, transform: `translate(-50%, -50%) scale(${s})` }}>
        {children(on || rm, rm)}
      </div>
    </div>
  )
}
const item = (d = 0, y = 12): Variants => ({
  hidden: { opacity: 0, y },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: X, delay: d } },
})
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

/* ───────── Zoom-grid wall of Dolfin cards (replaces Finance → RevOps) ───────── */
export function ZoomGridTile() {
  return (
    <Tile shape="tall" className="lt-fin-tile" label="Dolfin for every team: RevOps, HR, Finance and Flipper">
      {() => <Stage w={474} h={600} className="lt-zg-box">{(on) => <ZoomGridInner on={on} />}</Stage>}
    </Tile>
  )
}

/* ───────── Finance → RevOps (Figma Section 11, left) ───────── */

const FC = 'url(./img/lt/fin-changes.png)'
export function FinanceTile() {
  return (
    <Tile shape="tall" className="lt-fin-tile" label="Dolfin for Finance and RevOps">
      {() => <Stage w={474} h={600} className="lt-fin-box">{(on, rm) => <FinanceInner on={on} rm={rm} />}</Stage>}
    </Tile>
  )
}
function FinanceInner({ on, rm }: { on: boolean; rm: boolean }) {
  const y = useMotionValue(0)
  const track = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<0 | 1 | -1>(-1)
  useEffect(() => {
    if (!on) return
    if (rm) { setPhase(0); return }
    let alive = true
    const dist = () => {
      const r = track.current?.querySelector<HTMLElement>('.lt-rev')
      return r ? Math.max(0, r.offsetTop + r.offsetHeight + 22 - 600) : 0
    }
    ;(async () => {
      setPhase(0)
      await wait(4200)
      while (alive) {
        animate(y, -dist(), { duration: 1.6, ease: [0.65, 0, 0.35, 1] })
        await wait(500)
        if (!alive) break
        setPhase(1)
        await wait(5600)
        if (!alive) break
        animate(y, 0, { duration: 1.6, ease: [0.65, 0, 0.35, 1] })
        await wait(500)
        if (!alive) break
        setPhase(0)
        await wait(5200)
      }
    })()
    return () => { alive = false }
  }, [on, rm, y])
  const fin = phase === 0 || rm ? 'show' : 'hidden'
  const rev = phase === 1 || rm ? 'show' : 'hidden'
  return (
    <motion.div ref={track} className="lt-fin-track" style={{ y }}>
      {/* Finance */}
      <motion.div className="lt-card lt-fin" initial="hidden" animate={fin}>
        <img className="lt-card-bg" src="./img/lt/fin-bg.webp" alt="" />
        <div className="lt-fin-in">
          <motion.span className="lt-chip" variants={item(0)}>Finance</motion.span>
          <div className="lt-fin-chg">
            <motion.div className="lt-fin-row lt-fin-row1" style={{ backgroundImage: FC }} variants={item(0.25, 16)} />
            <motion.div className="lt-fin-row lt-fin-row2" style={{ backgroundImage: FC }} variants={item(0.5, 16)} />
          </div>
          <div className="lt-copy">
            <motion.h3 variants={item(0.7)}>Full control. Zero risk.</motion.h3>
            <motion.p variants={item(0.85)}>
              Replace fragile spreadsheets with audit-ready payouts and real-time liability tracking. Walk into every board meeting with confidence in your numbers.
            </motion.p>
          </div>
        </div>
      </motion.div>
      {/* RevOps */}
      <motion.div className="lt-card lt-rev" initial="hidden" animate={rev}>
        <img className="lt-card-bg" src="./img/lt/revops-bg.webp" alt="" />
        <div className="lt-rev-in">
          <span className="lt-chip">RevOps</span>
          <div className="lt-chat">
            <motion.div className="lt-msg lt-me" variants={item(0.1)}>
              <div className="lt-bub lt-bub-me"><p>Update AE Spain commission to give a 1.2x multiplier to all contracts larger than 3 years.</p></div>
              <img className="lt-av" src="./img/lt/avatar.png" alt="" />
            </motion.div>
            <motion.div className="lt-msg" variants={item(0.9)}>
              <img className="lt-av" src="./img/lt/flipper.svg" alt="" />
              <div className="lt-bub lt-bub-fl">
                <p>AE Comp plan updated. Do you want to publish it?</p>
                <motion.div className="lt-btns" variants={item(1.3, 6)}>
                  <span className="lt-btn">Check AE Comp Plan</span>
                  <span className="lt-btn lt-btn-grow">Publish Update</span>
                </motion.div>
              </div>
            </motion.div>
          </div>
          <div className="lt-copy">
            <motion.h3 variants={item(1.5)}>From manual work to strategic impact.</motion.h3>
            <motion.p variants={item(1.65)}>
              Stop wasting Sundays fixing broken VLOOKUPs. Build and adapt commission plans without code. Drive revenue, not spreadsheets.
            </motion.p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ───────── Sales chat (Figma Section 11, right) ───────── */

export function SalesTile() {
  return (
    <Tile shape="tall" className="lt-sales-tile" label="Dolfin for Sales: Flipper chat">
      {() => <Stage w={474} h={600} className="lt-sales-box">{(on, rm) => <SalesInner on={on} rm={rm} />}</Stage>}
    </Tile>
  )
}
function Dots() {
  return (
    <motion.div className="lt-dots" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
      {[0, 1, 2].map((i) => (
        <motion.i key={i} animate={{ y: [0, -3, 0], opacity: [0.4, 1, 0.4] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }} />
      ))}
    </motion.div>
  )
}
function SalesInner({ on, rm }: { on: boolean; rm: boolean }) {
  // step: 0 none, 1 typing#1, 2 msg1, 3 msg2, 4 typing#3, 5 msg3, 6 copy
  const [step, setStep] = useState(rm ? 6 : 0)
  useEffect(() => {
    if (!on || rm) { if (rm) setStep(6); return }
    const ts = [[300, 1], [1400, 2], [2900, 3], [3700, 4], [5000, 5], [5600, 6]].map(([t, s]) => window.setTimeout(() => setStep(s), t))
    return () => ts.forEach(clearTimeout)
  }, [on, rm])
  const pop = (v: boolean) => ({
    initial: { opacity: 0, y: 14, scale: 0.96 },
    animate: v ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 14, scale: 0.96 },
    transition: { duration: 0.55, ease: X },
  })
  return (
    <div className="lt-sales">
      <img className="lt-sales-bg" src="./img/lt/sales-bg.webp" alt="" />
      <div className="lt-sales-in">
        <motion.span className="lt-chip lt-chip-s" initial={{ opacity: 0 }} animate={on ? { opacity: 1 } : {}} transition={{ duration: 0.6 }}>Sales</motion.span>
        <div className="lt-chat lt-chat-s">
          <div className="lt-msg">
            <motion.img className="lt-av" src="./img/lt/avatar.png" alt="" {...pop(step >= 1)} />
            <div className="lt-slot">
              {step === 1 && <Dots />}
              <motion.div className="lt-bub lt-bub-fl lt-w269" style={{ transformOrigin: '0 0' }} {...pop(step >= 2)}>
                <p className="lt-w241">Close €950 more to reach your €3,200 bonus target! </p>
                <motion.div className="lt-btns" initial={{ opacity: 0, y: 6 }} animate={step >= 2 ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.5, ease: X, delay: 0.35 }}>
                  <span className="lt-btn">Recommended deals</span>
                  <span className="lt-btn lt-btn-grow">Simulate</span>
                </motion.div>
              </motion.div>
            </div>
          </div>
          <motion.div className="lt-msg lt-me" style={{ transformOrigin: '100% 0' }} {...pop(step >= 3)}>
            <div className="lt-bub lt-bub-me lt-w224"><p className="lt-w197">I’m about to close Acme. Would that get me to my bonus target?</p></div>
            <img className="lt-av" src="./img/lt/avatar.png" alt="" />
          </motion.div>
          <div className="lt-msg">
            <motion.img className="lt-av" src="./img/lt/flipper.svg" alt="" {...pop(step >= 4)} />
            <div className="lt-slot">
              {step === 4 && <Dots />}
              <motion.div className="lt-bub lt-bub-fl lt-w269" style={{ transformOrigin: '0 0' }} {...pop(step >= 5)}>
                <p className="lt-w241">Almost — Acme leaves you €120 short. Nova or AtlasTech will close that gap.</p>
              </motion.div>
            </div>
          </div>
        </div>
        <div className="lt-copy lt-copy-s">
          <h3>
            {'Give your reps the motivation engine they need.'.split(' ').map((w, i) => (
              <span key={i} className="lt-wd">
                <motion.span initial={{ y: '110%' }} animate={step >= 6 ? { y: '0%' } : {}} transition={{ duration: 0.7, ease: X, delay: i * 0.05 }}>{w}</motion.span>
              </span>
            ))}
          </h3>
          <motion.p initial={{ opacity: 0, y: 12 }} animate={step >= 6 ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.7, ease: X, delay: 0.45 }}>
            Know your earnings, forecast your bonus, and prioritize deals for your next accelerator. No guesswork. Just the next right move.
          </motion.p>
        </div>
      </div>
    </div>
  )
}

/* ───────── Jessica testimonial (Figma 2715:132189) — two tiles in a row ───────── */

const QUOTE = '“Even without the price difference, I’d still have picked Flowtrix”'
export function TestimonialRow() {
  return (
    <div className="row2 lt-tm-row">
      <Tile shape="tall" className="lt-tq-tile" label="Quote from Jessica Carneiro, Head of marketing at Dolfin">
        {() => <Stage w={468} h={524} className="">{(on) => <QuoteCard on={on} />}</Stage>}
      </Tile>
      <Tile shape="tall" className="lt-tp-tile" label="Portrait of Jessica Carneiro">
        {() => <Portrait />}
      </Tile>
    </div>
  )
}
function QuoteCard({ on }: { on: boolean }) {
  const words = QUOTE.split(' ')
  return (
    <div className="lt-tq">
      <div className="lt-tq-top">
        <motion.img className="lt-tq-logo" src="./img/lt/dolfin-logo.svg" alt="Dolfin" initial={{ opacity: 0, y: 8 }} animate={on ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.7, ease: X }} />
        <blockquote>
          {words.map((w, i) => (
            <motion.span key={i} initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }} animate={on ? { opacity: 1, y: 0, filter: 'blur(0px)' } : {}} transition={{ duration: 0.5, ease: X, delay: 0.3 + i * 0.06 }}>
              {w}{' '}
            </motion.span>
          ))}
        </blockquote>
      </div>
      <div className="lt-tq-bottom">
        <motion.img className="lt-tq-div" src="./img/lt/divider.svg" alt="" style={{ transformOrigin: '0 50%' }} initial={{ scaleX: 0 }} animate={on ? { scaleX: 1 } : {}} transition={{ duration: 1, ease: X, delay: 0.9 }} />
        <div className="lt-tq-who">
          <motion.i className="lt-tq-rule" initial={{ scaleY: 0 }} animate={on ? { scaleY: 1 } : {}} transition={{ duration: 0.7, ease: X, delay: 1.2 }} />
          <motion.div className="lt-tq-glow" initial={{ opacity: 0, x: -20 }} animate={on ? { opacity: 1, x: 0 } : {}} transition={{ duration: 0.9, ease: X, delay: 1.35 }} />
          <motion.b initial={{ opacity: 0, x: -8 }} animate={on ? { opacity: 1, x: 0 } : {}} transition={{ duration: 0.6, ease: X, delay: 1.4 }}>Jessica Carneiro</motion.b>
          <motion.span initial={{ opacity: 0, x: -8 }} animate={on ? { opacity: 1, x: 0 } : {}} transition={{ duration: 0.6, ease: X, delay: 1.5 }}>Head of marketing at Dolfin</motion.span>
        </div>
      </div>
    </div>
  )
}
function Portrait() {
  const box = useRef<HTMLDivElement>(null)
  const on = useInView(box, { once: true, amount: 0.5 })
  const rm = useReducedMotion()
  return (
    <div ref={box} className="layer lt-tp">
      <motion.img src="./img/lt/jessica.webp" alt="" initial={rm ? false : { scale: 1.12 }} animate={on ? { scale: 1 } : {}} transition={{ duration: 2.4, ease: X }} />
    </div>
  )
}

/* ───────── Hands + Dolfin wordmark footer (Figma Section 12) ───────── */

/* Pinterest-style opening: headline words blur in with a small window tucked into the sentence,
   then the window opens up to reveal the full mockup. */
const FW = ['Trust.', 'Motivation.', '§', 'Growth.']
function FooterIntro({ on, rm, children }: { on: boolean; rm: boolean; children: ReactNode }) {
  const slot = useRef<HTMLSpanElement>(null)
  const [r, setR] = useState<{ x: number; y: number; w: number; h: number } | null>(null)
  useLayoutEffect(() => {
    const el = slot.current
    if (!el) return
    const m = () => { const h = el.offsetParent as HTMLElement; setR({ x: el.offsetLeft + h.offsetLeft, y: el.offsetTop + h.offsetTop, w: el.offsetWidth, h: el.offsetHeight }) }
    m(); document.fonts?.ready.then(m)
  }, [])
  if (rm) return <>{children}</>
  const W = 972, H = 624
  const clip = (x: number, y: number, w: number, h: number, rad: number) => `inset(${y}px ${W - x - w}px ${H - y - h}px ${x}px round ${rad}px)`
  return (
    <div className="lt-fi">
      <div className="lt-fi-bg">
        <motion.p className="lt-fi-h" initial="hidden" animate={on ? 'show' : 'hidden'}
          variants={{ hidden: { scale: 1, opacity: 1, filter: 'blur(0px)' }, show: { scale: 1.35, opacity: 0, filter: 'blur(6px)', transition: { duration: 1.2, ease: [0.45, 0, 0.25, 1], delay: 1.1 } } }}>
          {FW.map((w, i) => w === '§'
            ? <span key={i} ref={slot} className="lt-fi-slot" />
            : <motion.span key={i} className="lt-fi-w" style={{ color: i === 3 ? '#f9a8d4' : undefined }}
                variants={{ hidden: { opacity: 0, filter: 'blur(12px)', y: 10 }, show: { opacity: 1, filter: 'blur(0px)', y: 0, transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1], delay: i * 0.08 } } }}>{w}</motion.span>)}
        </motion.p>
      </div>
      {r && <FiWin key={`${r.x},${r.y}`} r={r} on={on} clip={clip} W={W} H={H}>{children}</FiWin>}
    </div>
  )
}

type Rect = { x: number; y: number; w: number; h: number }
function FiWin({ r, on, clip, W, H, children }: { r: Rect; on: boolean; clip: (x: number, y: number, w: number, h: number, rad: number) => string; W: number; H: number; children: ReactNode }) {
  const t = useMotionValue(0)
  useEffect(() => {
    if (!on) return
    const c = animate(t, [0, 1, 1, 2], { duration: 2.9, times: [0, 0.2, 0.38, 1], ease: [[0.22, 1, 0.36, 1], 'linear', [0.76, 0, 0.24, 1]], delay: 0 })
    return () => c.stop()
  }, [on, t])
  const cp = useTransform(t, (v) => {
    const L = (a: number, b: number, k: number) => a + (b - a) * k
    if (v <= 1) return clip(L(r.x + r.w / 2, r.x, v), L(r.y + r.h / 2, r.y, v), r.w * v, r.h * v, 14)
    const k = v - 1
    return clip(L(r.x, 0, k), L(r.y, 0, k), L(r.w, W, k), L(r.h, H, k), L(14, 0, k))
  })
  // inside the pill the whole scene is shrunk to cover it, then grows back as the pill opens up
  const s0 = Math.max(r.w / W, r.h / H)
  const tf = useTransform(t, (v) => {
    const k = Math.max(0, v - 1)
    const sc = s0 + (1 - s0) * k
    const dx = (r.x + r.w / 2 - W / 2) * (1 - k), dy = (r.y + r.h / 2 - H / 2) * (1 - k)
    return `translate(${dx}px, ${dy}px) scale(${sc})`
  })
  return <motion.div className="lt-fi-win" style={{ clipPath: cp }}><motion.div className="lt-fi-win" style={{ transform: tf }}>{children}</motion.div></motion.div>
}

export function HandsTile() {
  return (
    <Tile className="lt-hands-tile" label="Dolfin footer on a tablet held in front of the Dolfin wordmark">
      {() => <Stage w={972} h={624} className="">{(on, rm) => <FooterIntro on={on} rm={rm}><HandsInner on rm /></FooterIntro>}</Stage>}
    </Tile>
  )
}
const LINKS: [string, string[]][] = [
  ['Product', ['Dolfin Platform', 'Flipper']],
  ['Roles', ['For Operations', 'For Sales', 'For Finance', 'For HR  & Compensation']],
  ['Company', ['About us', 'Our Customers']],
]
/** seconds the light page scrolls on the device before the dark footer rises */
const PRE = 2.9
const MOTTO: [string, string][] = [['Trust', '#f9f8f5'], ['Motivation', '#007e8a'], ['Growth', '#f9a8d4']]
function HandsInner({ on, rm }: { on: boolean; rm: boolean }) {
  const [idle, setIdle] = useState(false)
  useEffect(() => {
    if (!on || rm) return
    const t = window.setTimeout(() => setIdle(true), 2600)
    return () => clearTimeout(t)
  }, [on, rm])
  const f = (d: number): Variants => item(d + PRE, 6)
  return (
    <div className="lt-hands" >
      <img className="lt-hands-bg" src="./img/lt/sales-bg.webp" alt="" />
      {/* big wordmark: letters spring up one by one, then idle in a slow wave */}
      <div className="lt-wm">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <motion.div
            key={i}
            className="lt-wm-l"
            initial={rm ? false : { y: 300, rotate: i % 2 ? 6 : -6 }}
            animate={
              idle
                ? { y: [0, -10, 0], rotate: 0, transition: { duration: 3.2, ease: 'easeInOut', repeat: Infinity, delay: i * 0.22 } }
                : on ? { y: 0, rotate: 0, transition: { type: 'spring', stiffness: 170, damping: 13, delay: 0.1 + i * 0.09 } } : {}
            }
          >
            <img className="lt-wm-a" src={`./img/lt/wm${i}a.svg`} alt="" />
            <img src={`./img/lt/wm${i}bc.svg`} alt="" />
          </motion.div>
        ))}
      </div>
      {/* device + hands float up, then bob gently */}
      <motion.div
        className="lt-dev"
        initial={rm ? false : { y: 160, rotate: -3 }}
        animate={idle ? { y: [0, -5, 0], rotate: 0, transition: { duration: 4.5, ease: 'easeInOut', repeat: Infinity } } : on ? { y: 0, rotate: 0, transition: { type: 'spring', stiffness: 90, damping: 16, delay: 0.45 } } : {}}
      >
        <img className="lt-hands-img" src="./img/lt/hands.webp" alt="" />
        <motion.footer className="lt-foot" initial={rm ? false : 'hidden'} animate={on ? 'show' : 'hidden'}>
          <div className="lt-foot-top">
            <div className="lt-foot-row">
              <div className="lt-foot-l">
                <motion.span className="lt-demo" variants={f(1.0)}>Get a demo</motion.span>
                <motion.div className="lt-badges" variants={f(1.1)}>
                  <img src="./img/lt/gdpr.png" alt="" />
                  <img src="./img/lt/soc2.png" alt="" />
                </motion.div>
              </div>
              <div className="lt-nav">
                {LINKS.map(([h, ls], c) => (
                  <motion.nav key={h} variants={f(1.05 + c * 0.08)}>
                    <b>{h}</b>
                    {ls.map((l) => <span key={l}>{l}</span>)}
                  </motion.nav>
                ))}
                <motion.nav variants={f(1.29)}>
                  <b>Dolfin Technologies</b>
                  <span>+34 717 144 884</span>
                  <span>info@heydolfin.com</span>
                  <img className="lt-li" src="./img/lt/linkedin.svg" alt="" />
                </motion.nav>
              </div>
            </div>
            <motion.div className="lt-legal" variants={f(1.35)}>
              <span>© Dolfin 2026</span>
              <span className="lt-legal-r"><span>Cookies Policy</span><span>Terms &amp; Conditions </span><span>Privacy Policy</span></span>
            </motion.div>
          </div>
          <div className="lt-motto-box">
            <motion.img className="lt-foot-wm" src="./img/lt/foot-wm.svg" alt="" variants={{ hidden: { opacity: 0, scale: 0.94 }, show: { opacity: 1, scale: 1, transition: { duration: 1, ease: X, delay: 1.2 + PRE } } }} />
            <div className="lt-motto">
              {MOTTO.map(([w, c], i) => (
                <span key={w} className="lt-motto-w">
                  <motion.span
                    style={{ display: 'inline-block' }}
                    variants={{ hidden: { opacity: 0, y: 24, scale: 0.6 }, show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 420, damping: 14, delay: 1.6 + PRE + i * 0.35 } } }}
                  >
                    {w}
                  </motion.span>
                  <motion.span
                    style={{ color: c, display: 'inline-block' }}
                    variants={{ hidden: { opacity: 0, scale: 0, y: -18 }, show: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 520, damping: 10, delay: 1.8 + PRE + i * 0.35 } } }}
                  >
                    .
                  </motion.span>
                </span>
              ))}
            </div>
          </div>
          {!rm && (
            <motion.div className="lt-pre" variants={{ hidden: { y: '0%' }, show: { y: '-101%', transition: { duration: 0.95, ease: [0.65, 0, 0.35, 1], delay: PRE - 0.7 } } }}>
              <motion.div className="lt-pre-cards" variants={{ hidden: { y: 0 }, show: { y: -150, transition: { duration: PRE - 0.4, ease: [0.45, 0, 0.55, 1], delay: 0.6 } } }}>
                {['Plans', 'Payouts', 'Flipper'].map((t, i) => <span key={t} className={`lt-pre-card c${i}`}><b>{t}</b><i /><i /></span>)}
              </motion.div>
              <motion.h4 className="lt-pre-h" variants={{ hidden: { x: '55%', y: 40 }, show: { x: '-6%', y: -70, transition: { duration: PRE - 0.3, ease: [0.3, 0, 0.2, 1], delay: 0.7 } } }}>
                Ready to motivate your team<span>?</span>
              </motion.h4>
            </motion.div>
          )}
        </motion.footer>
        <img className="lt-notch lt-notch-l" src="./img/lt/notch-l.svg" alt="" />
        <img className="lt-notch lt-notch-r" src="./img/lt/notch-r.svg" alt="" />
      </motion.div>
    </div>
  )
}
