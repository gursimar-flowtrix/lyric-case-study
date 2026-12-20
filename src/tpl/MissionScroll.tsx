import { createContext, Fragment, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { animate, motion, useMotionValue } from 'framer-motion'
import '../ms2.css'

/**
 * Dolfin's mobile page (Figma 9001:53186) rebuilt live on the phone. The navbar stays pinned; the page
 * flicks from stop to stop like a thumb scroll (quick start, long soft stop). Stops are worked out from
 * the real layout so every block (heading, point, card) is either fully on screen or not shown yet —
 * nothing is ever cut at the screen edge. Each block animates in once it fully fits.
 */
const E = [0.16, 1, 0.3, 1] as const
/** which blocks are revealed: a block id → shown */
const Shown = createContext<(id: string) => boolean>(() => false)

const Words = ({ id, t, d = 0, className }: { id: string; t: string; d?: number; className?: string }) => {
  const on = useContext(Shown)(id)
  return (
    <h3 className={className} data-b={id}>
      {t.split(' ').map((w, i) => (
        <Fragment key={i}><span className="ms2-wm">
          <motion.span initial={{ y: '110%' }} animate={{ y: on ? '0%' : '110%' }} transition={{ duration: on ? 0.7 : 0, ease: E, delay: on ? d + i * 0.045 : 0 }}>{w}</motion.span>
        </span>{' '}</Fragment>
      ))}
    </h3>
  )
}
const Fill = ({ t, on, d }: { t: string; on: boolean; d: number }) => (<>
  {t.split(' ').map((w, i) => (
    <Fragment key={i}><motion.span style={{ display: 'inline' }} initial={{ opacity: 0.22 }} animate={{ opacity: on ? 1 : 0.22 }}
      transition={{ duration: on ? 0.35 : 0, ease: 'linear', delay: on ? d + i * 0.028 : 0 }}>{w}</motion.span>{' '}</Fragment>
  ))}
</>)
const Up = ({ id, d = 0, children, className, as = 'p' }: { id: string; d?: number; children: ReactNode; className?: string; as?: 'p' | 'div' }) => {
  const on = useContext(Shown)(id)
  const C = motion[as]
  if (typeof children === 'string') return <C className={className} data-b={id}><Fill t={children} on={on} d={d} /></C>
  return (
    <C className={className} data-b={id} initial={{ clipPath: 'inset(100% 0 0 0 round 22px)' }}
      animate={{ clipPath: on ? 'inset(0% 0 0 0 round 22px)' : 'inset(100% 0 0 0 round 22px)' }}
      transition={{ duration: on ? 1 : 0, ease: E, delay: on ? d : 0 }}>{children}</C>
  )
}
/** one manifesto point: number + title + text land together as a unit */
const Point = ({ id, n, h, p }: { id: string; n: number; h: string; p: string }) => {
  const on = useContext(Shown)(id)
  const t = (d: number) => ({ duration: on ? 0.7 : 0, ease: E, delay: on ? d : 0 })
  return (
    <div className="ms2-mi" data-b={id}>
      <span className="ms2-num ms2-wm"><motion.span initial={{ y: '110%' }} animate={{ y: on ? '0%' : '110%' }} transition={t(0)}>{String(n).padStart(2, '0')}.</motion.span></span>
      <div>
        <div className="ms2-mt"><span className="ms2-wm"><motion.span initial={{ y: '110%' }} animate={{ y: on ? '0%' : '110%' }} transition={t(0.08)}>{h}</motion.span></span></div>
        <p><Fill t={p} on={on} d={0.25} /></p>
      </div>
    </div>
  )
}
const Card = ({ id, h, p }: { id: string; h: string; p: string }) => {
  const on = useContext(Shown)(id)
  return (
    <motion.div className="ms2-card" data-b={id} initial={{ clipPath: 'inset(100% 0 0 0 round 14px)' }}
      animate={{ clipPath: on ? 'inset(0% 0 0 0 round 14px)' : 'inset(100% 0 0 0 round 14px)' }}
      transition={{ duration: on ? 0.9 : 0, ease: E, delay: on ? 0.05 : 0 }}>
      <b><span className="ms2-wm"><motion.span initial={{ y: '110%' }} animate={{ y: on ? '0%' : '110%' }} transition={{ duration: on ? 0.7 : 0, ease: E, delay: on ? 0.3 : 0 }}>{h}</motion.span></span></b>
      <p><Fill t={p} on={on} d={0.45} /></p>
    </motion.div>
  )
}

const MANI: [string, string][] = [
  ['Incentives should guide behavior, not just reward it.', 'They tell teams where to focus, what to push, and what matters most.'],
  ['Change is expected.', 'Mid-period updates, corrections, exceptions — they’re part of the process. Make updates instantly, without breaking what’s already in place.'],
  ['Every number is right and explainable.', 'Not just what someone earned, but why — fully traceable from raw data to final payout.'],
  ['Real deals don’t fit rigid models.', 'Multi-product deals, deal splits, evolving roles — handled as they are, not simplified to fit the system.'],
  ['If you need to analyze it, it’s too late.', 'It tells you what needs attention, and why it matters.'],
  ['Compensation should be easy to operate.', 'If you run the business, you should be able to run the system.'],
]
const VALUES: [string, string][] = [
  ['Ask. Question the answer.', 'We understand the real problem and test it with fresh eyes.'],
  ['Build close to reality.', 'We spend time with customers to understand how things really run.'],
  ['Challenge Complexity.', 'Just because it’s always been complex doesn’t mean it should be.'],
  ['Once it’s good, make it better.', 'We think hard and build something meaningful — not just functional.'],
  ['Have each other’s back.', 'We challenge each other — but with respect, empathy, and humor.'],
]

const Page = () => (<>
  <section className="ms2-sec ms2-hero">
    <Words id="h-t" t="The system of high-performing teams." className="ms2-h1" />
    <Up id="h-p1" d={0.35}>Most compensation systems are complex, reactive, and hard to trust. They rely on spreadsheets, create confusion for reps, and slow down Finance and Ops.</Up>
    <Up id="h-p2" d={0.5}>We replace fragmented tools and manual work with a system that manages, guides, and optimizes how teams perform and get rewarded.</Up>
  </section>
  <section className="ms2-sec ms2-mission">
    <Up id="m-e" className="ms2-eye">OUR MISSION</Up>
    <Words id="m-t" t="Ensure businesses achieve their goals through clear, actionable, and motivating incentives that people want to follow." d={0.1} className="ms2-h2" />
  </section>
  <section className="ms2-sec ms2-mani">
    <Up id="x-e" className="ms2-eye">MANIFESTO</Up>
    <Words id="x-t" t="Rethinking compensation." d={0.1} className="ms2-h2" />
    {MANI.map(([h, p], i) => <Point key={i} id={`x-${i}`} n={i + 1} h={h} p={p} />)}
  </section>
  <section className="ms2-sec ms2-team">
    <Up id="t-e" className="ms2-eye">THE TEAM</Up>
    <Words id="t-t" t="We felt the pain. Now we’re fixing it." d={0.1} className="ms2-h2" />
    <Up id="t-p1" d={0.3}>We’re engineers, operators and problem solvers who’ve seen how broken systems create confusion, slow teams down, and quietly impact trust.</Up>
    <Up id="t-p2" d={0.45}>We’re building a different way to run compensation — using AI to turn static systems into something adaptive, real-time, friendly, and genuinely useful.</Up>
  </section>
  <section className="ms2-sec ms2-values">
    <Up id="v-e" className="ms2-eye">OUR VALUES</Up>
    <Words id="v-t" t="What we stand for." d={0.1} className="ms2-h2" />
    {VALUES.map(([h, p], i) => <Card key={i} id={`v-${i}`} h={h} p={p} />)}
  </section>
  <section className="ms2-sec ms2-cta">
    <Up as="div" id="c" className="ms2-ctac"><img src="./img/mp/s7.webp" alt="" /></Up>
  </section>
</>)

type Plan = { stops: number[]; at: Record<string, number> } // stop y's, and the stop each block first fully fits at

export function MissionScroll() {
  const view = useRef<HTMLDivElement>(null)
  const page = useRef<HTMLDivElement>(null)
  const y = useMotionValue(0)
  const [plan, setPlan] = useState<Plan | null>(null)
  const [reached, setReached] = useState(-1)
  const [flash, setFlash] = useState(false)

  useLayoutEffect(() => {
    const measure = () => {
      const full = view.current?.clientHeight ?? 700
      const vh = full - 40 // keep clear of the rounded bottom of the screen
      const root = page.current
      if (!root) return
      // layout offsets (unaffected by the phone's scale)
      const off = (el: HTMLElement) => { let t = 0, e: HTMLElement | null = el; while (e && e !== root) { t += e.offsetTop; e = e.offsetParent as HTMLElement | null } return t }
      const blocks = Array.from(root.querySelectorAll<HTMLElement>('[data-b]')).map((el) => ({ id: el.dataset.b!, t: off(el), b: off(el) + el.offsetHeight }))
      const secs = Array.from(root.querySelectorAll<HTMLElement>('section')).map((s) => s.offsetTop)
      const total = root.offsetHeight
      const PAD = 30
      // greedy: from each stop, the next one starts at the first block that doesn't fully fit
      const stops: number[] = [0]
      for (;;) {
        const cur = stops[stops.length - 1]
        const next = blocks.find((b) => b.b > cur + vh - 4)
        if (!next || cur >= total - full) break
        // jump a full screen: land on the next block's section top when that keeps its heading in view,
        // else in the gap just above the block, so nothing above is ever sliced
        const sec = [...secs].reverse().find((x) => x <= next.t) ?? next.t
        const pb = Math.max(cur, ...blocks.filter((x) => x.b <= next.t).map((x) => x.b))
        let ny = sec > cur && next.b - sec <= vh ? sec : next.t - Math.min(PAD, Math.max(0, next.t - pb))
        ny = Math.min(Math.max(ny, cur + 60), total - full)
        if (ny <= cur) break
        stops.push(ny)
      }
      const at: Record<string, number> = {}
      for (const b of blocks) at[b.id] = stops.findIndex((s) => b.t < s + full - 20)
      setPlan((old) => (old && JSON.stringify(old.stops) === JSON.stringify(stops) ? old : { stops, at }))
    }
    measure()
    document.fonts?.ready.then(measure)
    // images (the closing banner) change the page height once they load: measure again
    const ro = new ResizeObserver(() => measure())
    if (page.current) ro.observe(page.current)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!plan) return
    let dead = false
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
    ;(async () => {
      while (!dead) {
        y.set(0); setReached(0); setFlash(false)
        await sleep(2400)
        for (let k = 1; k < plan.stops.length && !dead; k++) {
          const c = animate(y, -plan.stops[k], { duration: 1.4, ease: [0.65, 0, 0.35, 1] })
          await sleep(700)
          setReached(k)
          await c
          await sleep(2300)
        }
        if (dead) break
        setFlash(true) // page "reloads" to the top
        await sleep(450)
        setReached(-1)
        await sleep(150)
      }
    })()
    return () => { dead = true }
  }, [plan, y])

  // a block shows once the scroll reaches the first stop where it fully fits, and stays shown
  const shown = (id: string) => !!plan && plan.at[id] >= 0 && reached >= plan.at[id]

  return (
    <div className="ms2">
      <div className="ms2-nav" style={{ backgroundImage: 'url(./img/mp/s0.webp)' }}><span className="ms2-burger" aria-hidden><i /><i /><i /></span></div>
      <div className="ms2-view" ref={view}>
        <Shown.Provider value={shown}>
          <motion.div className="ms2-page" ref={page} style={{ y }}><Page /></motion.div>
        </Shown.Provider>
        <motion.div className="ms2-flash" initial={false} animate={{ opacity: flash ? 1 : 0 }} transition={{ duration: flash ? 0.3 : 0.5 }} />
      </div>
    </div>
  )
}