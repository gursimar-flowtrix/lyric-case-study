import StoryColumns from './StoryColumns'
import LyricHero from './LyricHero'
import CitiesGlobe from './CitiesGlobe'
import WhyStack from './WhyStack'
import StatsBento from './StatsBento'
import { BeforeAfter } from './BeforeAfter'
import { useEffect, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Footer, More, Nav } from '../tpl/Chrome'
import { X } from '../tpl/motion'
import { PlatformStack } from './PlatformStack'
import RoleCards from './RoleCards'
import HeroLaptop from './HeroLaptop'
import PaletteIndex from './PaletteIndex'
import ConnectBoard from './ConnectBoard'
import PhoneAbout from './PhoneAbout'
import Testimonial from './Testimonial'
import MeshTablet from './MeshTablet'
import AgentLoop from './AgentLoop'
import Multiverse from './Multiverse'
import SpeakerStack from './SpeakerStack'
import AgentsTitle from './AgentsTitle'
import TypeSpecimen from './TypeSpecimen'
import LyricUI from './LyricUI'
import { chapters, impact, role, type ChapterId } from './content'

/**
 * Lyric case study, from the Figma frame "Lyric - Case Study" (Flowtrix Case
 * Studies 2026): the V2 showcase layout (sticky sidebar + media grid) in the
 * dark Flowtrix look. Mockups are 2x exports of the Figma tiles; the
 * challenges list, before/after and impact are built in code.
 */

const img = (f: string) => `./img/lyric/${f}.webp`

/** Media tile: fades up as it enters. */
const Pair = ({ children }: { children: ReactNode }) => <div className="ly-pair">{children}</div>

function Chapter({ id, children }: { id: ChapterId; children: ReactNode }) {
  return (
    <section className="v2-chapter" data-chapter={id} id={`ch-${id}`}>
      {children}
    </section>
  )
}

/** Which chapter is under the reading line (40% down the screen). */
function useChapter() {
  const [cur, setCur] = useState<ChapterId>('introduction')
  useEffect(() => {
    const on = () => {
      const line = window.innerHeight * 0.4
      let best: ChapterId = 'introduction'
      document.querySelectorAll<HTMLElement>('[data-chapter]').forEach((el) => {
        if (el.getBoundingClientRect().top <= line) best = el.dataset.chapter as ChapterId
      })
      setCur(best)
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
    }
  }, [])
  return cur
}

/** How much of the nav is still on screen, as --nav-vis (the sidebar fills the rest). */
function useNavVisible() {
  useEffect(() => {
    const root = document.documentElement
    const on = () => {
      const n = document.querySelector<HTMLElement>('.nav')
      const h = n ? n.offsetTop + n.offsetHeight - window.scrollY : 0
      root.style.setProperty('--nav-vis', `${Math.max(0, Math.round(h))}px`)
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
    }
  }, [])
}

const jump = (id: ChapterId) => {
  const el = document.getElementById(`ch-${id}`)
  if (!el) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 24, behavior: reduce ? 'auto' : 'smooth' })
}


function SideBar({ cur }: { cur: ChapterId }) {
  return (
    <aside className="v2-side ly-side">
      <div className="v2-side-top">
        <a className="ly-site" href="https://www.lyric.tech" target="_blank" rel="noreferrer">
          website <i className="ly-dot" aria-hidden />
        </a>
        <p className="ly-tags">[WEBSITE] - [WEBFLOW DEV] - [3D]</p>

        <nav className="v2-acc" aria-label="Chapters">
          {chapters.map((c) => {
            const on = c.id === cur
            return (
              <div key={c.id} className={`v2-acc-item${on ? ' on' : ''}`}>
                <button type="button" aria-expanded={on} aria-current={on ? 'true' : undefined} onClick={() => jump(c.id)}>
                  {c.label}
                </button>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div
                      className="v2-acc-body"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.5, ease: X }}
                    >
                      <div className="v2-acc-text">
                        <p>{c.text}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}

/** s07a: the Lyric wordmark over a wireframe landscape. */
export function TerrainShot() {
  return (
    <motion.figure
      className="ly-shot tall ly-terrain"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, ease: X }}
    >
      <img src={img('s07a')} alt="Lyric wordmark over a wireframe landscape" loading="lazy" decoding="async" />
    </motion.figure>
  )
}

/** s09: the type specimen on a lit cube. */
export function TypeShot() {
  return (
    <motion.figure
      className="ly-shot wide ly-terrain"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, ease: X }}
    >
      <img src={img('s09')} alt="Lyric type specimen on a lit cube, Light to Black" loading="lazy" decoding="async" />
    </motion.figure>
  )
}

export function Impact() {
  return (
    <div className="ly-impact">
      <p className="ly-label">[IMPACT]</p>
      <dl>
        {impact.map((s) => (
          <div key={s.l} className={s.placeholder ? 'tbc' : undefined}>
            <dt>
              {s.v}
              {s.placeholder && <span className="ly-tbc">TBC</span>}
            </dt>
            <dd>{s.l}</dd>
          </div>
        ))}
      </dl>
      <p className="ly-label">[OUR ROLE]</p>
      <ul>
        {role.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    </div>
  )
}

/** Every tile of the case study, chapter by chapter (shared by both layouts). */
export function Gallery() {
  return (
    <>
    <Chapter id="introduction">
      <HeroLaptop />
      <RoleCards />
      <Pair>
        <PlatformStack />
        <AgentLoop />
      </Pair>
      <Pair>
        <PhoneAbout />
        <AgentsTitle />
      </Pair>
      <MeshTablet />
    </Chapter>

    <Chapter id="strategy">
      <Pair>
        <WhyStack />
        <StatsBento />
      </Pair>
      <Pair>
        <TerrainShot />
        <LyricUI />
      </Pair>
      <CitiesGlobe />
      <TypeShot />
      <Pair>
        <PaletteIndex />
        <TypeSpecimen />
      </Pair>
      <Testimonial />
      <ConnectBoard />
      <Multiverse />
      <Pair>
        <StoryColumns />
        <SpeakerStack />
      </Pair>
    </Chapter>

    <Chapter id="impact">
      <BeforeAfter />
      <Impact />
    </Chapter>
    </>
  )
}

export function AppLyric() {
  useEffect(() => {
    document.documentElement.classList.add('v3', 'v2', 'lyric')
  }, [])
  const cur = useChapter()
  useNavVisible()
  const header = chapters.find((c) => c.id === cur)!

  return (
    <>
      <Nav autoHide={false} />
      <LyricHero />
      <main id="top" className="v2-main">
        <SideBar cur={cur} />
        <div className="v2-grid">
          <p className="ly-head">
            [{header.label.toUpperCase()}] — [{header.kicker}]
          </p>

          <Gallery />
        </div>
      </main>
      <More />
      <Footer />
    </>
  )
}
