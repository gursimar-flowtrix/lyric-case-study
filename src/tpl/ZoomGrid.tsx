import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { animate, motion, useMotionValue, useTransform } from 'framer-motion'
import { tempo } from './motion'

/** Wall of the Dolfin gradient cards (RevOps, HR, Finance, Sales, Flipper answers).
 *  The camera dives into one card and its contents build in, then pulls back and
 *  glides to the next card. Loops. */

const W = 474, H = 600
const CW = 440, CH = 540, GX = 70, GY = 70, COLS = 5, ROWS = 5
const WALL = 0.34
const X = [0.22, 1, 0.36, 1] as const
const ease = [0.65, 0, 0.35, 1] as const
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

const BG = { fin: './img/lt/fin-bg.webp', rev: './img/lt/revops-bg.webp', sales: './img/lt/sales-bg.webp' }
const AV = './img/lt/avatar.png', FL = './img/lt/flipper.svg'
/** per-card play state: 'static' on the wall, 'hidden' while flying in, 'reveal' once landed */
const Play = createContext<'static' | 'hidden' | 'reveal'>('static')

const pop = (d: number, o = '0 0') => ({ hidden: { opacity: 0, y: 10, scale: 0.94, transformOrigin: o }, show: { opacity: 1, y: 0, scale: 1, transformOrigin: o, transition: { duration: 0.45, ease: X, delay: d } } })
/* typing speeds (s per character) */
const CHAT = 0.024
const dur = (t: string, cps: number) => Math.min(t.length * cps, 0.7)

/** Text that types itself out character by character; its box keeps its size the whole time. */
function Type({ t, d, as = 'p', b }: { t: string; d: number; cps?: number; as?: 'p' | 'h3' | 'li'; b?: string }) {
  /* whole line fades up (same as the Finance / RevOps tile), no letter-by-letter typing */
  const C = motion[as]
  return <C variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: X, delay: d } } }}>{as === 'li' && <span className="zg-bul">•</span>}{b && <b>{b}</b>}{t}</C>
}
/** three bouncing dots shown inside a bubble for a beat before its text types */
function Dots({ d, right }: { d: number; right?: boolean }) {
  return (
    <motion.div className={`zg-dots${right ? ' zg-dots-r' : ''}`} variants={{ hidden: { opacity: 0 }, show: { opacity: [0, 1, 1, 0], transition: { duration: 0.8, times: [0, 0.12, 0.85, 1], delay: Math.max(0, d - 0.8) } } }}>
      {[0, 1, 2].map((i) => <motion.i key={i} animate={{ y: [0, -3, 0] }} transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.13 }} />)}
    </motion.div>
  )
}
/** headline + paragraph, both typed (or a fixed headline) */
function Copy({ h, p }: { h: string; p: string; d?: number; fixedH?: boolean }) {
  return <div className="lt-copy zg-copy"><h3>{h}</h3><p>{p}</p></div>
}
const Chip = ({ t }: { t: string }) => <span className="lt-chip">{t}</span>
const Me = ({ t, d }: { t: string; d: number }) => (
  <div className="lt-msg lt-me zg-slot"><Dots d={d} right />
    <motion.div className="lt-bub lt-bub-me zg-bw" variants={pop(d, '100% 0')}><Type t={t} d={d + 0.35} cps={CHAT} /></motion.div>
    <motion.img className="lt-av" src={AV} alt="" variants={pop(d)} /></div>
)
const Fl = ({ t, d, btns }: { t: string; d: number; btns?: [string, string] }) => (
  <div className="lt-msg zg-slot"><Dots d={d} />
    <motion.img className="lt-av" src={FL} alt="" variants={pop(d)} />
    <motion.div className="lt-bub lt-bub-fl zg-bw" variants={pop(d)}><Type t={t} d={d + 0.35} cps={CHAT} />
      {btns && <motion.div className="lt-btns" variants={pop(d + 0.5 + dur(t, CHAT))}><span className="lt-btn">{btns[0]}</span><span className="lt-btn lt-btn-grow">{btns[1]}</span></motion.div>}
    </motion.div>
  </div>
)
/* chat timings: each message starts once the previous one has finished typing */
const RV = ['Update AE Spain commission to give a 1.2x multiplier to all contracts larger than 3 years.', 'AE Comp plan updated. Do you want to publish it?']
const RevOps = () => {
  const a = 0.9, b = a + 0.35 + dur(RV[0], CHAT) + 1.1
  return (<>
    <Chip t="RevOps" />
    <div className="lt-chat zg-chat">
      <Me d={a} t={RV[0]} />
      <Fl d={b} t={RV[1]} btns={['Check AE Comp Plan', 'Publish Update']} />
    </div>
    <Copy fixedH d={b + dur(RV[1], CHAT) + 0.3} h="From manual work to strategic impact." p="Stop wasting Sundays fixing broken VLOOKUPs. Build and adapt commission plans without code. Drive revenue, not spreadsheets." />
  </>)
}
function Count({ to, d }: { to: number; d: number }) {
  const st = useContext(Play)
  const [n, setN] = useState(st === 'static' ? to : 0)
  useEffect(() => {
    if (st === 'static') { setN(to); return }
    if (st === 'hidden') { setN(0); return }
    const c = animate(0, to, { duration: 1.2, delay: d, ease: X, onUpdate: (v) => setN(Math.round(v)) })
    return () => c.stop()
  }, [st, to, d])
  return <>{n}</>
}
const Hr = () => (<>
  <Chip t="HR & Compensation" />
  <motion.div className="zg-hr" variants={pop(0.3)}>
    {([['Resolved automatically', 36, 84, '#84cc16', '#ecfccb'], ['Escalated to reviewers', 7, 16, '#eab308', '#fef9c3']] as const).map(([l, n, pc, c, bg], j) => (
      <div key={j} className="zg-hr-row">
        <motion.i style={{ background: bg, borderColor: c }} variants={{ hidden: { scale: 0.4, opacity: 0 }, show: { scale: 1, opacity: 1, transition: { type: 'spring', stiffness: 400, damping: 18, delay: 0.7 + j * 0.3 } } }} />
        <Type t={l} d={0.8 + j * 0.3} cps={0.02} as="p" />
        <motion.b style={{ color: c }} variants={pop(1.2 + j * 0.3)}><Count to={n} d={1.2 + j * 0.3} /></motion.b>
        <motion.em variants={pop(1.35 + j * 0.3)}><Count to={pc} d={1.35 + j * 0.3} />%</motion.em>
        <motion.u variants={{ hidden: { x: -4, opacity: 0 }, show: { x: 0, opacity: 1, transition: { duration: 0.4, delay: 1.6 + j * 0.3 } } }}>›</motion.u>
      </div>
    ))}
  </motion.div>
  <Copy d={1.9} h="Streamline compensation workflows" p="When every rep understands their pay, disputes disappear and your best people stop looking elsewhere. Start encouraging the best behavior to drive revenue." />
</>)
const Finance = () => (<>
  <Chip t="Finance" />
  <div className="zg-fin">
    <motion.div className="lt-fin-row lt-fin-row1" style={{ backgroundImage: 'url(./img/lt/fin-changes.png)' }} variants={pop(0.4)} />
    <motion.div className="lt-fin-row lt-fin-row2" style={{ backgroundImage: 'url(./img/lt/fin-changes.png)' }} variants={pop(0.9)} />
  </div>
  <Copy d={0.3} h="Full control. Zero risk." p="Replace fragile spreadsheets with audit-ready payouts and real-time liability tracking. Walk into every board meeting with confidence in your numbers." />
</>)
const SL = ['Close €950 more to reach your €3,200 bonus target!', 'I’m about to close Acme. Would that get me to my bonus target?', 'Almost — Acme leaves you €120 short. Nova or AtlasTech will close that gap.']
const Sales = () => {
  const a = 0.9, b = a + 0.35 + dur(SL[0], CHAT) + 1.4, c = b + 0.35 + dur(SL[1], CHAT) + 1.1
  return (<>
    <Chip t="Sales" />
    <div className="lt-chat zg-chat">
      <Fl d={a} t={SL[0]} btns={['Recommended deals', 'Simulate']} />
      <Me d={b} t={SL[1]} />
      <Fl d={c} t={SL[2]} />
    </div>
    <Copy d={c + dur(SL[2], CHAT) + 0.3} h="Give your reps the motivation engine they need." p="Know your earnings, forecast your bonus, and prioritize deals for your next accelerator. No guesswork. Just the next right move." />
  </>)
}
type Ans = { t: string; b?: string; li?: boolean }
const fpEnd = (q: string | undefined, a: Ans[]) => (q ? 0.9 + 0.35 + dur(q, CHAT) + 1.1 : 1) + a.reduce((n, x) => n + dur((x.b ?? '') + x.t, 0.011) + 0.15, 0)
function Flipper({ q, a }: { q?: string; a: Ans[] }) {
  let t = q ? 0.9 + 0.35 + dur(q, CHAT) + 1.1 : 1
  const start = t
  const items = a.map((x) => { const d = t; t += dur((x.b ?? '') + x.t, 0.011) + 0.15; return { ...x, d } })
  return (
    <div className="zg-fp">
      <div className="zg-fp-hd">
        <span className="zg-fp-brand"><img src={FL} alt="" />Flipper</span><span className="zg-fp-beta">BETA</span>
        <span className="zg-fp-ic">{['edit', 'history', 'max', 'close'].map((n) => <img key={n} src={`./img/fl/${n}.svg`} alt="" />)}</span>
      </div>
      <div className="zg-fp-body">
        {q && <div className="zg-fp-q zg-slot"><Dots d={0.9} right /><motion.img src={AV} alt="" variants={pop(0.9)} /><motion.div className="zg-fp-qb" variants={pop(0.9, '100% 0')}><Type t={q} d={1.25} cps={CHAT} /></motion.div></div>}
        <div className="zg-slot zg-fp-ans">
          <Dots d={start} />
          {items.map((x, j) => x.li
            ? <ul key={j}><Type as="li" b={x.b} t={x.t} d={x.d} cps={0.011} /></ul>
            : <Type key={j} t={x.t} d={x.d} cps={0.011} />)}
        </div>
      </div>
    </div>
  )
}
const FP1_Q = undefined
const FP1_A: Ans[] = [
  { t: 'The deal is excluded from the “New Revenue” metric because it does not meet the metric’s qualification rules.' },
  { t: 'Here’s the breakdown:' },
  { li: true, b: 'Metric definition: ', t: 'The “New Revenue” metric only includes revenue from new customers.' },
  { li: true, b: 'Account history: ', t: '“ACME Corp” already had a Closed Won deal in November last year.' },
  { li: true, b: 'Metric logic: ', t: 'the revenue is categorized as Expansion, not New Revenue.' },
  { t: 'For this reason, the deal does not contribute to your “New Revenue” metric.' }]
const FP1 = () => <Flipper a={FP1_A} />
const FP2_Q = "We’re reviewing next quarter’s compensation plan. Tell me what we should improve before we roll it out."
const FP2_A: Ans[] = [
  { t: 'Your current plan rewards revenue growth, but it may not drive the behaviours you want next quarter.' },
  { t: 'Top performers are already reaching accelerators early, while mid-tier reps have limited incentive to stretch beyond their base target.' },
  { t: 'I’d recommend adjusting the tier thresholds and capping accelerators earlier to keep payouts aligned with budget.' }]
const FP2 = () => <Flipper q={FP2_Q} a={FP2_A} />
const FP3_Q = "I don’t understand why my commission changed after the payout preview."
const FP3_A: Ans[] = [
  { t: 'Your commission changed because the Acme deal was updated after the initial calculation.' },
  { t: 'The deal value went from €48k to €36k, so your eligible revenue decreased by €12k. Your rate stayed at 6%, but the lower deal value reduced your payout by €720.' },
  { t: 'Want to see the deal update and the full calculation breakdown?' }]
const FP3 = () => <Flipper q={FP3_Q} a={FP3_A} />
const FP4_Q = "What happens if we raise next quarter’s targets by 12% but keep the same commission structure?"
const FP4_A: Ans[] = [
  { t: 'If targets increase by 12%, projected attainment drops from 94% to 83% across the team.' },
  { t: 'That reduces expected commission payouts by €28k, but it puts nine reps below their first incentive threshold.' },
  { t: 'A better option would be to raise targets by 8% and keep accelerators unchanged.' }]
const FP4 = () => <Flipper q={FP4_Q} a={FP4_A} />


type Kind = { C: () => ReactNode; bg: string; flip?: string; panel?: boolean; end?: number }
const KINDS: Kind[] = [
  { C: RevOps, end: 6.6, bg: BG.rev },
  { C: FP3, end: fpEnd(FP3_Q, FP3_A), bg: BG.sales, flip: 'scaleX(-1)', panel: true },
  { C: Hr, end: 3.2, bg: BG.rev, flip: 'scaleX(-1)' },
  { C: FP2, end: fpEnd(FP2_Q, FP2_A), bg: BG.rev, flip: 'scale(-1)', panel: true },
  { C: Finance, end: 1.6, bg: BG.fin },
  { C: FP1, end: fpEnd(FP1_Q, FP1_A), bg: BG.sales, panel: true },
  { C: Sales, end: 9.5, bg: BG.sales },
  { C: FP4, end: fpEnd(FP4_Q, FP4_A), bg: BG.fin, flip: 'scaleY(-1)', panel: true },
]
const cells = Array.from({ length: COLS * ROWS }, (_, i) => {
  const c = i % COLS, r = Math.floor(i / COLS)
  return { i, x: c * (CW + GX), y: r * (CH + GY) + (c % 2 ? CH * 0.5 : 0), k: KINDS[(c * 3 + r * 5) % KINDS.length] }
})
const centre = (i: number) => ({ x: cells[i].x + CW / 2, y: cells[i].y + CH / 2 })
// one stop per card type, all away from the wall's edges
const TOUR = (() => {
  const out: number[] = [], seen = new Set<Kind>()
  for (const i of [12, 7, 13, 17, 11, 8, 16, 18, 6]) if (!seen.has(cells[i].k) && cells[i].k.C !== Sales) { seen.add(cells[i].k); out.push(i) }
  const f = out.findIndex((i) => cells[i].k.C === FP2) // open on the “reviewing next quarter’s plan” Flipper card
  return f > 0 ? [...out.slice(f), ...out.slice(0, f)] : out
})()

export function ZoomGridInner({ on }: { on: boolean }) {
  const cx = useMotionValue(centre(TOUR[0]).x)
  const cy = useMotionValue(centre(TOUR[0]).y)
  const s = useMotionValue(1)
  const tx = useTransform(() => W / 2 - cx.get() * s.get())
  const ty = useTransform(() => H / 2 - cy.get() * s.get())
  const [focus, setFocus] = useState(TOUR[0])
  const [play, setPlay] = useState(0)

  useEffect(() => {
    if (!on) return
    let alive = true
    ;(async () => {
      let k = 0
      await wait(300)
      while (alive) {
        if (k === 0) setPlay(1)
        await wait(((cells[TOUR[k % TOUR.length]].k.end ?? 4) + 1.2 * tempo.hold) * 1000 - (k === 0 ? 0 : 1000 * tempo.move))
        if (!alive) break
        await animate(s, WALL, { duration: 1 * tempo.move, ease })
        const n = TOUR[(k + 1) % TOUR.length], c = centre(n)
        await Promise.all([animate(cx, c.x, { duration: 1.3 * tempo.move, ease }), animate(cy, c.y, { duration: 1.3 * tempo.move, ease })])
        if (!alive) break
        setFocus(n); setPlay(k + 2) // build-in starts as the zoom-in begins
        await animate(s, 1, { duration: 1 * tempo.move, ease })
        k++
      }
    })()
    return () => { alive = false }
  }, [on])

  return (
    <div className="zg">
      <motion.div className="zg-world" style={{ x: tx, y: ty, scale: s }}>
        {cells.map(({ i, x, y, k }) => {
          const f = i === focus
          const st = f ? (play ? 'show' : 'hidden') : 'show'
          return (
            <motion.div key={f ? `f${play}` : i} className={`zg-card${k.panel ? ' zg-panel' : ''}`} style={{ left: x, top: y }} initial={f ? 'hidden' : 'show'} animate={st}>
              <img className="zg-bg" src={k.bg} alt="" style={{ transform: k.flip }} />
              <Play.Provider value={!f ? 'static' : play ? 'reveal' : 'hidden'}><div className="zg-in"><k.C /></div></Play.Provider>
            </motion.div>
          )
        })}
      </motion.div>
    </div>
  )
}

