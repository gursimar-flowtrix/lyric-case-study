import { Fragment, useEffect, useRef, useState } from 'react'
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform, type Variants } from 'framer-motion'
import { X as EASE } from '../tpl/motion'

/**
 * Dolfin's homepage hero (heydolfin.com at 1440×900), rebuilt in code so it
 * can play inside the laptop mockup: nav, headline, text and button animate
 * in with Framer Motion, and the orbit below is Dolfin's own header video,
 * cropped to the strip a 900px-tall screen shows.
 */

export const SCREEN_W = 1440
export const SCREEN_H = 900

const Chevron = () => (
  <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden>
    <path d="M5 7.5 10 12.5 15 7.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const container: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.15 } } }
const fadeDown: Variants = { hidden: { opacity: 0, y: -12 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } }
const fadeUp: Variants = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } } }
const popIn: Variants = { hidden: { opacity: 0, scale: 0.85 }, show: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 320, damping: 18 } } }
const press = { whileHover: { y: -2, scale: 1.03 }, whileTap: { scale: 0.96 }, transition: { type: 'spring', stiffness: 400, damping: 20 } } as const

// [word, dot colour] — the coloured full stops are Dolfin's audience colours
const LINE1: [string, string?][] = [['Loved'], ['by'], ['sales'], ['reps', '#F9A8D4'], ['Trusted'], ['by']]
const LINE2: [string, string?][] = [['Finance', '#007E8A'], ['Easy'], ['for'], ['RevOps', '#BEF04E']]

export function DolfinScreen({ play }: { play: boolean }) {
  const reduce = useReducedMotion()
  const video = useRef<HTMLVideoElement>(null)
  const inView = useInView(video, { amount: 0.1 })
  useEffect(() => {
    const v = video.current
    if (!v || reduce) return
    if (inView) v.play().catch(() => {})
    else v.pause()
  }, [inView, reduce])

  const [k, setK] = useState(0)
  const [phase, setPhase] = useState(0) // 0 idle · 1 hero · 2 trust · 3 counter
  const [cur, setCur] = useState<{ x: number; y: number; o: number; down?: boolean }>({ x: 1180, y: 760, o: 0 })
  const [lift, setLift] = useState(false)
  const [hov, setHov] = useState(false)
  const [flash, setFlash] = useState(false)
  const py = useMotionValue(0)
  /* stop-and-go page scroll with small interactions at each stop
     (rhythm taken from the Recruiterflow screen recording) */
  useEffect(() => {
    if (!play || reduce) return
    let alive = true
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
    const go = (y: number, d = 1.15) => animate(py, y, { duration: d, ease: [0.65, 0, 0.35, 1] })
    ;(async () => {
      while (alive) {
        py.set(0); setPhase(1); setK((n) => n + 1); setLift(false); setHov(false)
        setCur({ x: 1180, y: 760, o: 0 })
        await wait(1500); if (!alive) break
        setCur({ x: 742, y: 505, o: 1 }) // glide to the CTA
        await wait(850); setHov(true)
        await wait(1300); setHov(false); if (!alive) break
        setCur({ x: 980, y: 700, o: 0 })
        go(-430); await wait(2300); if (!alive) break
        go(-1120); await wait(450); setPhase(2)
        await wait(1100); setCur({ x: 700, y: 640, o: 1 }) // hover a persona card
        await wait(800); setLift(true)
        await wait(1700); setLift(false); setCur({ x: 820, y: 760, o: 0 })
        if (!alive) break
        go(-1718); await wait(450); setPhase(3)
        await wait(3600); if (!alive) break
        setFlash(true); await wait(380)
        setPhase(0); py.set(0)
        await wait(60); setFlash(false)
      }
    })()
    return () => { alive = false }
  }, [play, reduce, py])
  const settled = reduce || (play && phase > 0)

  // same reveal as "Trust. Motivation. Growth.": each word rises out of its own mask, one after another
  const words = (list: [string, string?][], off: number) =>
    list.map(([w, dot], i) => (
      <Fragment key={w + i}>
        <span className="ds-mask">
          <motion.span style={{ display: 'inline-block' }} initial={{ y: '110%' }} animate={{ y: settled ? '0%' : '110%' }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: settled ? 0.35 + (off + i) * 0.12 : 0 }}>
            {w}
            {dot && <span style={{ color: dot }}>.</span>}
          </motion.span>
        </span>{' '}
      </Fragment>
    ))

  return (
    <motion.div className="ds" initial={reduce ? false : 'hidden'} animate={play || reduce ? 'show' : 'hidden'} variants={container}>

      <motion.div className="ds-page" style={{ y: py }}>
      <motion.div key={k} className="ds-copy" initial="hidden" animate={settled ? 'show' : 'hidden'}>
        <motion.h3 variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.35 } } }}>
          {words(LINE1, 0)}
          <br />
          {words(LINE2, LINE1.length)}
        </motion.h3>
        <motion.p variants={{ ...fadeUp, show: { ...(fadeUp.show as object), transition: { duration: 0.7, ease: EASE, delay: 0.95 } } }}>
          The sales compensation platform that makes sales commissions easy to manage for RevOps and Finance, positively impacting sales rep behavior and performance, without errors and revenue leakage.
        </motion.p>
        <motion.span className={`ds-cta${hov ? ' is-hov' : ''}`} variants={{ ...popIn, show: { ...(popIn.show as object), transition: { type: 'spring', stiffness: 320, damping: 18, delay: 1.15 } } }} {...press}>
          Get a Free Audit
        </motion.span>
      </motion.div>

      <div className="ds-orbit">
        <motion.video variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 1, ease: EASE, delay: 0.6 } } }} ref={video} src="./img/hero-orbit.mp4" poster="./img/hero-orbit-poster.jpg" muted loop playsInline preload="auto" />
      </div>
      <HomeBelow phase={reduce ? 3 : phase} lift={lift} />
      </motion.div>
      <div className="ds-navbg" />
      <motion.svg className="ds-cursor" width="34" height="34" viewBox="0 0 24 24" initial={false} animate={{ x: cur.x, y: cur.y, opacity: cur.o, scale: cur.down ? 0.82 : 1 }} transition={{ x: { duration: 0.9, ease: [0.65, 0, 0.35, 1] }, y: { duration: 0.9, ease: [0.65, 0, 0.35, 1] }, opacity: { duration: 0.3 }, scale: { duration: 0.12 } }}>
        <path d="M4 2.5v17.2l4.6-4.4 2.9 6.6 3-1.3-2.9-6.5H18L4 2.5z" fill="#012233" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
      </motion.svg>
      <motion.div className="ds-flash" initial={false} animate={{ opacity: flash ? 1 : 0 }} transition={{ duration: flash ? 0.35 : 0.6 }} />
      <motion.nav className="ds-nav" variants={container}>
        <motion.img variants={fadeDown} src="./img/dolfin-logo.svg" alt="Dolfin" width={106} height={30} />
        <ul>
          {['Product', 'Solutions', 'Customers', 'Resources', 'Pricing', 'About'].map((l) => (
            <motion.li key={l} variants={fadeDown}>
              {l}
              {['Product', 'Solutions', 'Resources'].includes(l) && <Chevron />}
            </motion.li>
          ))}
        </ul>
        <motion.span className="ds-login" variants={fadeDown} {...press}>
          Log in
        </motion.span>
        <motion.span className="ds-demo" variants={fadeDown} {...press}>
          Book a demo
        </motion.span>
      </motion.nav>
    </motion.div>
  )
}

const TMG: [string, string][] = [['Trust', '#F9A8D4'], ['Motivation', '#007E8A'], ['Growth', '#BEF04E']]
const ease2 = [0.16, 1, 0.3, 1] as const
function Counter({ on }: { on: boolean }) {
  const v = useMotionValue(0)
  const txt = useTransform(v, (n) => '€' + Math.round(n).toLocaleString('en-US'))
  useEffect(() => {
    if (!on) { v.set(0); return }
    const c = animate(v, 115938272, { duration: 2.4, ease: [0.22, 1, 0.36, 1], delay: 0.2 })
    return () => c.stop()
  }, [on, v])
  return <motion.span>{txt}</motion.span>
}
/** the homepage below the hero, down to the €115M counter */
function HomeBelow({ phase, lift }: { phase: number; lift: boolean }) {
  const t = phase >= 2, c = phase >= 3
  return (
    <>
      <motion.div className="hp-logos" animate={{ opacity: t ? 1 : 0 }} transition={{ duration: 0.6 }}>
        <motion.img src="./img/hp/logos.webp" alt="" animate={{ x: t ? -60 : 0 }} transition={{ duration: t ? 9 : 0, ease: 'linear' }} />
      </motion.div>
      <h4 className="hp-tmg">
        {TMG.map(([w, dot], i) => (
          <span key={w} className="ds-mask"><motion.span style={{ display: 'inline-block' }} animate={{ y: t ? '0%' : '110%' }} transition={{ duration: 0.8, ease: ease2, delay: t ? 0.3 + i * 0.12 : 0 }}>{w}<span style={{ color: dot }}>.</span></motion.span></span>
        ))}
      </h4>
      <motion.img className="hp-row hp-row1" src="./img/hp/row1.webp" alt="" animate={{ opacity: t ? 1 : 0, x: t ? 0 : 90 }} transition={{ duration: 1.1, ease: ease2, delay: t ? 0.55 : 0 }} />
      <motion.img className="hp-row hp-row2" src="./img/hp/row2.webp" alt="" animate={{ opacity: t ? 1 : 0, x: t ? 0 : -90 }} transition={{ duration: 1.1, ease: ease2, delay: t ? 0.75 : 0 }} />
      <motion.img className="hp-card" src="./img/hp/card-reps.webp" alt="" animate={{ opacity: t ? 1 : 0, y: lift ? -8 : 0, scale: lift ? 1.03 : 1, boxShadow: lift ? '0 18px 40px #00223326' : '0 0 0 #0000' }} transition={{ duration: 0.45, ease: ease2, opacity: { duration: 1.1, delay: t ? 0.55 : 0 } }} />
      <div className="hp-num"><Counter on={c} /></div>
      <motion.p className="hp-cap" animate={{ opacity: c ? 1 : 0, y: c ? 0 : 16 }} transition={{ duration: 0.8, ease: ease2, delay: c ? 0.5 : 0 }}>
        Over 100M in commissions automated so far (and counting).<br />Verified, traceable, and explained by Flipper. Full clarity on every cent.
      </motion.p>
    </>
  )
}
