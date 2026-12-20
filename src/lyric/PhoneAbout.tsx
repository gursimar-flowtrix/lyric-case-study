import { useEffect, useRef, useState } from 'react'
import { motion, useInView, AnimatePresence, useMotionValue, useTransform, animate } from 'framer-motion'

/* Phone on a flat Lyric violet field. The screen is the real lyric.tech
   About Us page (mobile capture) scrolling under its fixed header, stopping
   on each section; then a jagged plum/violet interlude with a line from
   the page cuts in, covers the jump back to the top, and the loop restarts. */

const IMG_H = 8600 // px of about-scroll.webp (585 wide)
const STOPS = [
  { y: 0, hold: 850 },
  { y: 1050, hold: 650 },
  { y: 2760, hold: 700 },
  { y: 4590, hold: 750 },
  { y: 6190, hold: 800 },
]
const MOVE = 900
const SEC_END = 3535 // end of the hero section, px of the 585-wide capture
const VIEW_H = 1196 // phone viewport height in the same units
const INTER = 1700

export default function PhoneAbout() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { amount: 0.35 })
  const [s, setS] = useState(0)
  const [inter, setInter] = useState(false)

  useEffect(() => {
    if (!inView) return
    let t: number
    let i = 0
    const next = () => {
      if (i < STOPS.length - 1) {
        t = window.setTimeout(() => { i++; setS(i); next() }, STOPS[i].hold + (i ? MOVE : 0))
      } else {
        t = window.setTimeout(() => {
          setInter(true)
          t = window.setTimeout(() => { i = 0; setS(0) }, 650)
          window.setTimeout(() => { setInter(false); next() }, INTER)
        }, STOPS[i].hold + MOVE)
      }
    }
    next()
    return () => { clearTimeout(t); setS(0); setInter(false) }
  }, [inView])

  const yv = useMotionValue(0)
  useEffect(() => {
    const to = STOPS[s].y
    if (s === 0) { yv.set(0); return }
    const c = animate(yv, to, { duration: MOVE / 1000, ease: [0.65, 0, 0.35, 1] })
    return () => c.stop()
  }, [s, yv])
  const pageY = useTransform(yv, (v) => `-${(v / IMG_H) * 100}%`)
  /* The site's hero photo is sticky for its whole first section (to the
     founder sign-off); it only scrolls away once that section ends. */
  const bgY = useTransform(yv, (v) => `-${(Math.max(0, v - (SEC_END - VIEW_H)) / VIEW_H) * 100}%`)
  return (
    <motion.figure
      ref={ref}
      className="ly-shot tall ly-pa"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="ly-pa-phone">
        <div className="ly-pa-screen">
          <div className="ly-pa-status"><b>9:41</b><span className="ly-pa-isl" />
            <svg className="ly-pa-sys" viewBox="0 0 68 12" aria-hidden>
              <g fill="#fff"><rect x="0" y="8" width="3" height="4" rx=".7" /><rect x="4.5" y="6" width="3" height="6" rx=".7" /><rect x="9" y="3.5" width="3" height="8.5" rx=".7" /><rect x="13.5" y="1" width="3" height="11" rx=".7" /></g>
              <path d="M29 3.2a9 9 0 0 1 11.6 0M31 5.7a5.8 5.8 0 0 1 7.6 0M33 8.2a2.6 2.6 0 0 1 3.6 0" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
              <circle cx="34.8" cy="10.4" r="1.1" fill="#fff" />
              <rect x="44.5" y="1" width="20" height="10" rx="3" fill="none" stroke="#fff" strokeOpacity=".45" />
              <rect x="46.2" y="2.7" width="16.6" height="6.6" rx="1.6" fill="#fff" />
              <path d="M66 4.2v3.6a1.9 1.9 0 0 0 0-3.6Z" fill="#fff" fillOpacity=".45" />
            </svg></div>
          <div className="ly-pa-view">
            <motion.img className="ly-pa-bg" src="./img/lyric/about-bg.webp" alt="" style={{ y: bgY }} />
            <motion.img
              className="ly-pa-page"
              src="./img/lyric/about-scroll.webp"
              alt="Lyric About Us page scrolling on a phone"
              style={{ y: pageY }}
            />
            <img className="ly-pa-head" src="./img/lyric/about-head.webp" alt="" />
          </div>
          <AnimatePresence>
            {inter && (
              <motion.div className="ly-pa-inter" key="i"
                initial={{ clipPath: 'polygon(0 0, 0 0, 0 100%, 0 100%)' }}
                animate={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)' }}
                exit={{ clipPath: 'polygon(100% 0, 100% 0, 100% 100%, 100% 100%)' }}
                transition={{ duration: 0.45, ease: [0.65, 0, 0.35, 1] }}
              >
                <motion.svg className="ly-pa-bolt" viewBox="0 0 100 100" preserveAspectRatio="none"
                  initial={{ x: '-60%', y: '40%' }} animate={{ x: 0, y: 0 }} transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}>
                  <polygon points="0,52 34,38 30,56 70,40 64,60 100,46 100,100 0,100" fill="#735385" />
                  <polygon points="0,70 40,56 36,72 76,58 70,76 100,66 100,100 0,100" fill="#B9A9C2" />
                </motion.svg>
                <h4>
                  {['Math,', 'not magic.'].map((w, k) => (
                    <motion.span key={w} className={k ? '' : 'p'} initial={{ y: '110%' }} animate={{ y: 0 }}
                      transition={{ duration: 0.45, delay: 0.25 + k * 0.08, ease: [0.22, 1, 0.36, 1] }}>{w}</motion.span>
                  ))}
                </h4>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.figure>
  )
}
