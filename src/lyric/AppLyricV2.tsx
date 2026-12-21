import { useEffect, useState } from 'react'
import { Footer, More, Nav } from '../tpl/Chrome'
import { Children, type ReactNode } from 'react'
import { TerrainShot, TypeShot } from './AppLyric'
import HeroLaptop from './HeroLaptop'
import RoleCards from './RoleCards'
import { PlatformStack } from './PlatformStack'
import AgentLoop from './AgentLoop'
import PhoneAbout from './PhoneAbout'
import AgentsTitle from './AgentsTitle'
import MeshTablet from './MeshTablet'
import WhyStack from './WhyStack'
import StatsBento from './StatsBento'
import LyricUI from './LyricUI'
import CitiesGlobe from './CitiesGlobe'
import PaletteIndex from './PaletteIndex'
import TypeSpecimen from './TypeSpecimen'
import ConnectBoard from './ConnectBoard'
import StoryColumns from './StoryColumns'
import SpeakerStack from './SpeakerStack'
import Multiverse from './Multiverse'
import { BeforeAfter } from './BeforeAfter'

/**
 * Lyric case study, V2 layout: a project column on the left that holds the
 * brief, then folds into a thin rail once you start reading, so the gallery
 * takes the full width. The fold is a timed transition fired at a scroll
 * threshold (not scrubbed by the scroll).
 */

const base = import.meta.env.BASE_URL

/** One gallery row: tiles keep their proportions and share one height
    (each tile's flex-grow is its aspect ratio), like the reference grid. */
const Row = ({ children }: { children: ReactNode }) => (
  <div className="lv2-row">
    {Children.map(children, (c) => (
      <div className="lv2-cell">{c}</div>
    ))}
  </div>
)

function GalleryV2() {
  /* same order as the sidebar layout: single, single, two, two, single, two, two,
     single, single, two, single, single, two, single */
  return (
    <>
      <Row><HeroLaptop /></Row>
      <Row><RoleCards /></Row>
      <Row><PlatformStack /><AgentLoop /></Row>
      <Row><PhoneAbout /><AgentsTitle /></Row>
      <Row><MeshTablet /></Row>
      <Row><WhyStack /><StatsBento /></Row>
      <Row><TerrainShot /><LyricUI /></Row>
      <Row><CitiesGlobe /></Row>
      <Row><TypeShot /></Row>
      <Row><PaletteIndex /><TypeSpecimen /></Row>
      <Row><ConnectBoard /></Row>
      <Row><Multiverse /></Row>
      <Row><StoryColumns /><SpeakerStack /></Row>
      <Row><BeforeAfter /></Row>
    </>
  )
}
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

/* Remix Icon: arrow-right-up-line and external-link-line */
const ArrowUR = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M16.0037 9.41421L7.39712 18.0208L5.98291 16.6066L14.5895 8H7.00373V6H18.0037V17H16.0037V9.41421Z" />
  </svg>
)
const External = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M10 6V8H5V19H16V14H18V20C18 20.5523 17.5523 21 17 21H4C3.44772 21 3 20.5523 3 20V7C3 6.44772 3.44772 6 4 6H10ZM21 3V11H19L18.9999 6.413L11.2071 14.2071L9.79289 12.7929L17.5849 5H13V3H21Z" />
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
          <GalleryV2 />
        </div>
      </main>
      <More />
      <Footer />
    </>
  )
}
