import { useEffect, useId, useRef } from 'react'
import { theme } from './theme'

/**
 * Template effect for the hero stats panel: when the page light sweeps over
 * the panel, a ring ripples outward through the glass. The panel's content is
 * displaced by an SVG feDisplacementMap driven by a small generated normal map,
 * and a sparse grid of coloured pixels sparkles on the ring.
 */

const DURATION = 2.1, WIDTH = 0.17, MAP_W = 160, PAD = 0.06, CELL = 4, DENSITY = 0.16
const stops: [number, readonly number[]][] = [
  [0, theme.refraction[0]],
  [0.45, theme.refraction[1]],
  [1, theme.refraction[2]],
]
const ramp = (t: number) => {
  for (let i = 1; i < stops.length; i++) {
    const [p1, c1] = stops[i], [p0, c0] = stops[i - 1]
    if (t <= p1) {
      const f = (t - p0) / (p1 - p0)
      return c0.map((v, k) => Math.round(v + (c1[k] - v) * f))
    }
  }
  return [...stops[stops.length - 1][1]]
}
const smooth = (e0: number, e1: number, x: number) => {
  const r = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)))
  return r * r * (3 - 2 * r)
}

export function RippleShade({ minDelay = 2.2 }: { minDelay?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const defsRef = useRef<SVGSVGElement>(null)
  const id = 'ripple' + useId().replace(/:/g, '')

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas?.parentElement
    if (!canvas || !host || !defsRef.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = canvas.getContext('2d')!
    const map = document.createElement('canvas')
    const mctx = map.getContext('2d')!
    const born = performance.now()
    let raf = 0
    let busy = false

    const run = () => {
      if (busy) return
      busy = true
      const wait = Math.max(0, minDelay * 1000 - (performance.now() - born))
      setTimeout(() => {
        const w = host.offsetWidth, h = host.offsetHeight
        const dpr = Math.min(2, devicePixelRatio || 1)
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(h * dpr)
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        const cx = w * 0.8, cy = h * 0.22, band = w * WIDTH
        const reach = Math.hypot(cx, h - cy) + band * 1.5
        const fw = w * 1.12, fh = h * 1.12
        const mw = MAP_W, mh = Math.round((MAP_W * fh) / fw)
        map.width = mw
        map.height = mh
        const img = mctx.createImageData(mw, mh)
        const NS = 'http://www.w3.org/2000/svg'
        const hostR = host.getBoundingClientRect()
        const kids = [...host.children].filter((e): e is HTMLElement => e instanceof HTMLElement && e !== canvas)
        const feImages: SVGFEImageElement[] = []
        defsRef.current!.replaceChildren()
        kids.forEach((el, i) => {
          const r = el.getBoundingClientRect()
          const x = -(r.left - hostR.left) - w * PAD, y = -(r.top - hostR.top) - h * PAD
          const set = (n: Element, a: Record<string, string | number>) => Object.entries(a).forEach(([k, v]) => n.setAttribute(k, String(v)))
          const f = document.createElementNS(NS, 'filter')
          set(f, { id: `${id}-${i}`, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', x, y, width: fw, height: fh, 'color-interpolation-filters': 'sRGB' })
          const fi = document.createElementNS(NS, 'feImage') as SVGFEImageElement
          set(fi, { x, y, width: fw, height: fh, preserveAspectRatio: 'none', result: 'map' })
          const fd = document.createElementNS(NS, 'feDisplacementMap')
          set(fd, { in: 'SourceGraphic', in2: 'map', scale: 4, xChannelSelector: 'R', yChannelSelector: 'G' })
          f.append(fi, fd)
          defsRef.current!.append(f)
          feImages.push(fi)
          el.style.filter = `url(#${id}-${i})`
        })
        const cols = Math.ceil(w / CELL), rows = Math.ceil(h / CELL)
        const seed = new Float32Array(cols * rows).map(() => Math.random())
        const start = performance.now()
        let tick = 0
        const step = (now: number) => {
          const p = Math.min(1, (now - start) / (DURATION * 1000))
          const radius = p * reach
          const amp = (1 - p) ** 1.1 * smooth(0, 0.15, p)
          const wave = (d: number) => {
            const t = (d - radius) / band
            const e = Math.exp(-((t / 0.75) ** 2)) * amp
            return [Math.sin(2 * Math.PI * t) * e, Math.cos(2 * Math.PI * t) * e, t]
          }
          if (tick++ % 2 === 0) {
            for (let j = 0; j < mh; j++)
              for (let i = 0; i < mw; i++) {
                const px = (i / mw) * fw - w * PAD, py = (j / mh) * fh - h * PAD
                const dx = px - cx, dy = py - cy, d = Math.hypot(dx, dy) + 0.001
                const v = wave(d)[1]
                const o = (j * mw + i) * 4
                img.data[o] = 128 - (dx / d) * v * 127
                img.data[o + 1] = 128 - (dy / d) * v * 127
                img.data[o + 2] = 128
                img.data[o + 3] = 255
              }
            mctx.putImageData(img, 0, 0)
            const url = map.toDataURL()
            feImages.forEach((fi) => fi.setAttribute('href', url))
          }
          ctx.clearRect(0, 0, w, h)
          if (amp > 0.002) {
            const r0 = Math.max(0, radius - band * 1.3), r1 = radius + band * 1.3
            const g = ctx.createRadialGradient(cx, cy, r0, cx, cy, r1)
            for (let s = 0; s <= 24; s++) {
              const t = s / 24
              const [a, b] = wave(r0 + (r1 - r0) * t)
              const dark = Math.max(0, -a) * 0.035, light = Math.max(0, b) * 0.07
              g.addColorStop(t, light > dark ? `rgba(255,255,255,${light.toFixed(3)})` : `rgba(18,24,32,${dark.toFixed(3)})`)
            }
            ctx.filter = `blur(${Math.round(band * 0.12)}px)`
            ctx.fillStyle = g
            ctx.fillRect(0, 0, w, h)
            ctx.filter = 'none'
            for (let r = 0; r < rows; r++)
              for (let c = 0; c < cols; c++) {
                const s = seed[r * cols + c]
                if (s > DENSITY) continue
                const [a, , t] = wave(Math.hypot((c + 0.5) * CELL - cx, (r + 0.5) * CELL - cy))
                if (a < 0.3) continue
                const col = s < DENSITY * 0.1 ? theme.glow : ramp(Math.min(1, Math.max(0, (0.9 - t) / 1.8)))
                ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${(0.11 * a).toFixed(3)})`
                ctx.fillRect(c * CELL + 0.5, r * CELL + 0.5, 3, 3)
              }
          }
          if (p < 1) raf = requestAnimationFrame(step)
          else {
            ctx.clearRect(0, 0, w, h)
            kids.forEach((el) => (el.style.filter = ''))
            busy = false
          }
        }
        raf = requestAnimationFrame(step)
      }, wait)
    }

    // fire when the page light (--lit) sweeps onto the panel
    const exposure = () => {
      const r = host.getBoundingClientRect()
      if (r.bottom < 0 || r.top > innerHeight) return 0
      const sx = innerWidth * 1.06, sy = -innerHeight * 0.08
      const dx = r.left + r.width / 2 - sx, dy = r.top + r.height / 2 - sy
      const fan = Math.exp(-(((Math.atan2(dy, dx) - 2.57) / 0.42) ** 2))
      const fall = 1 - smooth(innerWidth * 0.1, innerWidth * 1.7, Math.hypot(dx, dy))
      return (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--lit')) || 0) * fan * fall
    }
    let prev = 1, last = -1e9
    const poll = setInterval(() => {
      const e = exposure()
      if (e > 0.2 && prev <= 0.2 && performance.now() - last > 6000) {
        last = performance.now()
        run()
      }
      prev = e
    }, 150)
    return () => {
      clearInterval(poll)
      cancelAnimationFrame(raf)
      ;[...host.children].forEach((el) => el instanceof HTMLElement && el !== canvas && (el.style.filter = ''))
    }
  }, [id, minDelay])

  return (
    <>
      <canvas ref={canvasRef} className="ripple-shade" aria-hidden />
      <svg ref={defsRef} className="ripple-defs" width="0" height="0" style={{ position: 'absolute' }} aria-hidden />
    </>
  )
}
