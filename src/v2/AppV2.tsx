import { useEffect, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { applyThemeVars } from '../tpl/theme'
import { PageShader, useGlassPointer } from '../tpl/PageShader'
import { Footer, Nav } from '../tpl/Chrome'
import { CountUp, X } from '../tpl/motion'
import { FlipperXTile } from '../tpl/FlipperX'
import { HandsTile, ZoomGridTile, SalesTile, TestimonialRow } from '../tpl/Late'
import { BillboardTile, MissionSlideTile } from '../tpl/Billboard'
import { MonthlyBonusTile, NotifyTile, PlanListTile, VisibilityTile } from '../tpl/Comp'
import {
  BonusTile,
  ComplexityTile,
  FlipperAnswerTile,
  WorkflowTile,
  FlipperChatTile,
  MissionPhoneTile,
  ImageTile,
  LiveTile,
  QuoteColumnTile,
} from '../tpl/Tiles'
import { client, moreStudies, outcomeStats, stories as allStories, type StoryId } from '../content'

/** Chapters that have tiles in the V2 grid (design system has none here). */
const stories = allStories.filter((s) => s.id !== 'design-system')
import { SfHover } from './SfHover'
import { FooterReveal } from './FooterReveal'

/**
 * V2: the showcase layout (sticky meta sidebar + edge-to-edge media grid),
 * in Flowtrix / Dolfin's own design language. The story no longer sits
 * between the tiles: the sidebar narrates whichever chapter is on screen.
 */

const meta = [
  { k: 'Client', v: 'Dolfin', logo: true },
  { k: 'Year', v: '2025' },
  { k: 'Type', v: 'Web design · Webflow build' },
  { k: 'Industry', v: 'B2B SaaS · Sales comp' },
] as const

/** A chapter of tiles. `id` ties it to the sidebar story; tiles go in a 2-column grid. */
function Chapter({ id, children }: { id: StoryId; children: ReactNode }) {
  return (
    <div className="v2-chapter" data-chapter={id} id={`ch-${id}`}>
      {children}
    </div>
  )
}
/** Half-width pair. */
function Pair({ children }: { children: ReactNode }) {
  return <div className="row2 v2-pair">{children}</div>
}
/** Full-width tile. */
function Full({ children }: { children: ReactNode }) {
  return <div className="v2-full">{children}</div>
}

/** Text cell in the grid, like the showcase's stat tile. */
function StatCell({ v, l, c }: { v: string; l: string; c: string }) {
  return (
    <motion.div
      className="v2-stat"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.9, ease: X }}
    >
      <span className="v2-mono">{l}</span>
      <CountUp className="v2-stat-v" value={v} />
      <p>{c}</p>
    </motion.div>
  )
}

/** Which chapter is under the reading line (40% down the screen). */
function useChapter() {
  const [cur, setCur] = useState<StoryId>('overview')
  useEffect(() => {
    const on = () => {
      const line = window.innerHeight * 0.4
      let best: StoryId = 'overview'
      document.querySelectorAll<HTMLElement>('[data-chapter]').forEach((el) => {
        if (el.getBoundingClientRect().top <= line) best = el.dataset.chapter as StoryId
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

/** How much of the (non-sticky) nav is still on screen, as --nav-vis on <html>. */
function useNavVisible() {
  useEffect(() => {
    const root = document.documentElement
    const on = () => {
      // layout position, not getBoundingClientRect: the nav animates in with a transform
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

/**
 * Scroll to a chapter. The browser's own smooth scroll stops short on this
 * page (tiles above settle and shift the target mid-way), so this runs its own
 * tween and re-reads the chapter's position every frame, landing exactly on it.
 * A wheel, touch or key press hands control back to the reader.
 */
let jumpRun = 0
const jump = (id: StoryId) => {
  const el = document.getElementById(`ch-${id}`)
  if (!el) return
  const run = ++jumpRun
  const target = () => el.getBoundingClientRect().top + window.scrollY - 80
  const from = window.scrollY
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo(0, target())
    return
  }
  const dur = Math.min(1400, 500 + Math.abs(target() - from) * 0.12)
  const t0 = performance.now()
  const stop = () => {
    jumpRun++
    off()
  }
  const off = () => {
    window.removeEventListener('wheel', stop)
    window.removeEventListener('touchstart', stop)
    window.removeEventListener('keydown', stop)
  }
  window.addEventListener('wheel', stop, { passive: true })
  window.addEventListener('touchstart', stop, { passive: true })
  window.addEventListener('keydown', stop)
  const ease = (t: number) => 1 - Math.pow(1 - t, 4)
  const step = (now: number) => {
    if (run !== jumpRun) return
    const t = Math.min(1, (now - t0) / dur)
    window.scrollTo(0, from + (target() - from) * ease(t))
    if (t < 1) requestAnimationFrame(step)
    else off()
  }
  requestAnimationFrame(step)
}

/** True once the last mockup's bottom edge is on screen. */
function useAtEnd() {
  const [end, setEnd] = useState(false)
  useEffect(() => {
    const on = () => {
      const chs = document.querySelectorAll('.v2-chapter')
      const last = chs[chs.length - 1]
      if (last) setEnd(last.getBoundingClientRect().bottom < window.innerHeight + 40)
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
    }
  }, [])
  return end
}

const Arrow = ({ d = 'M5 12h14M13 6l6 6-6 6' }: { d?: string }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
)

function SideBar({ cur }: { cur: StoryId }) {
  const atEnd = useAtEnd()
  return (
    <aside className="v2-side">
      <div className="v2-side-top">
        <div className="v2-side-bar">
          <a className="v2-back" href="https://www.flowtrix.co/case-studies">
            <Arrow d="M19 12H5M11 6l-6 6 6 6" /> All case studies
          </a>
        </div>

        <h1 className="v2-title">Dolfin</h1>

        <dl className="v2-meta">
          {meta.map((m) => (
            <div key={m.k}>
              <dt>{m.k}</dt>
              <dd>
                {'logo' in m ? <img src={client.logo} width={58} height={15} alt={m.v} className="v2-meta-logo" /> : m.v}
              </dd>
            </div>
          ))}
          <div>
            <dt>Link</dt>
            <dd>
              <a href={client.site} target="_blank" rel="noreferrer">
                heydolfin.com <Arrow d="M7 17 17 7M9 7h8v8" />
              </a>
            </dd>
          </div>
        </dl>

        <nav className="v2-acc" aria-label="Chapters">
          {stories.map((c) => {
            const on = c.id === cur
            const text = Array.isArray(c.text) ? c.text : [c.text]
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
                        {text.map((t, i) => (
                          <p key={i}>{t}</p>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </nav>
      </div>

      <AnimatePresence>
        {atEnd && (
          <motion.a
            key="next"
            className="v2-side-next"
            href="https://www.flowtrix.co/case-studies"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.45, ease: X }}
          >
            <span>
              <small>Next case study</small>
              {moreStudies[0].title}
            </span>
            <Arrow />
          </motion.a>
        )}
      </AnimatePresence>
    </aside>
  )
}

export function AppV2() {
  useEffect(() => {
    document.documentElement.classList.add('v3', 'v2')
    applyThemeVars()
  }, [])
  useGlassPointer()
  const cur = useChapter()
  useNavVisible()

  return (
    <>
      <Nav autoHide={false} />
      <PageShader />
      <main id="top" className="v2-main">
        <SideBar cur={cur} />
        <div className="v2-grid">
          <Chapter id="overview">
            <Full>
              <SfHover label="Dolfin homepage hero, live on a laptop">
                <LiveTile />
              </SfHover>
            </Full>
            <Full>
              <BonusTile />
            </Full>
            <Pair>
              <ImageTile shape="tall" src="./img/phone-hand.webp" label="Dolfin on a phone" />
              <QuoteColumnTile />
            </Pair>
          </Chapter>

          <Chapter id="challenges">
            <Full>
              <ComplexityTile />
            </Full>
            <Full>
              <FlipperXTile />
            </Full>
            <Pair>
              <FlipperChatTile />
              <MissionPhoneTile />
            </Pair>
            <Full>
              <BillboardTile />
            </Full>
          </Chapter>

          <Chapter id="strategy">
            <Pair>
              <PlanListTile />
              <MonthlyBonusTile />
            </Pair>
            <Pair>
              <VisibilityTile />
              <NotifyTile />
            </Pair>
            <Full>
              <MissionSlideTile />
            </Full>
          </Chapter>

          <Chapter id="product-ui">
            <Pair>
              <WorkflowTile />
              <FlipperAnswerTile />
            </Pair>
          </Chapter>

          <Chapter id="approach">
            <Pair>
              <ZoomGridTile />
              <SalesTile />
            </Pair>
          </Chapter>


          <Chapter id="outcome">
            <div className="row2 v2-pair v2-text-pair">
              {outcomeStats.map((s) => (
                <StatCell key={s.l} v={s.v} l={s.l} c={s.c} />
              ))}
            </div>
            <Full>
              <TestimonialRow />
            </Full>
            <Full>
              <HandsTile />
            </Full>
          </Chapter>
        </div>
      </main>
      <FooterReveal>
        <Footer />
      </FooterReveal>
    </>
  )
}

