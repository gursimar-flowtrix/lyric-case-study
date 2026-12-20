/* Customer-story quote cards from lyric.tech/customer-stories, set in three
   staggered columns that drift endlessly, the middle one against the others. */

type Card = { t: string; d: string; v: string; r: string }
const C: Card[] = [
  { t: 'Data to decision', d: 'Analytics and optimization in one place, for the people closest to the data.', v: '$500M+ USD', r: 'Supply Chain Analytics Manager' },
  { t: 'The All-in-One Platform', d: 'Planning that adapts as fast as a consumer-goods supply chain changes.', v: '$1B+ USD', r: 'Supply Chain Planning Director' },
  { t: 'Planning at business speed', d: 'Supply chain planning fast enough for a consumer-goods operation.', v: '$25B+ USD', r: 'Supply Chain Operations Leader' },
  { t: '1,000 scenarios · 29 min', d: 'With Lyric, we can run 1,000 scenarios in 29 minutes.', v: 'Andriy Pranik', r: 'Vice President' },
  { t: '$5.9M', d: 'Lyric surfaced an estimated $5.9M in savings. That was the light-bulb moment.', v: 'Coca-Cola Consolidated', r: 'Supply Chain Leadership' },
  { t: 'Speed to Value at Scale', d: 'Supply chain planning a finance leader can trust to protect the P&L.', v: '$500M+ USD', r: 'Revenue Leader' },
  { t: 'Built for the builders', d: 'Hands-on planning power for the people who run the day-to-day.', v: '$1B+ USD', r: 'Supply Chain Manager' },
]
const COLS = [[0, 4, 3, 6], [1, 5, 2, 4], [2, 6, 0, 3]]

export default function StoryColumns() {
  return (
    <figure className="ly-shot tall ly-sc" aria-label="Lyric customer-story quote cards">
      {COLS.map((col, ci) => (
        <div key={ci} className={`ly-sc-col ly-sc-c${ci}`}>
          <div className="ly-sc-track">
            {[...col, ...col].map((k, i) => {
              const c = C[k]
              return (
                <div className="ly-sc-card" key={i} aria-hidden={i >= col.length}>
                  <b>{c.t}</b>
                  <p>{c.d}</p>
                  <span><em>{c.v}</em>{c.r}</span>
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </figure>
  )
}
