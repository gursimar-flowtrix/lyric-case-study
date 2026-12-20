import { useEffect, useRef } from 'react'

/**
 * WebGL2 grain gradient — Dolfin's signature texture (teal → lime with film grain),
 * rendered live. Domain-warped noise drifts slowly and leans toward the cursor.
 * - Pauses when off-screen (IntersectionObserver) and when the tab is hidden.
 * - prefers-reduced-motion: draws one still frame.
 * - Falls back to a CSS gradient if WebGL2 is unavailable.
 */

type Props = {
  colors: [string, string, string, string]
  grain?: number
  speed?: number
  /** 0..1 — how far the cursor bends the field */
  pointer?: number
  className?: string
  style?: React.CSSProperties
}

const VERT = `#version 300 es
in vec2 p; out vec2 uv;
void main(){ uv = p*0.5+0.5; gl_Position = vec4(p,0.,1.); }`

const FRAG = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform vec2 res; uniform float t; uniform vec2 m; uniform float grain; uniform float pull;
uniform vec3 c0; uniform vec3 c1; uniform vec3 c2; uniform vec3 c3;

vec3 hash3(vec2 p){ vec3 q = vec3(dot(p,vec2(127.1,311.7)), dot(p,vec2(269.5,183.3)), dot(p,vec2(419.2,371.9))); return fract(sin(q)*43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.-2.*f);
  float a = hash3(i).x, b = hash3(i+vec2(1,0)).x, c = hash3(i+vec2(0,1)).x, d = hash3(i+vec2(1,1)).x;
  return mix(mix(a,b,u.x), mix(c,d,u.x), u.y);
}
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.02; a*=.5; } return v; }

void main(){
  vec2 asp = vec2(res.x/res.y, 1.);
  vec2 p = uv*asp;
  vec2 mp = m*asp;
  float d = length(p-mp);
  p += (mp-p) * pull * exp(-d*2.2);           // lean toward the cursor
  vec2 q = vec2(fbm(p*1.3 + t*.05), fbm(p*1.3 + vec2(5.2,1.3) - t*.04));
  vec2 r = vec2(fbm(p*1.6 + 3.*q + vec2(1.7,9.2) + t*.03), fbm(p*1.6 + 3.*q + vec2(8.3,2.8)));
  float f = fbm(p*1.2 + 2.5*r);
  float diag = clamp(uv.x*.55 + (1.-uv.y)*.45, 0., 1.);  // base diagonal: c0 top-left → c2 bottom-right
  float k = clamp(diag*.75 + f*.55 - .15, 0., 1.);
  vec3 col = mix(c0, c1, smoothstep(0., .5, k));
  col = mix(col, c2, smoothstep(.45, 1., k));
  col = mix(col, c3, smoothstep(.55, .95, r.y) * .45);   // accent wisps
  float g = hash3(gl_FragCoord.xy + fract(t)*97.).x - .5;  // animated film grain
  col += g * grain;
  o = vec4(col, 1.);
}`

const hex = (h: string) => {
  const n = parseInt(h.replace('#', ''), 16)
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255] as const
}

export function GrainGradient({ colors, grain = 0.06, speed = 1, pointer = 0.25, className, style }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const gl = canvas.getContext('webgl2', { antialias: false, premultipliedAlpha: false })
    if (!gl) {
      canvas.style.background = `linear-gradient(135deg, ${colors[0]}, ${colors[1]} 50%, ${colors[2]})`
      return
    }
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
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const U = (n: string) => gl.getUniformLocation(prog, n)
    const uRes = U('res'), uT = U('t'), uM = U('m'), uGrain = U('grain'), uPull = U('pull')
    ;(['c0', 'c1', 'c2', 'c3'] as const).forEach((n, i) => gl.uniform3fv(U(n), hex(colors[i])))
    gl.uniform1f(uGrain, grain)
    gl.uniform1f(uPull, pointer)

    // Cap backing-store resolution: this is a soft texture, 1.5x is plenty.
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect()
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uRes, canvas.width, canvas.height)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const target = { x: 0.5, y: 0.5 }, cur = { x: 0.5, y: 0.5 }
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      target.x = (e.clientX - r.left) / r.width
      target.y = 1 - (e.clientY - r.top) / r.height
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let visible = true, raf = 0, last = performance.now(), time = 7
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      time += dt * speed
      cur.x += (target.x - cur.x) * 0.04
      cur.y += (target.y - cur.y) * 0.04
      gl.uniform1f(uT, time)
      gl.uniform2f(uM, cur.x, cur.y)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (visible && !reduce) raf = requestAnimationFrame(draw)
    }
    const start = () => { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(draw) }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting && !document.hidden
      if (visible) start()
    })
    io.observe(canvas)
    const onVis = () => { visible = !document.hidden; if (visible) start() }
    document.addEventListener('visibilitychange', onVis)
    start()

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect(); ro.disconnect()
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('visibilitychange', onVis)
      // Free GPU objects but keep the context: the same canvas may be re-mounted
      // (React StrictMode), and a lost context can't be reacquired from it.
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
    }
  }, [colors.join(), grain, speed, pointer])

  return <canvas ref={ref} className={className} style={{ display: 'block', width: '100%', height: '100%', ...style }} aria-hidden />
}
