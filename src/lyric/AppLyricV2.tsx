import { useEffect, useState } from 'react'
import { Footer, More, Nav } from '../tpl/Chrome'
import { Gallery } from './AppLyric'

/**
 * Lyric case study, V2 layout: a project column on the left that holds the
 * brief, then folds into a thin rail once you start reading, so the gallery
 * takes the full width. The fold is a timed transition fired at a scroll
 * threshold (not scrubbed by the scroll).
 */

const base = import.meta.env.BASE_URL
const TAGS = [
  { icon: 'icon-bag.svg', label: 'AI-first supply chain' },
  { icon: 'icon-people.svg', label: 'Executives & data scientists' },
  { icon: 'icon-dollar.svg', label: 'Brand identity & 3D' },
]
const STATS = [
  ['10+', 'Pages'],
  ['4 weeks', 'To launch'],
  ['10x', 'Faster content updates'],
]

function useRail() {
  const [rail, setRail] = useState(false)
  useEffect(() => {
    const root = document.documentElement
    const on = () => {
      setRail(window.scrollY > window.innerHeight * 0.3)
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
  return rail
}

const ArrowUR = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M7 17 17 7M9 7h8v8" />
  </svg>
)
const External = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </svg>
)

export function AppLyricV2() {
  useEffect(() => {
    document.documentElement.classList.add('v3', 'v2', 'lyric', 'lyv2')
  }, [])
  const rail = useRail()

  return (
    <>
      <Nav autoHide={false} />
      <main id="top" className={`lv2${rail ? ' is-rail' : ''}`}>
        <aside className="lv2-info" aria-label="About this project">
          <div className="lv2-open" aria-hidden={rail}>
            <div className="lv2-top">
              <h1 className="lv2-title">Lyric</h1>
              <p className="lv2-lede">The AI-first platform supply chain teams use to model, plan and decide on one system</p>
              <ul className="lv2-tags">
                {TAGS.map((t) => (
                  <li key={t.label} className="chip">
                    <img src={`${base}ft/${t.icon}`} width={16} height={16} alt="" />
                    {t.label}
                  </li>
                ))}
                <li className="chip built-chip">
                  <img src={`${base}ft/logo-webflow.svg`} width={20} height={18} alt="" style={{ objectFit: 'contain' }} />
                  Built on Webflow
                </li>
              </ul>
            </div>
            <div className="lv2-bottom">
              <dl className="lv2-stats">
                {STATS.map(([v, l]) => (
                  <div key={l}>
                    <dt>{v}</dt>
                    <dd>{l}</dd>
                  </div>
                ))}
              </dl>
              <p className="lv2-body">
                Lyric is trusted by Coca-Cola Consolidated, BODYARMOR, Estée Lauder and Krispy Kreme. Its old website couldn’t carry the depth of the
                product or keep up with how fast the team ships. Flowtrix gave Lyric a brand of its own and a Webflow site that speaks to supply chain
                executives and data scientists at once, with 3D renders of the platform and a CMS for every story, event and resource.
              </p>
              <a className="btn-ftx lv2-visit" href="https://www.lyric.tech" target="_blank" rel="noreferrer" tabIndex={rail ? -1 : 0}>
                <span>Visit Lyric website</span>
                <span className="btn-ftx-icon">
                  <ArrowUR className="is-default" />
                  <ArrowUR className="is-invert" />
                </span>
              </a>
            </div>
          </div>
          <div className="lv2-rail" aria-hidden={!rail}>
            <span className="lv2-rail-name">Lyric</span>
            <a className="lv2-rail-visit" href="https://www.lyric.tech" target="_blank" rel="noreferrer" tabIndex={rail ? 0 : -1}>
              <External />
              <span>View site</span>
            </a>
          </div>
        </aside>
        <div className="lv2-gallery v2-grid">
          <Gallery />
        </div>
      </main>
      <More />
      <Footer />
    </>
  )
}
