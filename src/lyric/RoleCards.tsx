import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'

const DIM = { s: '#767676', a: '#272727', b: '#0D0D0D', on: false }
const LIT = { s: '#D9CBE4', a: '#735385', b: '#3E2A4C', on: true }
const Pal = createContext(DIM)
const usePal = () => useContext(Pal)

/* Mockup 2: the billboard with the three role cards. The card art is
   redrawn from Figma 1478:12446 (same coordinates, 84×84 units) and laid
   over the static render, so the pieces can loop like DeepBook's cards. */

const W = 0.45
const DASH = '3.4 2.5'
const LOOP = 3.2

const img = (n: string) => `./img/lyric/${n}.webp`

function Plinth({ y = 31.3 }: { y?: number }) {
  const P = usePal()
  return (
    <g fill="none" stroke={P.s} strokeWidth={W} strokeLinejoin="bevel">
      <path transform={`translate(-0.11 ${y})`} d="M0.11 24.5L42.21 48.8L84.31 24.5L42.21 0.19Z" />
      <path transform={`translate(-0.18 ${y + 24.41})`} d="M84.34 0V3.73L42.28 28.08L0.22 3.73V0" />
      <path d={`M42.1 ${y + 48.74}v3.79`} />
    </g>
  )
}

function Guides({ top }: { top: number }) {
  const P = usePal()
  return (
    <g fill="none" stroke={P.s} strokeWidth={W} strokeDasharray={DASH}>
      <path d={`M42.1 0V${top}`} />
      <path d="M0.05 23.89v31.96M84.15 23.89v31.96" />
    </g>
  )
}


const loop = { duration: LOOP, repeat: Infinity, ease: [0.22, 1, 0.36, 1] as const }

function Cube({ x, y, i }: { x: number; y: number; i: number }) {
  const P = usePal()
  return (
    <motion.g
      initial={false}
      animate={P.on ? { y: [0, -6, 0, 0], opacity: 1 } : { y: 0, opacity: 1 }}
      transition={P.on ? { ...loop, times: [0, 0.25, 0.5, 1], delay: i * 0.12 } : { duration: 0.4 }}
    >
      <g transform={`translate(${x} ${y})`} stroke={P.s} strokeWidth={W} strokeLinejoin="bevel">
        <path d="M16.57 14.06L8.39 18.81L0.22 14.06V4.93H16.57Z" fill={P.a} />
        <path d="M8.39 18.81L0.22 14.06V4.93L8.39 9.69Z" fill={P.b} />
        <path d="M16.61 4.94L8.39 9.69L0.17 4.94L8.39 0.19Z" fill={P.a} />
        <path d="M8.39 18.82V9.68" fill="none" />
      </g>
    </motion.g>
  )
}

function Creator() {
  const P = usePal()
  return (
    <>
      <Guides top={41.45} />
      <Plinth />
      <path
        transform="translate(24.25 40.65)"
        d="M17.68 0.22L29.12 6.83L3.45 21.65L17.52 29.78L35.35 19.49M17.68 0.22L0.2 10.65"
        fill="none" stroke={P.s} strokeWidth={W} strokeDasharray={DASH}
      />
      <g fill={P.s}>
        <ellipse cx="28.48" cy="62.1" rx="1.9" ry="1.1" />
        <ellipse cx="60.77" cy="59.55" rx="1.9" ry="1.1" />
        <ellipse cx="52.39" cy="47.49" rx="1.9" ry="1.1" />
      </g>
      <Cube i={0} x={33.62} y={27.09} />
      <Cube i={1} x={8.21} y={41.61} />
      <Cube i={2} x={59.03} y={41.61} />
      <Cube i={3} x={33.62} y={56.32} />
    </>
  )
}

function Consumer() {
  const P = usePal()
  return (
    <>
      <Guides top={31.47} />
      <Plinth />
      <motion.g
        style={{ transformOrigin: '42px 70px', transformBox: 'view-box' }}
        initial={false}
        animate={P.on ? { scaleY: [1, 1.12, 1, 1], opacity: 1 } : { scaleY: 1, opacity: 1 }}
        transition={P.on ? { ...loop, times: [0, 0.3, 0.6, 1], delay: 0.2 } : { duration: 0.4 }}
      >
        <g transform="translate(20.52 8.27)" stroke={P.s} strokeWidth={W} strokeLinejoin="bevel">
          <path d="M0.19 26.9V53.9L13.84 61.74L41.09 43.14L46.78 21.91L32.87 14.14L26.5 21.45L16.8 20.58L10.95 27.86Z" fill={P.a} />
          <path d="M0.19 26.9V53.9L13.84 61.74L13.83 34.77Z" fill={P.b} />
          <path d="M26.42 21.43L40.09 29.32M16.81 20.6L30.48 28.49M0.29 26.94L13.95 34.82" fill="none" />
          <path d="M24.58 35.81L10.8 27.84L16.91 20.51L30.58 28.47Z" fill={P.b} />
          <path d="M40.17 29.38L26.46 21.46L32.93 14.07L46.81 21.85Z" fill={P.b} />
          <path d="M13.86 34.78V61.79L46.77 42.78V21.78L40.16 29.34L30.46 28.47L24.61 35.74Z" fill={P.a} />
        </g>
      </motion.g>
      <g fill="none" stroke={P.s} strokeWidth={W} strokeDasharray={DASH}>
        <path d="M44.98 44v19.81M60.6 37.6v17.33" />
      </g>
    </>
  )
}

const MESH_A = [
  'M6.59 39.85C27.15 35.62 27.78 19.89 48.33 15.66', 'M12.56 43.29C33.12 39.07 33.75 23.34 54.3 19.11',
  'M18.54 46.74C39.09 42.52 39.72 26.79 60.27 22.56', 'M24.51 50.19C45.07 45.97 45.7 30.23 66.25 26.01',
  'M30.48 53.64C51.04 49.41 51.67 33.68 72.22 29.46', 'M36.46 57.09C57.01 52.86 57.64 37.13 78.19 32.91',
  'M76.46 38.8L34.65 14.66', 'M70.5 42.26L28.69 18.12', 'M65.58 46.32L23.77 22.18',
  'M61.01 50.57L19.21 26.43', 'M56.1 54.63L14.29 30.49', 'M50.13 58.09L8.32 33.95',
]
const MESH_B = [
  'M7.27 27.98C37.75 29.48 18.42 2.23 48.9 3.73', 'M13.24 31.43C43.72 32.93 24.39 5.68 54.87 7.18',
  'M19.21 34.88C49.69 36.38 30.36 9.13 60.84 10.63', 'M25.18 38.33C55.66 39.83 36.33 12.57 66.81 14.08',
  'M31.16 41.77C61.64 43.28 42.31 16.02 72.79 17.53', 'M37.13 45.22C67.61 46.72 48.28 19.47 78.76 20.97',
  'M74.43 25.37L32.62 1.23', 'M68.48 28.84L26.67 4.69', 'M65.15 33.81L23.34 9.67',
  'M62.69 39.28L20.88 15.14', 'M59.35 44.26L17.54 20.12', 'M53.41 47.72L11.6 23.58',
]

function Data() {
  const P = usePal()
  const wave = { duration: LOOP / 1.4, repeat: Infinity, repeatType: 'mirror' as const, ease: 'easeInOut' as const }
  return (
    <>
      <Plinth y={27.18} />
      <g transform="translate(-0.58 4.3)" stroke={P.s} strokeWidth={W} strokeMiterlimit={10}>
        <motion.g animate={{ y: P.on ? [2, -3] : 0 }} transition={P.on ? { ...wave, delay: 0.15 } : { duration: 0.4 }}>
          <path d="M42.43 60.54C62.98 56.31 63.61 40.58 84.17 36.35L42.36 12.21C21.8 16.44 21.17 32.17 0.62 36.4Z" fill={P.b} />
          {MESH_A.map((d) => <path key={d} d={d} fill="none" />)}
        </motion.g>
        <motion.g animate={{ y: P.on ? [3, -6] : 0 }} transition={P.on ? wave : { duration: 0.4 }}>
          <path d="M43.1 48.67C73.58 50.17 54.25 22.92 84.73 24.42L42.92 0.28C12.44 -1.22 31.77 26.03 1.29 24.53Z" fill={P.a} />
          {MESH_B.map((d) => <path key={d} d={d} fill="none" />)}
        </motion.g>
      </g>
    </>
  )
}

/* Positions of each 84-unit art box inside the 1944×1248 render,
   padded by 6px so the cover hides the baked-in art. */
const CARDS = [
  { left: 22.788, top: 38.141, bg: '#0d0d0d', Art: Creator, tag: 'CREATE' },
  { left: 45.267, top: 38.061, bg: '#0d0d0d', Art: Consumer, tag: 'DECIDE' },
  { left: 67.757, top: 38.494, bg: '#0d0d0d', Art: Data, tag: 'DATA' },
]

/* One card is lit at a time (reference: spotlight cycling across the
   cards): its art turns Lyric violet and plays, the others rest dim. */
const PANEL = [18.724, 41.152, 63.632] // card panels in the render

export default function RoleCards() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { amount: 0.3 })
  const [act, setAct] = useState(-1)
  useEffect(() => {
    if (!inView) return
    setAct(0)
    const t = setInterval(() => setAct((v) => (v + 1) % 3), LOOP * 1000)
    return () => { clearInterval(t); setAct(-1) }
  }, [inView])
  return (
    <motion.figure
      ref={ref}
      className="ly-shot wide ly-roles"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <img src={img('s02')} alt="'Built for the Reality of Your Role' section on a billboard" loading="lazy" decoding="async" />
      {CARDS.map(({ left, top, bg, Art, tag }, i) => {
        const on = act === i
        return (
          <Pal.Provider key={i} value={on ? LIT : DIM}>
            <motion.span className="ly-role-hi" style={{ left: `${PANEL[i]}%` }}
              initial={false} animate={{ opacity: on ? 1 : 0 }} transition={{ duration: 0.45 }} />
            <motion.svg
              className="ly-role-art"
              viewBox="-3 -3 90 90"
              style={{ left: `${left}%`, top: `${top}%` }}
              initial={false}
              animate={{ backgroundColor: on ? '#181818' : bg }}
              transition={{ duration: 0.45 }}
              aria-hidden
            >
              <Art key={on ? 'on' : 'off'} />
              <motion.g initial={false} animate={{ opacity: on ? 1 : 0, x: on ? 0 : -4 }} transition={{ duration: 0.35, delay: on ? 0.35 : 0 }}>
                <rect x="58" y="6" width="24" height="7" rx="3.5" fill="#efe9f3" />
                <text x="70" y="10.9" textAnchor="middle" fontSize="3.6" fontFamily="'Chivo Mono', monospace" fill="#3E2A4C">{tag}</text>
              </motion.g>
            </motion.svg>
          </Pal.Provider>
        )
      })}
    </motion.figure>
  )
}
