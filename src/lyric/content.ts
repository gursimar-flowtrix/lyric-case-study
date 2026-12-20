/** All copy for the Lyric case study. */

export type ChapterId = 'introduction' | 'strategy' | 'impact'

export const chapters: { id: ChapterId; label: string; kicker: string; text: string }[] = [
  {
    id: 'introduction',
    label: 'Introduction',
    kicker: 'The AI-first supply chain platform',
    text: "Lyric is the AI-first platform supply chain teams use to model, plan and decide on one system, trusted by Coca-Cola Consolidated, BODYARMOR, Estée Lauder and Krispy Kreme. Its old website couldn't carry the depth of the product or keep up with how fast the team ships.",
  },
  {
    id: 'strategy',
    label: 'Strategy',
    kicker: 'One brand for two audiences',
    text: 'The site had to speak to supply chain executives and data scientists at once. We gave Lyric a brand of its own: a violet and plum palette on near-black, one typeface from Light to Black, 3D renders of the platform\u2019s layers, and a CMS for blogs, webinars, podcasts, events and customer stories.',
  },
  {
    id: 'impact',
    label: 'Impact',
    kicker: 'Live on Webflow',
    text: 'Live on Webflow in 4 weeks: 10+ pages, a new brand identity and a CMS that lets Lyric\u2019s team update content 10x faster, with the 3D and motion that bring the platform to life.',
  },
]

export const challenges = [
  {
    title: 'Messaging Architecture',
    text: "Lyric's platform spans four technical layers. Structuring content that spoke to supply chain executives and data scientists simultaneously, without diluting the product's depth.",
  },
  {
    title: 'Brand Identity',
    text: 'Creating a visual language from the ground up that positioned Lyric as an enterprise-grade platform, authoritative, modern, and immediately credible.',
  },
  {
    title: 'Scalable Content Infrastructure',
    text: 'Designing a CMS structure that could support blogs, whitepapers, webinars, podcasts, demos, and customer stories, all live and editable from day one.',
  },
  {
    title: 'Performance Under Richness',
    text: 'Delivering an animation-heavy, visually dense site without compromising on load speed or mobile responsiveness.',
  },
]

/** Placeholder metrics (the Figma frame still has another client's numbers). Swap in approved figures and drop `placeholder`. */
export const impact = [
  { v: '2X', l: 'Faster response cycle', placeholder: true },
  { v: '32%', l: 'Active users', placeholder: true },
  { v: '00+', l: 'Pages designed and built', placeholder: true },
  { v: '00', l: 'CMS collections live from day one', placeholder: true },
]

export const role = [
  'Website design, all pages',
  'Brand identity: palette, type and a visual language for the platform',
  'CMS architecture for blogs, whitepapers, webinars, podcasts, demos and customer stories',
  'Webflow development and build',
  '3D renders and motion',
]
