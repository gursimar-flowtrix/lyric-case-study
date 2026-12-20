import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { X, Stagger, Item, InViewTitle, VIEW } from './motion'
import { stories, moreStudies } from '../content'

/* ───────────────────────── Nav (identical to the template) ───────────────────────── */

const Chevron = () => (
  <svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden>
    <path d="M5 7.5 10 12.5 15 7.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/** `autoHide` (V1 default): the nav slides away on scroll down. V2 keeps it pinned. */
export function Nav({ autoHide = true }: { autoHide?: boolean } = {}) {
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    let last = window.scrollY
    const on = () => {
      const y = window.scrollY
      setScrolled(y > 8)
      if (y < 80) setHidden(false)
      else if (autoHide && Math.abs(y - last) > 6) setHidden(y > last)
      last = y
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [autoHide])
  useEffect(() => {
    document.documentElement.classList.toggle('nav-off', hidden)
  }, [hidden])

  return (
    <motion.header
      className={`nav${scrolled ? ' scrolled' : ''}${hidden ? ' nav-hidden' : ''}`}
      initial={{ y: -64, opacity: 0 }}
      animate={{ y: hidden ? '-100%' : 0, opacity: 1 }}
      transition={{ duration: hidden ? 0.4 : 0.55, ease: X }}
    >
      <div className="container nav-inner">
        <a href="#top" aria-label="Flowtrix home">
          <img src="./ft/flowtrix-logo.svg" width={132} height={40} alt="Flowtrix" />
        </a>
        <nav className="nav-links" aria-label="Primary">
          {['Services', 'Case studies', 'Industries', 'Company', 'Resources'].map((l) => (
            <button key={l} className="nav-link">
              {l} <Chevron />
            </button>
          ))}
        </nav>
        <a className="btn-ftx" href="https://www.flowtrix.co/contact" target="_blank" rel="noreferrer">
          <span>Book a call</span>
          <span className="btn-ftx-icon">
            <svg viewBox="0 0 16 13" fill="none" className="is-default" aria-hidden>
              <path d="M8.69 6.32l1.5 1.71 2.01 1.29.35-2.99-.35-2.92-2.05 1.13-1.46 1.78Z" fill="currentColor" />
              <path d="M0 9.04v2.55c0 .58.47 1.05 1.05 1.05H3.6l.53-1.92-.53-1.68-1.75-.53L0 9.04Z" fill="currentColor" />
              <path d="M3.6 0 0 3.6l1.85.53L3.6 3.6l.52-1.65L3.6 0Z" fill="currentColor" />
              <path d="M0 3.6h3.6v5.44H0V3.6Z" fill="currentColor" />
              <path d="M14.5 1.52 12.2 3.41v5.91l2.31 1.89c.35.27.85.03.85-.42V1.93c0-.45-.52-.69-.86-.41ZM8.69 6.32v2.72H3.6v3.6h7.55c.58 0 1.05-.47 1.05-1.05V9.32L8.69 6.32Z" fill="currentColor" />
              <path d="M11.15 0H3.6v3.6h5.09v2.72l3.51-2.91V1.05C12.2.47 11.73 0 11.15 0Z" fill="currentColor" />
            </svg>
            <svg viewBox="0 0 19 15" fill="none" className="is-invert" aria-hidden>
              <path d="M10.24 4.44v3.09l4.17-3.36V1.18C14.41.53 13.88 0 13.22 0H4.19l-.01 4.44h6.06Z" fill="#FBBC05" />
              <path d="M10.24 10.62H4.18l-.01 4.17h9.05c.66 0 1.19-.53 1.19-1.18v-2.7l-4.17-3.38v3.09Z" fill="#34A853" />
              <path d="M4.19 0 0 4.44h4.19L4.19 0Z" fill="#EA4335" />
              <path d="M0 10.62v2.99c0 .65.54 1.18 1.21 1.18h2.96l.01-4.17H0Z" fill="#1967D2" />
              <path d="M4.19 4.44H0v6.18h4.18l.01-6.18Z" fill="#4285F4" />
              <path d="M18.07 12.56V2.4c-.23-1.35-1.71.2-1.71.2l-1.95 1.57v6.74l2.79 2.27c1.01.13.87-.62.87-.62Z" fill="#34A853" />
              <path d="M10.25 7.53l4.16 3.38V4.17l-4.16 3.36Z" fill="#188038" />
            </svg>
          </span>
        </a>
      </div>
    </motion.header>
  )
}

/* ───────────────────────── Contents rail (dashes → card on hover) ───────────────────────── */

export function Toc() {
  const [active, setActive] = useState(0)
  const [show, setShow] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const on = () => {
      const mid = innerHeight * 0.5
      let a = 0
      stories.forEach((s, i) => {
        const el = document.getElementById(`story-${s.id}`)
        if (el && el.getBoundingClientRect().top < mid) a = i
      })
      setActive(a)
      const g = document.querySelector('.gallery')?.getBoundingClientRect()
      setShow(!!g && g.top < innerHeight * 0.6 && g.bottom > innerHeight * 0.4)
    }
    on()
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', on)
    return () => {
      removeEventListener('scroll', on)
      removeEventListener('resize', on)
    }
  }, [])
  const go = (id: string) => document.getElementById(`story-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <motion.nav
      className="toc"
      aria-label="Case study contents"
      initial={false}
      animate={{ opacity: +show, x: show ? 0 : -12, pointerEvents: show ? 'auto' : 'none' }}
      transition={{ duration: 0.4, ease: X }}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOpen(false)}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {open ? (
          <motion.ul
            key="card"
            className="toc-card glass"
            initial={{ opacity: 0, scale: 0.9, filter: 'blur(4px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.94, filter: 'blur(4px)' }}
            transition={{ duration: 0.3, ease: X }}
            style={{ transformOrigin: '0 50%' }}
          >
            {stories.map((s, i) => (
              <li key={s.id}>
                <button className={i === active ? 'on' : ''} aria-current={i === active ? 'true' : undefined} onClick={() => go(s.id)}>
                  <i aria-hidden />
                  {s.label}
                </button>
              </li>
            ))}
          </motion.ul>
        ) : (
          <motion.ul key="rail" className="toc-rail" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            {stories.map((s, i) => (
              <li key={s.id}>
                <button aria-label={s.label} aria-current={i === active ? 'true' : undefined} onClick={() => go(s.id)}>
                  <motion.i animate={{ width: i === active ? 28 : 16, opacity: i === active ? 0.9 : 0.25 }} transition={{ duration: 0.4, ease: X }} />
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}

/* ───────────────────────── Fold blur under the hero ───────────────────────── */

const BLURS = [1, 2.5, 5, 9, 14]
export function FoldBlur() {
  const { scrollY } = useScroll()
  const opacity = useTransform(scrollY, [0, 260], [1, 0])
  const display = useTransform(scrollY, (v) => (v > 280 ? 'none' : 'block'))
  const [top, setTop] = useState<number | null>(null)
  useEffect(() => {
    const on = () => {
      const g = document.querySelector('.hero-grid')
      if (!g) return
      const t = g.getBoundingClientRect().bottom + window.scrollY + 16
      setTop(t < window.innerHeight - 40 ? t : null)
    }
    on()
    const t = setTimeout(on, 1500)
    window.addEventListener('resize', on)
    return () => {
      clearTimeout(t)
      window.removeEventListener('resize', on)
    }
  }, [])
  if (top === null) return null
  return (
    <motion.div aria-hidden className="fold-blur" style={{ opacity, display, top }}>
      {BLURS.map((b, i) => {
        const s = (i / BLURS.length) * 100
        const mask = `linear-gradient(to bottom, transparent ${s}%, #000 ${Math.min(100, s + 100 / BLURS.length)}%)`
        return <div key={b} style={{ position: 'absolute', inset: 0, backdropFilter: `blur(${b}px)`, WebkitBackdropFilter: `blur(${b}px)`, maskImage: mask, WebkitMaskImage: mask }} />
      })}
    </motion.div>
  )
}

/* ───────────────────────── More case studies ───────────────────────── */

const ArrowUR = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
    <path d="M7 17 17 7M9 7h8v8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export function More() {
  return (
    <section className="more">
      <div className="container">
        <Stagger className="more-head">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 576 }}>
            <Item>
              <h2 className="t-h4">More case studies</h2>
            </Item>
            <Item>
              <p className="t-p18 c2">See how we have helped our customers achieve their goals. From B2B enterprises and AI startups to real estate and healthcare, we’ve served all.</p>
            </Item>
          </div>
          <Item>
            <motion.a href="https://www.flowtrix.co/case-studies" className="btn-soft" whileHover="hover">
              View All Case studies
              <motion.span variants={{ hover: { x: 3, y: -3 } }} style={{ display: 'inline-flex' }}>
                <ArrowUR />
              </motion.span>
            </motion.a>
          </Item>
        </Stagger>
        <Stagger className="more-grid" gap={0.15}>
          {moreStudies.map((s, i) => (
            <Item key={i}>
              <a className="study" href="https://www.flowtrix.co/case-studies">
                <motion.div
                  className="study-img"
                  variants={{ hidden: { clipPath: 'inset(0 0 100% 0 round 12px)' }, show: { clipPath: 'inset(0 0 0% 0 round 12px)', transition: { duration: 1.1, ease: X } } }}
                >
                  <img src={s.img} alt="" />
                </motion.div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <h3 className="t-h6">{s.title}</h3>
                  <p className="t-p16 c2">{s.desc}</p>
                </div>
                <div className="study-meta">
                  <span className="t-h6" style={{ fontWeight: 600 }}>
                    {s.stat} <span style={{ fontWeight: 400 }}>{s.statLabel}</span>
                  </span>
                  <ArrowUR />
                </div>
              </a>
            </Item>
          ))}
        </Stagger>
      </div>
    </section>
  )
}

/* ───────────────────────── Footer (identical to the template) ───────────────────────── */

const ft = (f: string) => `./ft/${f}`
const DOTS: [number, number][] = [
  [379, 225],
  [1052, 225],
  [564, 376],
  [869, 72],
]
const COLS: [string, string[]][] = [
  ['Services', ['Webflow', 'Figma to Webflow', 'Migration', 'Webflow Enterprise', 'Branding & UI/UX', 'Motion Graphics', 'SEO']],
  ['Compare', ['Webflow', 'Figma to Webflow', 'Migration', 'Webflow Enterprise', 'Branding & UI/UX', 'Motion Graphics', 'SEO']],
  ['Industry', ['SaaS', 'Fintech', 'B2B', 'B2C', 'Ed-Tech', 'Healthcare', 'Supply Chain', 'Real Estate', 'Mobile Apps', 'AI', 'Marketing']],
  ['Knowledge center', ['Blogs', 'Testimonial', 'Case studies', 'Ebook', 'FAQs', 'Glossary']],
  ['Company', ['About us', 'Our team', 'Career', 'Partner', 'Sitemap']],
]
const up = (delay = 0, y = 24) => ({
  hidden: { opacity: 0, y },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: X, delay } },
})

export function Footer() {
  return (
    <footer className="ft">
      <motion.section className="ft-cta" initial="hidden" whileInView="show" viewport={VIEW}>
        <motion.div className="ft-stage ft-cta-art" variants={{ hidden: { opacity: 0, scale: 1.04 }, show: { opacity: 1, scale: 1, transition: { duration: 1.6, ease: X } } }} />
        <div className="ft-stage">
          {DOTS.map(([x, y], i) => (
            <motion.i
              key={i}
              className="ft-dot"
              style={{ left: `${(x / 1440) * 100}%`, top: y }}
              variants={{ hidden: { opacity: 0, scale: 0 }, show: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 260, damping: 16, delay: 0.6 + i * 0.12 } } }}
            >
              <motion.b animate={{ scale: [1, 2.6], opacity: [0.55, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut', delay: i * 0.6 }} />
            </motion.i>
          ))}
          <div className="ft-cta-content">
            <InViewTitle className="ft-h1" text="Let’s build your next website right now" delay={0.3} />
            <motion.div className="ft-cta-row" variants={up(0.9, 16)}>
              <motion.a href="https://www.flowtrix.co/contact" className="ft-btn-light" whileHover="hover" whileTap={{ scale: 0.98 }}>
                <span>Schedule a call</span>
                <motion.i className="ft-btn-arrow" variants={{ hover: { x: 3 } }}>
                  <img src={ft('arrow-right.svg')} width={24} height={24} alt="" />
                </motion.i>
              </motion.a>
              <motion.a href="https://www.flowtrix.co/case-studies" className="ft-btn-dark" whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                <span>Case studies</span>
              </motion.a>
            </motion.div>
          </div>
        </div>
      </motion.section>

      <motion.section className="ft-wrap" initial="hidden" whileInView="show" viewport={{ ...VIEW, amount: 0.15 }}>
        <div className="ft-stage ft-wrap-art" />
        <div className="ft-inner">
          <div className="ft-main">
            <motion.div className="ft-first" variants={up(0)}>
              <div className="ft-ask">
                <p className="ft-label-w">Ask AI about Flowtrix</p>
                <img src={ft('ai-icons.png')} width={232} height={40} alt="ChatGPT, Perplexity, Claude, Grok, Gemini" />
              </div>
              <div className="ft-sub">
                <p className="ft-label-w">Subscribe now for expert insights</p>
                <form className="ft-field" onSubmit={(e) => e.preventDefault()}>
                  <input type="email" placeholder="Your email address" aria-label="Your email address" />
                  <button type="submit" aria-label="Subscribe">
                    <img src={ft('submit.svg')} width={34} height={34} alt="" />
                  </button>
                </form>
              </div>
              <div className="ft-social">
                <a href="#" aria-label="LinkedIn" className="on">
                  <img src={ft('linkedin.svg')} width={24} height={24} alt="" />
                </a>
                {[0, 1, 2].map((i) => (
                  <a key={i} href="#" aria-label="X">
                    <img src={ft('x.svg')} width={24} height={24} alt="" />
                  </a>
                ))}
              </div>
            </motion.div>
            <div className="ft-links">
              {COLS.map(([h, items], i) => (
                <motion.div key={h} className="ft-col" variants={up(0.08 + i * 0.07)}>
                  <p className="ft-col-h">{h}</p>
                  <ul>
                    {items.map((t) => (
                      <li key={t}>
                        <a href="#">{t}</a>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>
          </div>
          <motion.div className="ft-contact" variants={up(0.3)}>
            <div className="ft-addr">
              <div className="ft-a" style={{ width: 260 }}>
                <p className="ft-a-h">
                  <img src={ft('flag-us.svg')} width={26.67} height={20} alt="" />
                  United States
                </p>
                <p className="ft-a-t">131 Continental Dr, Suite 305, Newark, Delaware, 19713</p>
              </div>
              <div className="ft-a" style={{ flex: 1 }}>
                <p className="ft-a-h">
                  <img src={ft('flag-in.png')} width={24} height={18} alt="" />
                  India
                </p>
                <p className="ft-a-t">235, 2nd floor, 13th Cross Rd, 2nd Stage, Hoysala Nagar, Indiranagar, Bengaluru, Karnataka, India, 560038</p>
              </div>
            </div>
            <div className="ft-mail">
              <p>Send a message</p>
              <a href="mailto:hello@flowtrix.co">hello@flowtrix.co</a>
            </div>
          </motion.div>
          <div className="ft-bottom">
            <div className="ft-logo">
              <motion.div className="ft-logo-clip" variants={{ hidden: { clipPath: 'inset(100% 0 0 0)' }, show: { clipPath: 'inset(0% 0 0 0)', transition: { duration: 1.2, ease: X, delay: 0.35 } } }}>
                <motion.img src={ft('logo-word.svg')} alt="Flowtrix" style={{ left: '27.97%', width: '72.04%', top: 0, height: '100%' }} variants={{ hidden: { y: '40%' }, show: { y: '0%', transition: { duration: 1.2, ease: X, delay: 0.35 } } }} />
                <motion.img src={ft('logo-mark-a.svg')} alt="" style={{ left: '10.49%', width: '13.27%', top: 0, height: '99.11%' }} variants={{ hidden: { y: '40%' }, show: { y: '0%', transition: { duration: 1.2, ease: X, delay: 0.25 } } }} />
                <motion.img src={ft('logo-mark-b.svg')} alt="" style={{ left: 0, width: '10.87%', top: '17.83%', height: '81.28%' }} variants={{ hidden: { y: '40%' }, show: { y: '0%', transition: { duration: 1.2, ease: X, delay: 0.2 } } }} />
              </motion.div>
              <motion.div className="ft-badge" variants={{ hidden: { opacity: 0, y: 20, scale: 0.96 }, show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.8, ease: X, delay: 1.1 } } }}>
                <div className="ft-badge-text">
                  <img src={ft('avatars.png')} width={78.69} height={40} alt="" />
                  <p>
                    See how Flowtrix can <span className="g">transform your digital journey</span> in just 20 minutes
                    <img className="ft-underline" src={ft('underline.png')} alt="" />
                  </p>
                </div>
                <a href="https://www.flowtrix.co/contact" className="ft-badge-btn">
                  Book a call
                </a>
              </motion.div>
            </div>
            <motion.div className="ft-block" variants={up(0.5, 10)}>
              <span>©Flowtrix LLC 2024. All Rights Reserved</span>
              <span className="ft-legal">
                <a href="#">Terms &amp; Condition</a>
                <i />
                <a href="#">Privacy Policy</a>
              </span>
            </motion.div>
          </div>
        </div>
      </motion.section>
    </footer>
  )
}
