/**
 * All copy for the Dolfin case study, laid out to match the Flowtrix
 * case-study template (Salesken, story layout b) section for section.
 *
 * SAMPLE FIGURES: the demo-request and traffic numbers below are made up
 * for this draft. Replace them with Dolfin's approved launch metrics.
 */

export const client = {
  name: 'Dolfin',
  site: 'https://www.heydolfin.com',
  logo: './img/dolfin-logo.svg',
  about:
    'Dolfin is a sales compensation platform with an AI agent, Flipper. It makes commissions easy to manage for RevOps and Finance, and motivating for the sales reps who earn them.',
}

export const hero = {
  crumb: 'Dolfin',
  title: 'We built a website that makes sales commissions feel motivating',
  trailFrom: 6, // "makes sales commissions feel motivating" gets the trailing sweep
  sub: 'Flowtrix designed and developed Dolfin’s website in Webflow, with 3D visuals and product interfaces that show how one platform serves sales reps, sales leaders, RevOps, Finance and HR.',
  stats: [
    { v: '3.2x', l: 'Demo requests', icon: 'trend' } /* sample */,
    { v: '68%', l: 'Traffic increase', icon: 'click' } /* sample */,
    { v: '5', l: 'Audiences, one story', icon: 'users' },
  ] as const,
  chips: [
    { icon: 'icon-bag.svg', label: 'B2B SaaS' },
    { icon: 'icon-dollar.svg', label: 'Sales compensation' },
    { icon: 'icon-people.svg', label: 'Reps, RevOps, Finance, HR' },
  ],
}

export const testimonial = {
  before: '“Even without the price difference, ',
  highlight: 'I’d still have picked Flowtrix',
  after: '.”', // Jessica's real quote, from the Dolfin Figma frame. Don't extend it.
  name: 'Jessica Carneiro',
  role: 'Head of Marketing at Dolfin',
  portrait: './img/jessica.webp',
}

export type StoryId = 'overview' | 'challenges' | 'strategy' | 'product-ui' | 'approach' | 'design-system' | 'outcome'
export type Story = { id: StoryId; label: string; title: string; text: string | string[] }

export const stories: Story[] = [
  {
    id: 'overview',
    label: 'Overview',
    title: 'Turning a complex back-office tool into something people want to use',
    text: 'Commission plans are full of tiers, accelerators, SPIFs and currencies. Dolfin hides all of that behind a platform reps actually open, with an AI agent, Flipper, that answers pay questions in plain language. The website had to sell both sides: control for the people who run compensation, and motivation for the people who earn it.',
  },
  {
    id: 'challenges',
    label: 'Challenges',
    title: 'One product, five audiences, and a topic nobody finds exciting',
    text: 'Sales compensation is usually sold with feature lists and compliance language. Dolfin’s pitch is about motivation, so the site had to explain a complex product without losing that warmth.',
  },
  {
    id: 'strategy',
    label: 'Strategy',
    title: 'Lead with people, then prove it with the product',
    text: 'Every page starts with the person on the other side of the payout, then shows the exact interface that helps them.',
  },
  {
    id: 'product-ui',
    label: 'Product UI',
    title: 'Product UI that explains itself',
    text: [
      'We redrew Dolfin’s product as clean, high-fidelity interface moments: a rep checking a bonus, RevOps building a rule, Finance validating a change, Flipper explaining a payout.',
      'Each mockup focuses on one idea and uses realistic plans, currencies and names, so visitors see how Dolfin works before the first call.',
    ],
  },
  {
    id: 'approach',
    label: 'Approach',
    title: 'A 3D world that makes pay feel tangible',
    text: [
      'Commissions are abstract, so we gave them a place to live. Glass-like ribbons, lime coins and billboards sit inside real offices and pockets, turning a number on a payslip into something you can almost hold.',
      'The same scenes carry through every page, so a visitor moving from the homepage to a role page always knows where they are.',
    ],
  },
  {
    id: 'design-system',
    label: 'Design system',
    title: 'A brand system built on grain, light and lime',
    text: 'Every page is assembled from the same sections, colours and textures, so Dolfin’s team can add roles, integrations and stories without breaking the look.',
  },
  {
    id: 'outcome',
    label: 'Outcome',
    title: 'A site that sells motivation, not spreadsheets',
    text: 'Dolfin now has a website that explains a complex product in seconds and gives every buyer a clear path to a demo. Three changes in the redesign support that.',
  },
]

export const services = [
  { t: 'Web design', icon: 'layout' },
  { t: 'Webflow development', icon: 'code' },
  { t: '3D & visual direction', icon: 'sparkle' },
] as const

export const challengePoints = [
  { k: 'Clarity', v: 'Tiers, accelerators, multipliers and multi-currency payouts had to make sense to visitors who have never built a comp plan.' },
  { k: 'Five audiences', v: 'Sales reps, sales leaders, RevOps, Finance and HR each buy for different reasons, and each needed to find their own story fast.' },
  { k: 'Trust and warmth', v: 'Finance needs audit-ready control; reps need to feel the carrot. The site had to look credible without feeling cold.' },
]

export const strategySteps = [
  {
    t: 'Positioning in one line',
    p: 'We built the homepage around one promise per audience: loved by sales reps, trusted by Finance, easy for RevOps.',
    b: ['Coloured full stops tie each audience to a brand colour', 'One clear call to action: a free commission audit'],
  },
  {
    t: 'Role-based journeys',
    p: '“Flipper for Everyone” lets visitors switch between Sales Reps, Sales Leaders, RevOps, Finance and HR and see the questions Flipper answers for each.',
    b: ['Real prompts and answers instead of abstract claims', 'The same pattern repeats on every role page'],
  },
  {
    t: 'Complexity, handled visibly',
    p: 'Instead of hiding the hard parts we named them: on-target earnings, SPIFs, accelerators, prorations. Dolfin owns the complexity so the customer doesn’t have to.',
    b: ['A wall of real comp-plan terms, all handled', 'Multi-currency payouts shown, not just claimed'],
  },
  {
    t: 'Webflow build and launch',
    p: 'A component-based Webflow build, so Dolfin’s marketing team ships new pages, roles and customer stories without a developer.',
    b: ['Reusable sections for roles, features and proof', 'Responsive layouts checked from phone to wide desktop'],
  },
]

export const systemPoints = [
  { k: 'Type', v: 'Bricolage Grotesque for confident, friendly headlines; Plus Jakarta Sans for dense product copy' },
  { k: 'Colour', v: 'Navy for trust, lime for motivation, pink for Flipper: each colour has one job across the site' },
  { k: 'Texture', v: 'A shared grain gradient that turns flat UI into a recognisable Dolfin scene' },
]

export const outcomeStats = [
  { v: '3.2x', l: 'Demo requests', c: 'More demos booked from the same traffic', icon: 'trend' } /* sample */,
  { v: '68%', l: 'Traffic increase', c: 'More visitors reaching the site', icon: 'globe' } /* sample */,
] as const

export const outcomePoints = [
  { k: 'Clearer positioning', v: 'Every audience recognises itself on the first screen, instead of decoding a feature list.' },
  { k: 'Product as proof', v: 'Interface moments sit next to every claim, so visitors see how Dolfin works before the first call.' },
  { k: 'Built to grow', v: 'The Webflow component system lets Dolfin add roles, integrations and stories on its own.' },
]

export const swatches = [
  { name: 'Deep Navy', hex: '#002233', ink: '#fff' },
  { name: 'Motivation Lime', hex: '#DAFF87', ink: '#002233' },
  { name: 'Lagoon Teal', hex: '#007E8A', ink: '#fff' },
  { name: 'Flipper Pink', hex: '#F9A8D4', ink: '#002233' },
]

export const customerQuotes = [
  {
    quote: 'We scaled revenue operations without adding headcount, built trust by giving reps real-time visibility into commissions, and finally made the carrot visible.',
    name: 'Frédéric Cadet',
    role: 'CRO at Amenitiz',
  },
  {
    quote: 'We have seen a significant increase in agent satisfaction, with an adoption rate of 80% MAU. Our team now has real-time access to goal achievement.',
    name: 'Juan-Galo Macià',
    role: 'CEO, Engel & Völkers Iberia & Latam',
  },
  {
    quote: 'In a year where we rolled out seven different tools, Dolfin was by far the best implementation experience.',
    name: 'Dolfin customer',
    role: 'Customer story on heydolfin.com',
  },
  {
    quote: 'What used to take days of manual work is now automated, transparent, and scalable.',
    name: 'Dolfin customer',
    role: 'Customer story on heydolfin.com',
  },
]

export const moreStudies = [
  { img: './ft/more-1.png', title: 'Amazon Signage', desc: 'We crafted Wayground’s website to perfectly align with their vision and to create experience that reflects their brand.', stat: '35%', statLabel: 'impressions' },
  { img: './ft/more-2.png', title: 'Amazon Signage', desc: 'We crafted Wayground’s website to perfectly align with their vision and to create experience that reflects their brand.', stat: '35%', statLabel: 'impressions' },
]
