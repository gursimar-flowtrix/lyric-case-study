import { motion } from 'framer-motion'
import { CountUp, I, Icon, Item, Title, stagger, vCard, vText, X } from '../tpl/motion'
import { RippleShade } from '../tpl/RippleShade'

/* Top of the page, as on the Dolfin V1 case study: breadcrumb, headline,
   intro, a stats card and the client quote. */

const base = import.meta.env.BASE_URL
const subV = { hidden: vText.hidden, show: { ...(vText.show as object), transition: { duration: 0.7, ease: X, delay: 0.55 } } }
const chipV = { hidden: { opacity: 0, scale: 0.8 }, show: { opacity: 1, scale: 1, transition: { type: 'spring' as const, stiffness: 400, damping: 22 } } }

const STATS = [
  { v: '10+', l: 'Pages developed', icon: 'layout' as const },
  { v: '4', l: 'Weeks to launch', icon: 'trend' as const },
  { v: '10x', l: 'Faster content updates', icon: 'click' as const },
]
const CHIPS = [
  { icon: 'icon-bag.svg', label: 'AI-first supply chain' },
  { icon: 'icon-people.svg', label: 'Executives & data scientists' },
  { icon: 'icon-dollar.svg', label: 'Brand identity & 3D' },
]

export default function LyricHero() {
  return (
    <section className="hero ly-hero">
      <div className="container">
        <motion.div className="hero-head" initial="hidden" animate="show" variants={stagger(0.1, 0.05)}>
          <Item>
            <nav className="crumbs" aria-label="Breadcrumb">
              <a href="https://www.flowtrix.co/case-studies">
                <img src={`${base}ft/icon-back.svg`} width={20} height={20} alt="" />
                Back
              </a>
              <span style={{ color: 'var(--text-4)' }}>/</span>
              <span className="c3">Lyric</span>
            </nav>
          </Item>
          <Title className="t-h1 hero-title" text="A Webflow website for the platform supply chains decide on" delay={0.15} trailFrom={5} pixel />
          <motion.p className="t-p18 c3 hero-sub" variants={subV}>
            Lyric is the AI-first platform supply chain teams use to model, plan and decide on one system, trusted by Coca-Cola Consolidated, BODYARMOR, Estée Lauder and Krispy Kreme. Flowtrix gave it a brand identity and a Webflow site built to match the product.
          </motion.p>
        </motion.div>

        <motion.div className="hero-grid" initial="hidden" animate="show" variants={stagger(0.12, 0.75)}>
          <motion.div className="panel stats3" variants={vCard}>
            <RippleShade />
            <div className="stats3-row">
              {STATS.map((s, i) => (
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
              {CHIPS.map((c) => (
                <motion.span key={c.label} className="chip" variants={chipV}>
                  <img src={`${base}ft/${c.icon}`} width={16} height={16} alt="" />
                  {c.label}
                </motion.span>
              ))}
              <span className="chip built-chip">
                <img src={`${base}ft/logo-webflow.svg`} width={20} height={18} alt="" style={{ objectFit: 'contain' }} />
                Built on Webflow
              </span>
            </motion.div>
          </motion.div>

          <motion.figure className="panel quote quote-top" variants={vCard} style={{ margin: 0 }}>
            <div className="quote-body">
              <span className="quote-mark" aria-hidden>“</span>
              <img className="quote-logo" src={`${base}img/lyric/lyric-logo-dark.png`} height={32} alt="Lyric" style={{ width: 'auto' }} />
              <blockquote>
                “We had a fantastic experience <span className="hl">working with the Flowtrix team</span> to create a private web-app for our exclusive members’ community of top tech entrepreneurs.”
              </blockquote>
              <figcaption className="person">
                <img src={`${base}img/lyric/ganesh.png`} alt="" style={{ background: '#2a1f36' }} />
                <div>
                  <div className="t-p16" style={{ fontWeight: 600 }}>Ganesh Ramakrishna</div>
                  <div className="t-p14 c3">Founder &amp; CEO, Lyric</div>
                </div>
              </figcaption>
            </div>
          </motion.figure>
        </motion.div>
      </div>
    </section>
  )
}
