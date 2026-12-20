import { Fragment, useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
  type Variants,
} from 'framer-motion'

/** Motion tokens, identical to the Flowtrix case-study template. */
export const X = [0.22, 1, 0.36, 1] as const
/**
 * Pace of the auto-playing tiles. hold scales how long a screen stays before
 * the next one; move scales the transitions between screens. V1 keeps 1;
 * V2 sets it in its entry file.
 */
export const tempo = { hold: 1, move: 1 }
export const DUR = { xs: 0.2, sm: 0.4, md: 0.7, lg: 1 }
export const STAGGER = 0.08
const MARGIN = '0px 0px -10% 0px'
export const VIEW = { once: true, amount: 0, margin: MARGIN } as const
export const VIEW_EAGER = { once: true, amount: 0, margin: '0px' } as const

/** Card entrance: rises 56px, un-blurs, scales from .97. */
export const vCard: Variants = {
  hidden: { opacity: 0, y: 56, scale: 0.97, filter: 'blur(6px)' },
  show: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', transition: { duration: DUR.lg, ease: X } },
}
/** Text entrance: rises 28px and un-blurs. */
export const vText: Variants = {
  hidden: { opacity: 0, y: 28, filter: 'blur(4px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: DUR.md, ease: X } },
}
export const vFade: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: DUR.sm, ease: X } },
}
export const vRule: Variants = {
  hidden: { scaleX: 0 },
  show: { scaleX: 1, transition: { duration: DUR.lg, ease: X } },
}
export const stagger = (gap = 0.08, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: gap, delayChildren: delay } },
})

/** Hero intro still running? Later reveals wait for it. */
const T0 = typeof performance !== 'undefined' ? performance.now() : 0
export const introLeft = () => Math.max(0, 1.5 - (performance.now() - T0) / 1000)

type Tag = 'div' | 'aside' | 'section' | 'ol' | 'ul'
export function Stagger({
  children,
  className,
  style,
  gap = 0.08,
  delay = 0,
  as = 'div',
}: {
  children: ReactNode
  className?: string
  style?: CSSProperties
  gap?: number
  delay?: number
  as?: Tag
}) {
  const C = motion[as] as typeof motion.div
  return (
    <C
      className={className}
      style={style}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0, margin: MARGIN }}
      variants={{ hidden: {}, show: () => ({ transition: { staggerChildren: gap, delayChildren: delay + introLeft() } }) }}
    >
      {children}
    </C>
  )
}

export function Item({ children, className, style, variants = vText }: { children: ReactNode; className?: string; style?: CSSProperties; variants?: Variants }) {
  return (
    <motion.div className={className} style={style} variants={variants}>
      {children}
    </motion.div>
  )
}

/**
 * Headline with the template's "pixel resolve" entrance (pix-in) and, from
 * `trailFrom`, a trailing smudge that sweeps across the last words.
 * With `pixel` off it uses the masked word-rise instead (footer CTA).
 */
export function Title({
  text,
  className,
  delay = 0,
  as = 'h1',
  trailFrom,
  pixel,
}: {
  text: string
  className?: string
  delay?: number
  as?: 'h1' | 'h2'
  trailFrom?: number
  pixel?: boolean
}) {
  const C = motion[as]
  const words = text.split(' ')
  const end = delay + (words.length - 1) * 0.055 + 0.9
  const trailLen = trailFrom === undefined ? 0 : words.slice(trailFrom).join(' ').length
  const trailAt = (i: number) => {
    const n = words.slice(trailFrom, i).join(' ').length + +(i > (trailFrom ?? 0))
    return end + (n / trailLen) * 1.1 * 0.75
  }
  const isTrail = (i: number) => trailFrom !== undefined && i >= trailFrom
  return (
    <C className={className} initial="hidden" animate="show" variants={stagger(0.055, delay)} aria-label={text}>
      {pixel
        ? words.map((w, i) => (
            <Fragment key={i}>
              <span className="pix-in" aria-hidden style={{ ['--pd' as string]: `${(delay + i * 0.07).toFixed(3)}s` }}>
                {isTrail(i) ? (
                  <span className="trail" style={{ ['--trail-d' as string]: `${trailAt(i).toFixed(3)}s` }}>
                    {w}
                  </span>
                ) : (
                  w
                )}
              </span>{' '}
            </Fragment>
          ))
        : words.map((w, i) => (
            <Fragment key={i}>
              <span className="word" aria-hidden>
                <motion.span
                  className={isTrail(i) ? 'trail' : undefined}
                  style={isTrail(i) ? { ['--trail-d' as string]: `${trailAt(i).toFixed(3)}s` } : undefined}
                  variants={{
                    hidden: { y: '135%', rotate: 4, opacity: 0 },
                    show: { y: '0%', rotate: 0, opacity: 1, transition: { duration: 0.9, ease: X, opacity: { duration: 0.2 } } },
                  }}
                >
                  {w}
                </motion.span>
              </span>{' '}
            </Fragment>
          ))}
    </C>
  )
}

/** Same as Title but the word-rise plays when scrolled into view (footer). */
export function InViewTitle({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  const words = text.split(' ')
  return (
    <motion.h2 className={className} variants={stagger(0.055, delay)} aria-label={text}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="word" aria-hidden>
            <motion.span
              variants={{
                hidden: { y: '135%', rotate: 4, opacity: 0 },
                show: { y: '0%', rotate: 0, opacity: 1, transition: { duration: 0.9, ease: X, opacity: { duration: 0.2 } } },
              }}
            >
              {w}
            </motion.span>
          </span>{' '}
        </Fragment>
      ))}
    </motion.h2>
  )
}

/** Counts a number up once it is in view: "5x", "45%", "$22M". */
export function CountUp({ value, className, delay = 0 }: { value: string; className?: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const reduce = useReducedMotion()
  const m = value.match(/^(\D*)([\d.]+)(.*)$/)
  const target = m ? parseFloat(m[2]) : 0
  const dp = m && m[2].includes('.') ? m[2].split('.')[1].length : 0
  const mv = useMotionValue(reduce ? target : 0)
  useEffect(() => {
    if (!inView || !m) return
    const c = animate(mv, target, { duration: 1.6, delay, ease: X })
    return () => c.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView])
  useEffect(
    () =>
      mv.on('change', (v) => {
        if (ref.current && m) ref.current.textContent = `${m[1]}${v.toFixed(dp)}${m[3]}`
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mv],
  )
  return (
    <span ref={ref} className={className} aria-label={value}>
      {m ? `${m[1]}${(reduce ? target : 0).toFixed(dp)}${m[3]}` : value}
    </span>
  )
}

/** Scroll progress of an element through the viewport. */
export function useTileScroll() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  return [ref, scrollYProgress] as const
}

/** Parallax: ±amount % over the element's pass through the viewport. */
export function useParallax(p: MotionValue<number>, amount = 6) {
  const s = useSpring(useTransform(p, [0, 1], [-amount, amount]), { stiffness: 120, damping: 30, mass: 0.4 })
  return useTransform(s, (v) => `${v}%`)
}

/** Stroke icon set used by the template (lucide paths). */
export const I = {
  layout: ['M4 5h16v14H4z', 'M4 9h16', 'M9 9v10'],
  code: ['m8 8-4 4 4 4', 'm16 8 4 4-4 4', 'm14 5-4 14'],
  trend: ['M3 17l6-6 4 4 8-8', 'M15 7h6v6'],
  dollar: ['M12 2v20', 'M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6'],
  click: ['M14 4.1 12 6', 'M5.1 8l-2.9-.8', 'M6 12l-1.9 2', 'M7.2 2.2 8 5.1', 'M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z'],
  handCash: [
    'M3 15.5l3.2-2.4a2 2 0 0 1 1.2-.4H12a2 2 0 0 1 0 4H8.5',
    'M3 21h8.6a3 3 0 0 0 1.8-.6l5.1-3.9a1.9 1.9 0 0 0-2.3-3l-3.7 2.8',
    'M9 3h11a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z',
    'M15.8 6.5a1.3 1.3 0 1 1-2.6 0 1.3 1.3 0 0 1 2.6 0z',
  ],
  globe: ['M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z', 'M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20', 'M2 12h20'],
  users: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M22 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z', 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'],
  arrow: ['M5 12h14', 'M13 6l6 6-6 6'],
  shield: ['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', 'M9 12l2 2 4-4'],
  target: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z', 'M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12z', 'M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'],
  chart: ['M3 3v18h18', 'M8 17v-5', 'M13 17V8', 'M18 17v-8'],
  sparkle: ['M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z', 'M19 17l.8 2.2L22 20l-2.2.8L19 23l-.8-2.2L16 20l2.2-.8z'],
}

export function Icon({ d, size = 18 }: { d: string[]; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {d.map((p) => (
        <path key={p} d={p} />
      ))}
    </svg>
  )
}
