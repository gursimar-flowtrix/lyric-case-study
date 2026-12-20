import { Fragment, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useInView } from 'framer-motion'
import { CountUp, DUR, I, Icon, STAGGER, VIEW, X, stagger, vCard, vFade, vRule, vText } from './motion'
import { challengePoints, outcomePoints, outcomeStats, services, stories, strategySteps, systemPoints, type StoryId } from '../content'

/** Story section, layout "b": tag on the left, title + text + extras on the right. */
export function Story({ id, children }: { id: StoryId; children?: ReactNode }) {
  const s = stories.find((x) => x.id === id)!
  const text = Array.isArray(s.text) ? s.text : [s.text]
  return (
    <motion.section
      id={`story-${s.id}`}
      className={`story story--${s.id} story--opt-b`}
      aria-labelledby={`story-${s.id}-h`}
      initial="hidden"
      whileInView="show"
      viewport={VIEW}
      variants={stagger(STAGGER)}
    >
      <div className="story-split opt-b">
        <div className="story-split-l">
          <motion.span className="story-tag" variants={vFade}>
            {s.label}
          </motion.span>
        </div>
        <div className="story-split-r">
          <PixTitle id={`story-${s.id}-h`} text={s.title} />
          {text.map((t, i) => (
            <motion.p key={i} className="story-text" variants={vText}>
              {t}
            </motion.p>
          ))}
          {children}
        </div>
      </div>
    </motion.section>
  )
}

/** Numbered pointers with hairlines that draw left to right. */
export function Pointers({ items, icons }: { items: { k: string; v: string }[]; icons?: string[][] }) {
  return (
    <motion.ol className="story-pointers" variants={stagger(STAGGER)}>
      {items.map((it, i) => (
        <motion.li key={it.k} variants={vText}>
          <motion.i className="rule" aria-hidden variants={vRule} />
          {i === items.length - 1 && <motion.i className="rule end" aria-hidden variants={vRule} />}
          <span className="story-badge" aria-hidden>
            {icons ? <Icon d={icons[i]} size={16} /> : i + 1}
          </span>
          <div>
            <b>{it.k}</b>
            <span>{it.v}</span>
          </div>
        </motion.li>
      ))}
    </motion.ol>
  )
}

export function Overview() {
  return (
    <Story id="overview">
      <motion.div className="story-services" variants={vText}>
        <ul>
          {services.map((s) => (
            <li key={s.t}>
              <Icon d={I[s.icon]} size={16} />
              {s.t}
            </li>
          ))}
        </ul>
      </motion.div>
    </Story>
  )
}

export function Challenges() {
  return (
    <Story id="challenges">
      <Pointers items={challengePoints} />
    </Story>
  )
}

export function Strategy() {
  const [open, setOpen] = useState(0)
  return (
    <Story id="strategy">
      <motion.div className="story-acc" variants={vText}>
        {strategySteps.map((s, i) => {
          const on = open === i
          return (
            <div key={s.t} className={`story-acc-item${on ? ' on' : ''}`}>
              <button aria-expanded={on} onClick={() => setOpen(on ? -1 : i)}>
                {s.t}
                <span className="pm" aria-hidden>
                  <motion.i animate={{ rotate: on ? 0 : 90 }} transition={{ duration: DUR.sm, ease: X }} />
                  <i />
                </span>
              </button>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.div
                    className="story-acc-a"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: DUR.md, ease: X }}
                  >
                    <div>
                      <p>{s.p}</p>
                      <ul>
                        {s.b.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </motion.div>
    </Story>
  )
}

export function DesignSystem() {
  return (
    <Story id="design-system">
      <Pointers items={systemPoints} />
    </Story>
  )
}

export function Outcome() {
  return (
    <Story id="outcome">
      <motion.div className="story-band glass" variants={vCard}>
        {outcomeStats.map((s, i) => (
          <div key={s.l}>
            <motion.span
              className="story-badge lg"
              aria-hidden
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={VIEW}
              transition={{ duration: DUR.sm, ease: X, delay: 0.2 + i * 0.12 }}
            >
              <Icon d={I[s.icon]} size={20} />
            </motion.span>
            <CountUp className="v" value={s.v} delay={0.3 + i * 0.15} />
            <b>{s.l}</b>
            <span>{s.c}</span>
          </div>
        ))}
      </motion.div>
      <Pointers icons={[I.target, I.arrow, I.chart]} items={outcomePoints} />
    </Story>
  )
}

/** Salesken's "pixel resolve" headline entrance, started when the heading scrolls into view. */
function PixTitle({ id, text }: { id: string; text: string }) {
  const ref = useRef<HTMLHeadingElement>(null)
  const on = useInView(ref, { once: true, amount: 0.6 })
  return (
    <h2 ref={ref} id={id} className="story-title" aria-label={text}>
      {text.split(' ').map((w, i) => (
        <Fragment key={i}>
          <span
            className={on ? 'pix-in' : undefined}
            aria-hidden
            style={on ? { ['--pd' as string]: `${(i * 0.07).toFixed(3)}s` } : { opacity: 0, display: 'inline-block' }}
          >
            {w}
          </span>{' '}
        </Fragment>
      ))}
    </h2>
  )
}
