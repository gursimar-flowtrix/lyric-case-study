import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useInView, AnimatePresence } from 'framer-motion'

/* "Agents at Every Layer": five layer illustrations in a framed console
   panel (reference: Tensorlake cards reel). Corner brackets open out over
   the grid, the next panel scales in, and the brackets snap back onto it. */

const MONO = "'Chivo Mono', monospace"
const HOLD = 2600
const E = [0.65, 0, 0.35, 1] as const
const LINE = '#6b6371'
const TXT = '#cfc6d6'
const PLUM = '#8F759D'
const LIL = '#d9b4ec'
const PANEL = { x: 70, y: 118, w: 334, h: 364 }

const LAYERS = ['FOR DECISIONS', 'FOR CREATORS', 'FOR EVERYONE', 'CORE INTELLIGENCE', 'OPEN PLATFORM']

export default function AgentLoop() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { amount: 0.35 })
  const [f, setF] = useState(0)
  const [open, setOpen] = useState(true)
  useEffect(() => {
    if (!inView) return
    const t0 = window.setTimeout(() => setOpen(false), 250)
    let t2: number
    const t = setInterval(() => {
      setOpen(true)
      t2 = window.setTimeout(() => { setF((v) => v + 1); setOpen(false) }, 520)
    }, HOLD)
    return () => { clearInterval(t); clearTimeout(t2); clearTimeout(t0) }
  }, [inView])
  const k = f % LAYERS.length
  const b = open ? { x: 10, y: 10, w: 454, h: 580 } : { x: PANEL.x + 10, y: PANEL.y + 30, w: PANEL.w - 20, h: PANEL.h - 52 }
  const L = open ? 22 : 14
  const corners = [
    [b.x, b.y, 1, 1], [b.x + b.w, b.y, -1, 1], [b.x, b.y + b.h, 1, -1], [b.x + b.w, b.y + b.h, -1, -1],
  ]
  return (
    <motion.figure ref={ref} className="ly-shot tall ly-al"
      initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
      <svg viewBox="0 0 474 600" role="img" aria-label={`Agents at Every Layer: ${LAYERS[k]}`}>
        <defs>
          <pattern id="al-grid" width="30" height="30" patternUnits="userSpaceOnUse">
            <path d="M30 0H0V30" fill="none" stroke="#231d27" strokeWidth="1" />
          </pattern>
        </defs>
        <rect x="0" y="0" width="474" height="600" fill="url(#al-grid)" />
        <AnimatePresence initial={false}>
          <motion.g key={f}
            initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.32, ease: E }} style={{ transformOrigin: '237px 300px' }}>
            <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={PANEL.h} fill="#18131b" stroke="#3a3340" />
            <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={22} fill="#201a24" />
            <rect x={PANEL.x + 8} y={PANEL.y + 7} width={8} height={8} fill={LIL} />
            <text x={PANEL.x + PANEL.w - 8} y={PANEL.y + 15} textAnchor="end" fill={TXT} style={{ font: `400 8.5px ${MONO}` }}>LYRIC AGENTS</text>
            <g transform={`translate(${PANEL.x} ${PANEL.y + 22})`}>
              {ART[k](inView)}
            </g>
            <text x={PANEL.x + 8} y={PANEL.y + PANEL.h - 9} fill="#8d8494" style={{ font: `400 8.5px ${MONO}` }}>0{k + 1} / 05</text>
            <text x={PANEL.x + PANEL.w - 8} y={PANEL.y + PANEL.h - 9} textAnchor="end" fill={TXT} style={{ font: `400 8.5px ${MONO}` }}>{LAYERS[k]}</text>
          </motion.g>
        </AnimatePresence>
        {corners.map(([x, y, dx, dy], i) => (
          <motion.path key={i} fill="none" stroke={PLUM} strokeWidth="2"
            initial={false} animate={{ d: `M${x} ${y + L * dy} V${y} H${x + L * dx}` }}
            transition={{ duration: 0.5, ease: E }} />
        ))}
      </svg>
    </motion.figure>
  )
}

/* helpers: art area is 334 × 320 */
const ap = (i: number, run: boolean) => ({
  initial: { opacity: 0, y: 6 }, animate: run ? { opacity: 1, y: 0 } : {},
  transition: { duration: 0.3, delay: 0.15 + i * 0.12, ease: E },
})
const draw = (i: number, run: boolean) => ({
  initial: { pathLength: 0 }, animate: run ? { pathLength: 1 } : {},
  transition: { duration: 0.35, delay: 0.15 + i * 0.12, ease: E },
})
const T = ({ x, y, c = TXT, s = 7.5, a = 'start', children }: { x: number; y: number; c?: string; s?: number; a?: string; children: ReactNode }) =>
  <text x={x} y={y} fill={c} textAnchor={a as 'start'} style={{ font: `400 ${s}px ${MONO}` }}>{children}</text>
const Box = ({ x, y, w, h, hot }: { x: number; y: number; w: number; h: number; hot?: boolean }) =>
  <rect x={x} y={y} width={w} height={h} fill={hot ? '#2c2133' : '#1d1720'} stroke={hot ? PLUM : LINE} />
const Rows = ({ x, y, w, n, gap = 7 }: { x: number; y: number; w: number; n: number; gap?: number }) =>
  <>{Array.from({ length: n }, (_, i) => <rect key={i} x={x} y={y + i * gap} width={w * (i % 3 === 2 ? 0.6 : 1)} height={2.5} fill="#3a3340" />)}</>

const ART: ((run: boolean) => ReactNode)[] = [
  // 1 For Decisions: scenarios -> decision agent -> recommendation
  (run) => (
    <>
      {[0, 1, 2].map((i) => (
        <motion.g key={i} {...ap(i, run)}>
          <Box x={24} y={70 + i * 58} w={78} h={46} />
          <T x={30} y={83 + i * 58}>SCENARIO {String.fromCharCode(65 + i)}</T>
          <Rows x={30} y={92 + i * 58} w={60} n={3} />
          <motion.path d={`M102 ${93 + i * 58} H${122} V160 H140`} fill="none" stroke={LINE} {...draw(i + 1, run)} />
        </motion.g>
      ))}
      <motion.g {...ap(3, run)}>
        <Box x={140} y={144} w={70} h={32} hot />
        <rect x={146} y={150} width={6} height={6} fill={LIL} />
        <T x={175} y={157} a="middle">DECISION</T><T x={175} y={168} a="middle">AGENT</T>
      </motion.g>
      <motion.path d="M210 160 H232" fill="none" stroke={PLUM} {...draw(4, run)} />
      <motion.g {...ap(5, run)}>
        <Box x={232} y={110} w={84} h={100} />
        <rect x={232} y={110} width={84} height={14} fill={PLUM} />
        <T x={238} y={120} c="#140f17">RECOMMEND</T>
        {['SHIFT LANE', 'BUFFER +8%', 'SAVE $1.2M'].map((s, i) => (
          <g key={s}><T x={238} y={140 + i * 18}>{s}</T><rect x={238} y={144 + i * 18} width={70} height={1} fill="#3a3340" /></g>
        ))}
      </motion.g>
    </>
  ),
  // 2 For Creators: three widgets -> app
  (run) => (
    <>
      {[0, 1, 2].map((i) => (
        <motion.g key={i} {...ap(i, run)}>
          <Box x={30 + i * 94} y={50} w={86} h={62} />
          {i === 0 && [10, 22, 16, 30, 26, 38].map((h, j) => <motion.rect key={j} x={40 + j * 11} y={104 - h} width={7} height={h} fill="#4a3f52"
            initial={{ scaleY: 0 }} animate={run ? { scaleY: 1 } : {}} transition={{ delay: 0.3 + j * 0.05, duration: 0.3 }} style={{ transformOrigin: `0 104px`, transformBox: 'view-box' }} />)}
          {i === 1 && <motion.path d="M132 100 L144 88 L156 94 L168 72 L180 80 L196 62 L208 70" fill="none" stroke={LIL} {...draw(2, run)} />}
          {i === 2 && <Rows x={226} y={62} w={70} n={6} gap={8} />}
          <Box x={30 + i * 94} y={116} w={86} h={16} />
          <T x={73 + i * 94} y={127} a="middle">{['METRICS', 'TRENDS', 'TABLES'][i]}</T>
          <motion.path d={`M${73 + i * 94} 132 V150 H167 V160`} fill="none" stroke={LINE} {...draw(i + 3, run)} />
        </motion.g>
      ))}
      <motion.g {...ap(6, run)}>
        <Box x={60} y={160} w={214} h={110} hot />
        <rect x={60} y={160} width={214} height={14} fill={PLUM} />
        <T x={66} y={170} c="#140f17">STUDIO · NEW APP</T>
        {['Build a lane-risk dashboard', 'Wire it to weekly forecasts', 'Share with the ops team'].map((s, i) => (
          <g key={s}><rect x={68} y={186 + i * 26} width={5} height={5} fill={LIL} /><T x={80} y={192 + i * 26}>{s}</T></g>
        ))}
      </motion.g>
    </>
  ),
  // 3 For Everyone: chat question -> answer
  (run) => (
    <>
      <motion.g {...ap(0, run)}>
        <Box x={120} y={40} w={190} h={34} />
        <T x={130} y={55}>Why did fill rate drop</T><T x={130} y={66}>in the Midwest?</T>
      </motion.g>
      <motion.g {...ap(1, run)}>
        {[0, 1, 2].map((i) => <motion.circle key={i} cx={36 + i * 10} cy={96} r={2.5} fill={LIL}
          animate={run ? { opacity: [0.2, 1, 0.2] } : {}} transition={{ duration: 0.6, repeat: 2, delay: i * 0.15 }} />)}
      </motion.g>
      <motion.g {...ap(4, run)}>
        <Box x={24} y={110} w={230} h={150} hot />
        <rect x={32} y={118} width={6} height={6} fill={LIL} />
        <T x={44} y={124} c={LIL}>LYRIC</T>
        <T x={32} y={142}>2 DCs ran below safety stock</T>
        <T x={32} y={154}>after a 3-day carrier delay.</T>
        {[44, 70, 30, 82, 58].map((w, i) => (
          <g key={i}><T x={32} y={178 + i * 14} c="#8d8494">DC-0{i + 1}</T>
            <motion.rect x={70} y={172 + i * 14} height={6} fill={i === 1 || i === 3 ? PLUM : '#4a3f52'}
              initial={{ width: 0 }} animate={run ? { width: w * 2 } : {}} transition={{ delay: 0.9 + i * 0.06, duration: 0.35 }} /></g>
        ))}
      </motion.g>
    </>
  ),
  // 4 Core Intelligence: hub and ring
  (run) => {
    const c = { x: 167, y: 150 }
    const n = ['MODELS', 'DATA', 'SEMANTICS', 'OPTIMISER', 'SIMULATOR', 'MEMORY']
    return (
      <>
        <motion.circle cx={c.x} cy={c.y} r={96} fill="none" stroke="#3a3340" strokeDasharray="3 5"
          animate={run ? { rotate: 360 } : {}} transition={{ duration: 18, repeat: Infinity, ease: 'linear' }} style={{ transformOrigin: `${c.x}px ${c.y}px` }} />
        {n.map((s, i) => {
          const a = (i / n.length) * Math.PI * 2 - Math.PI / 2
          const x = c.x + Math.cos(a) * 96, y = c.y + Math.sin(a) * 96
          return (
            <g key={s}>
              <motion.path d={`M${c.x} ${c.y} L${x} ${y}`} stroke={LINE} fill="none" {...draw(i, run)} />
              <motion.g {...ap(i + 1, run)}>
                <rect x={x - 34} y={y - 9} width={68} height={18} fill="#1d1720" stroke={LINE} />
                <T x={x} y={y + 3} a="middle">{s}</T>
              </motion.g>
            </g>
          )
        })}
        <motion.g {...ap(0, run)}>
          <rect x={c.x - 40} y={c.y - 22} width={80} height={44} fill="#2c2133" stroke={PLUM} />
          <motion.rect x={c.x - 40} y={c.y - 22} width={80} height={44} fill="none" stroke={LIL}
            animate={run ? { opacity: [0, 0.9, 0] } : {}} transition={{ duration: 1.2, repeat: Infinity }} />
          <T x={c.x} y={c.y - 2} a="middle" c={LIL}>LYRIC</T><T x={c.x} y={c.y + 10} a="middle">CORE</T>
        </motion.g>
      </>
    )
  },
  // 5 Open Platform: layered stack with connectors
  (run) => (
    <>
      {['APPS & AGENTS', 'SEMANTIC LAYER', 'MODELS & SOLVERS', 'DATA FABRIC'].map((s, i) => (
        <motion.g key={s} {...ap(3 - i, run)}>
          <Box x={92} y={46 + i * 56} w={150} h={40} hot={i === 0} />
          <T x={167} y={70 + i * 56} a="middle" c={i === 0 ? LIL : TXT}>{s}</T>
        </motion.g>
      ))}
      {['SAP', 'SNOWFLAKE', 'ORACLE'].map((s, i) => (
        <motion.g key={s} {...ap(4 + i, run)}>
          <Box x={14} y={130 + i * 40} w={60} h={20} /><T x={44} y={143 + i * 40} a="middle">{s}</T>
          <motion.path d={`M74 ${140 + i * 40} H92`} stroke={PLUM} fill="none" {...draw(5 + i, run)} />
        </motion.g>
      ))}
      {['API', 'SDK', 'MCP'].map((s, i) => (
        <motion.g key={s} {...ap(6 + i, run)}>
          <motion.path d={`M242 ${66 + i * 40} H260`} stroke={PLUM} fill="none" {...draw(6 + i, run)} />
          <Box x={260} y={56 + i * 40} w={60} h={20} /><T x={290} y={69 + i * 40} a="middle">{s}</T>
        </motion.g>
      ))}
    </>
  ),
]
