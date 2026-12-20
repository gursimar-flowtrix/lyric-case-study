import { useRef, type ReactNode } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'

/**
 * The footer is revealed from behind the page rather than scrolled up like
 * another section: it starts shifted up, clipped by its own top edge, and
 * settles into place by the time its top reaches the top of the screen.
 */
export function FooterReveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'start start'] })
  const y = useTransform(p, [0, 1], ['-40vh', '0vh'])
  return (
    <div ref={ref} className="v2-foot">
      <motion.div style={reduce ? undefined : { y }}>{children}</motion.div>
    </div>
  )
}
