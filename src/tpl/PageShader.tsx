import { useEffect, useRef } from 'react'
import { theme, vec3 } from './theme'

/**
 * The template's fixed page backdrop: a soft grey depth gradient with the
 * client colour washing down from the top, and a fan of light rays that pulses
 * in from the top-right corner. Inside the glass cards the rays bend and split
 * slightly by colour, so the cards read as refracting glass.
 * Also writes --lit (0..1) on <html> so other effects can sync to the light.
 */

const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'
const FRAG = `
precision highp float;
uniform vec2 u_res;
uniform float u_dpr;
uniform float u_time;
uniform float u_scroll;
uniform float u_on;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float blob(vec2 uv, vec2 c, vec2 r){ vec2 d = (uv - c) / r; return exp(-dot(d, d)); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p){ return vnoise(p) * .55 + vnoise(p * 2.03 + 3.1) * .3 + vnoise(p * 4.1 + 7.7) * .15; }

uniform vec4 u_card[8];
uniform float u_rad[8];
uniform float u_k[8];
uniform int u_nc;

vec2 VP;
float T;

vec3 backdrop(vec2 p){
  vec2 uv = p / VP;
  float base = .935;
  float t = T;
  float par = u_scroll / VP.y * .12;
  float light = blob(uv, vec2(.18 + .04 * sin(t * .05), -.05 - par * .4), vec2(.85, .7)) * (.9 + .1 * sin(t * .07));
  float sh1 = blob(uv, vec2(.86 + .05 * sin(t * .04 + 1.3), .78 + .06 * cos(t * .035) - .18 * sin(par * 2.)), vec2(.55, .5));
  float sh2 = blob(uv, vec2(-.08 + .04 * cos(t * .03), .55 + .08 * sin(t * .045 + 2.) + .18 * sin(par * 1.6 + 1.)), vec2(.4, .55));
  float x = dot(uv, vec2(.75, .45));
  float sheen = exp(-pow((x - (-.3 + 1.8 * fract(t / 70.))) / .22, 2.)) * .35;
  vec3 col = vec3(base + light * .075 + sheen * .03 - sh1 * .07 - sh2 * .05);
  float yp = (p.y + u_scroll) / VP.y;
  vec2 q = vec2(uv.x * 1.6, yp * 1.2);
  vec2 w = vec2(fbm(q * 1.3 + vec2(t * .018, 0.)), fbm(q * 1.3 + vec2(5.2, -t * .015)));
  float flow = fbm(q * 1.8 + w * 1.6 + vec2(-t * .02, t * .01));
  float edge = .5 + .14 * (flow - .5) * 2. + .05 * sin(uv.x * 4. + t * .05);
  float wash = 1. - smoothstep(0., edge, yp);
  wash = wash * wash;
  vec3 tint = mix(${vec3(theme.washSky)}, ${vec3(theme.washDeep)}, smoothstep(.45, .85, flow) * .45);
  return mix(col, tint, wash * (.55 + .25 * flow));
}

float envelope(){
  float c = mod(T + 1.4, 28.);
  float main = smoothstep(0., 2.4, c) * (1. - smoothstep(14., 19., c));
  float echo = smoothstep(19.5, 21.5, c) * (1. - smoothstep(22., 25.5, c)) * .3;
  return main + echo;
}
float rays(vec2 p){
  vec2 S = vec2(VP.x * 1.06, -VP.y * .08);
  vec2 d = p - S;
  float r = length(d);
  float a = atan(d.y, d.x);
  float c = mod(T + 1.4, 28.);
  float a0 = 2.62 - .1 * smoothstep(0., 18., c);
  float fan = exp(-pow((a - a0) / .42, 2.));
  float streak = .55 + .45 * fbm(vec2(a * 9., T * .08));
  float fall = smoothstep(VP.x * 1.7, VP.x * .1, r);
  return fan * streak * fall;
}
const vec3 LIGHT = ${vec3(theme.light)};

float sdBox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }

void main(){
  vec2 p = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y) / u_dpr;
  VP = u_res / u_dpr;
  T = u_time * 1.6;
  if (u_on < .5){ gl_FragColor = vec4(vec3(.935), 1.); return; }

  vec3 col = backdrop(p);
  float env = envelope();
  vec3 lit = LIGHT * rays(p) * env * .3;

  for (int i = 0; i < 8; i++){
    if (i >= u_nc) break;
    vec4 R = u_card[i];
    vec2 c = R.xy + R.zw * .5, b = R.zw * .5;
    if (sdBox(p - c, b, min(u_rad[i], min(b.x, b.y))) < 0.){
      vec2 off = vec2(48., -26.) + (p - c) * .1;
      lit = vec3(rays(p + off * 1.08) * LIGHT.r, rays(p + off) * LIGHT.g, rays(p + off * .92) * LIGHT.b) * env * mix(.3, 1., u_k[i]);
      break;
    }
  }
  col += lit;
  col += (hash(p + fract(T)) - .5) / 255.;
  gl_FragColor = vec4(col, 1.);
}`

const GLASS = '.hero .panel, .sidebar .card:not(.cta-card), .story-band'

export function PageShader() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' })
    if (!gl) return
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s))
      return s
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const a = gl.getAttribLocation(prog, 'a')
    gl.enableVertexAttribArray(a)
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
    const u = (n: string) => gl.getUniformLocation(prog, n)
    const uRes = u('u_res'), uDpr = u('u_dpr'), uTime = u('u_time'), uScroll = u('u_scroll')
    const uCard = u('u_card'), uRad = u('u_rad'), uK = u('u_k'), uNc = u('u_nc')
    const cards = new Float32Array(32), rad = new Float32Array(8), k = new Float32Array(8)
    gl.uniform1f(u('u_on'), 1)
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

    const size = () => {
      canvas.width = Math.round(canvas.clientWidth)
      canvas.height = Math.round(canvas.clientHeight)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uDpr, 1)
    }
    size()
    const ro = new ResizeObserver(size)
    ro.observe(canvas)

    const t0 = performance.now()
    const root = document.documentElement
    let frame = 0, raf = 0, visible = true
    const onVis = () => (visible = document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', onVis)

    const smooth = (e0: number, e1: number, x: number) => {
      const r = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)))
      return r * r * (3 - 2 * r)
    }
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw)
      if (!visible) return
      gl.uniform1f(uScroll, scrollY)
      let n = 0
      for (const el of document.querySelectorAll<HTMLElement>(GLASS)) {
        if (n >= 8) break
        const r = el.getBoundingClientRect()
        if (r.bottom < 0 || r.top > innerHeight || !r.width) continue
        cards.set([r.left, r.top, r.width, r.height], n * 4)
        rad[n] = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 16
        k[n] = el.closest('.sidebar') ? 0.25 : 1
        n++
      }
      gl.uniform4fv(uCard, cards)
      gl.uniform1fv(uRad, rad)
      gl.uniform1fv(uK, k)
      gl.uniform1i(uNc, n)
      const t = reduce ? 1.5 : (now - t0) / 1000
      gl.uniform1f(uTime, t)
      if (++frame % 3 === 0) {
        const c = (t * 1.6 + 1.4) % 28
        const lit = smooth(0, 2.4, c) * (1 - smooth(14, 19, c)) + smooth(19.5, 21.5, c) * (1 - smooth(22, 25.5, c)) * 0.3
        root.style.setProperty('--lit', lit.toFixed(3))
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
    }
  }, [])
  return (
    <div className="page-shader" aria-hidden>
      <canvas ref={ref} style={{ width: '100%', height: '100%', display: 'block' }} />
    </div>
  )
}

/** Glass cards drift a few px toward the pointer (template behaviour). The quote card stays still. */
export function useGlassPointer() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover: hover)').matches) return
    let cur: HTMLElement | null = null
    const reset = (el: HTMLElement | null) => {
      if (!el) return
      el.style.setProperty('--tx', '0px')
      el.style.setProperty('--ty', '0px')
    }
    const move = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.('.hero .panel:not(.quote), .sidebar .card, .story-band') as HTMLElement | null
      if (el !== cur) {
        reset(cur)
        cur = el
      }
      if (!el) return
      const r = el.getBoundingClientRect()
      const x = ((e.clientX - r.left) / r.width - 0.5) * 2
      const y = ((e.clientY - r.top) / r.height - 0.5) * 2
      el.style.setProperty('--tx', `${(x * 4).toFixed(2)}px`)
      el.style.setProperty('--ty', `${(y * 3).toFixed(2)}px`)
    }
    const leave = () => {
      reset(cur)
      cur = null
    }
    addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    return () => {
      removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
    }
  }, [])
}
