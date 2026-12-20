import { AnimatePresence, motion } from 'framer-motion'
import { CountUp, I, Icon, Item, Stagger, Title, X, stagger, vCard, vText } from './motion'
import { RippleShade } from './RippleShade'
import { client, hero, testimonial } from '../content'

const subV = { hidden: vText.hidden, show: { ...(vText.show as object), transition: { duration: 0.7, ease: X, delay: 0.55 } } }
const chipV = { hidden: { opacity: 0, scale: 0.8 }, show: { opacity: 1, scale: 1, transition: { type: 'spring' as const, stiffness: 400, damping: 22 } } }

export function Hero() {
  return (
    <section className="hero">
      <div className="container">
        <motion.div className="hero-head" initial="hidden" animate="show" variants={stagger(0.1, 0.05)}>
          <Item>
            <nav className="crumbs" aria-label="Breadcrumb">
              <a href="https://www.flowtrix.co/case-studies">
                <img src="./ft/icon-back.svg" width={20} height={20} alt="" />
                Back
              </a>
              <span style={{ color: 'var(--text-4)' }}>/</span>
              <span className="c3">{hero.crumb}</span>
            </nav>
          </Item>
          <Title className="t-h1 hero-title" text={hero.title} delay={0.15} trailFrom={hero.trailFrom} pixel />
          <motion.p className="t-p18 c3 hero-sub" variants={subV}>
            {hero.sub}
          </motion.p>
        </motion.div>

        <motion.div className="hero-grid" initial="hidden" animate="show" variants={stagger(0.12, 0.75)}>
          <motion.div className="panel stats3" variants={vCard}>
            <RippleShade />
            <div className="stats3-row">
              {hero.stats.map((s, i) => (
                <div key={s.l}>
                  <span className="story-badge lg" aria-hidden>
                    <Icon d={I[s.icon]} size={20} />
                  </span>
                  <CountUp className="v" value={s.v} delay={0.95 + i * 0.1} />
                  <b>{s.l}</b>
                </div>
              ))}
            </div>
            <motion.div className="chips" variants={stagger(0.06, 0.5)}>
              {hero.chips.map((c) => (
                <motion.span key={c.label} className="chip" variants={chipV}>
                  <img src={`./ft/${c.icon}`} width={16} height={16} alt="" />
                  {c.label}
                </motion.span>
              ))}
              <span className="chip built-chip">
                <img src="./ft/logo-webflow.svg" width={20} height={18} alt="" style={{ objectFit: 'contain' }} />
                Built on Webflow
              </span>
            </motion.div>
          </motion.div>

          <motion.figure className="panel quote quote-top" data-v="marker" variants={vCard} style={{ margin: 0 }}>
            <div className="quote-body">
              <span className="quote-mark" aria-hidden>
                “
              </span>
              <img className="quote-logo" src={client.logo} width={150} height={37} alt={client.name} />
              <blockquote>
                {testimonial.before}
                <span className="hl">{testimonial.highlight}</span>
                {testimonial.after}
              </blockquote>
              <figcaption className="person">
                <img src={testimonial.portrait} alt="" />
                <div>
                  <div className="t-p16" style={{ fontWeight: 600 }}>
                    {testimonial.name}
                  </div>
                  <div className="t-p14 c3">{testimonial.role}</div>
                </div>
              </figcaption>
            </div>
          </motion.figure>
        </motion.div>
      </div>
    </section>
  )
}

/** Sticky sidebar: client card, then the "Want us to fix these for you?" call card. */
export function Sidebar() {
  return (
    <Stagger as="aside" className="sidebar" gap={0.12}>
      <Item className="card intro-card">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
          <img src={client.logo} width={118} height={29} alt={client.name} style={{ width: 118, height: 29, objectFit: 'contain', objectPosition: 'left' }} />
          <p className="t-p16" style={{ color: '#545454' }}>
            {client.about}
          </p>
        </div>
        <a className="live-btn" href={client.site} target="_blank" rel="noreferrer" aria-label="Visit live site (opens in a new tab)">
          Visit live site
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M14 4h6v6" />
            <path d="M20 4 11 13" />
            <path d="M18 14v4.5A1.5 1.5 0 0 1 16.5 20h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10" />
          </svg>
        </a>
      </Item>
      <AnimatePresence>
        <motion.div
          key="cta"
          className="cta-card"
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: X }}
        >
          <motion.div className="glow" animate={{ opacity: [0.6, 1, 0.6], scale: [1, 1.08, 1] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }} />
          <div className="avatars" style={{ position: 'relative' }}>
            <img src="./ft/avatar-1.png" alt="" />
            <img src="./ft/avatar-2.png" alt="" />
          </div>
          <p className="t-h6" style={{ position: 'relative', maxWidth: 270 }}>
            Want us to fix these for you?
          </p>
          <motion.a className="btn-white" href="https://www.flowtrix.co/contact" whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
            <img src="./ft/icon-calendar.svg" width={22} height={22} alt="" /> Book a call
          </motion.a>
        </motion.div>
      </AnimatePresence>
    </Stagger>
  )
}
