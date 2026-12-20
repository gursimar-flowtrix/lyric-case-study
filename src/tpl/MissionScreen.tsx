import '../missionscreen.css'

/** Figma mobile frame (375 wide) section tops, in Figma px. Last value = total height. */
const TOPS = [0, 538, 1083, 2308, 3037, 3308, 4423, 5350, 5867, 6611, 7510]
const FW = 375
const DUR = 20 // seconds per loop
const MOVE = 0.32 // fraction of each step spent moving

const N = TOPS.length - 1
const TOTAL = TOPS[N]
const pct = (v: number) => +(v * 100).toFixed(3)

function buildCss(scale: number) {
  const step = 1 / N
  let scroll = ''
  let reveal = ''
  for (let i = 0; i < N; i++) {
    const t0 = i * step
    const y = -TOPS[i] * scale
    const yN = -TOPS[i + 1] * scale
    scroll += `${pct(t0)}%{transform:translate3d(0,${y.toFixed(1)}px,0)}`
    scroll += `${pct(t0 + step * (1 - MOVE))}%{transform:translate3d(0,${y.toFixed(1)}px,0);animation-timing-function:cubic-bezier(.65,0,.35,1)}`
    if (i === N - 1) scroll += `100%{transform:translate3d(0,${yN.toFixed(1)}px,0)}`
    // section i arrives at the end of step i-1's move (section 0 at loop start)
    const arr = i === 0 ? 0 : (i - 1) * step + step * (1 - MOVE) + step * MOVE
    const start = i === 0 ? 1 - step * MOVE : (i - 1) * step + step * (1 - MOVE)
    reveal += `@keyframes ms-rv${i}{`
    if (i === 0) {
      reveal += `0%{opacity:1;transform:translateY(14px)}${pct(step * 0.35)}%{opacity:1;transform:none}${pct(start)}%{opacity:1;transform:none}100%{opacity:1;transform:translateY(14px)}}`
    } else {
      reveal += `0%,${pct(start)}%{opacity:1;transform:translateY(14px)}${pct(Math.min(arr + step * 0.35, 0.999))}%,100%{opacity:1;transform:none}}`
    }
  }
  return `@keyframes ms-scroll{${scroll}}${reveal}`
}

/** Phone screen content for the Mission & Manifesto mockup. Fills its parent box (default 437x1015). */
export function MissionScreen({ width = 437 }: { width?: number }) {
  const scale = width / FW
  const h = TOTAL * scale
  const copy = (k: number) =>
    TOPS.slice(0, N).map((top, i) => (
      <img
        key={`${k}-${i}`}
        className="ms-sec"
        src={`./img/mp/s${i}.webp`}
        alt=""
        draggable={false}
        style={{ height: (TOPS[i + 1] - top) * scale, animationName: `ms-rv${i}`, animationDuration: `${DUR}s` }}
      />
    ))
  return (
    <div className="ms-root" aria-hidden="true">
      <style>{buildCss(scale)}</style>
      <div className="ms-track" style={{ width, animationDuration: `${DUR}s` }}>
        <div style={{ height: h }}>{copy(0)}</div>
        <div style={{ height: h }}>{copy(1)}</div>
      </div>
    </div>
  )
}

export default MissionScreen
