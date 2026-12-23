'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { waveMood } from '@/lib/waveMood'

// The backdrop behind the whole site: translucent silk ribbons that are lit as cloth is, with fine
// threads, a sheen that runs along them and a glow where they fold, and motes of light around them. They flow on their own and answer to scrolling, which pushes the
// flow forwards or back, swells the waves for a moment and moves the motes at different depths.
// Their colour follows the month and their brightness the time of day (lib/waveMood.ts).
//
// Plain WebGL, no library. Each ribbon is a strip of triangles whose shape is worked out on the
// graphics card, so the page's own thread only hands over a few numbers per frame.
// Purely decorative: nothing runs while the tab is hidden, people who ask for less motion get a
// single still frame, and without WebGL the page simply keeps its plain background.

// Height of a ribbon at x (0 to 1 across the screen) and v (0 to 1 across the ribbon), as a
// share of the screen height from the top. Shared by the ribbons and the motes near them.
const SHEET = `
  uniform float uTime, uCalm, uEnergy, uCentre, uSwing, uSpread, uFreq, uPhase;

  float sheet(float x, float v) {
    float d = v - 0.5;
    float f = x * uFreq * uCalm;
    float swing = uSwing * mix(0.55, 1.0, uCalm) * (1.0 + 0.4 * uEnergy);
    float width = uSpread * mix(0.6, 1.0, uCalm) * (0.6 + 0.4 * sin(f * 2.9 + uTime * 0.31 + uPhase * 2.3));
    return uCentre
      + swing * 0.62 * sin(f * 4.3 + uTime * 0.42 + uPhase)
      + swing * 0.38 * sin(f * 7.4 - uTime * 0.57 + uPhase * 1.7 + d * 1.5)
      + swing * 0.45 * sin(d * 4.4 + f * 3.1 + uTime * 0.5 + uPhase)
      + d * width;
  }

  // How far the silk comes toward the viewer. It only tilts the surface for the light to catch;
  // the outline on screen is sheet() alone.
  float depth(float x, float v) {
    float d = v - 0.5;
    float f = x * uFreq * uCalm;
    return uSwing * (0.9 * sin(f * 5.1 - uTime * 0.37 + uPhase * 1.3 + d * 5.0)
      + 0.45 * sin(f * 11.0 + uTime * 0.61 + uPhase + d * 2.6));
  }
`

const RIBBON_VERTEX = `
  attribute vec2 aPoint;
  uniform float uAspect;
  varying float vX, vV, vFold, vEdge, vWander, vBlend;
  varying vec3 vNormal, vThread;
  ${SHEET}

  // A point of the silk in a space where one unit is the screen's height, y pointing up.
  vec3 point(float x, float v) {
    return vec3(x * uAspect, -sheet(x, v), depth(x, v));
  }

  void main() {
    float x = aPoint.x;
    float v = aPoint.y;
    float y = sheet(x, v);
    // Where the height barely changes across the ribbon we are looking along the silk, edge on.
    float slope = (sheet(x, v + 0.02) - sheet(x, v - 0.02)) / 0.04;
    vFold = exp(-abs(slope) * 16.0);
    vEdge = pow(abs(v * 2.0 - 1.0), 14.0);
    vec3 along = point(x + 0.01, v) - point(x - 0.01, v);
    vec3 across = point(x, v + 0.02) - point(x, v - 0.02);
    vec3 normal = normalize(cross(across, along));
    vNormal = normal.z < 0.0 ? -normal : normal;
    vThread = normalize(along);
    vWander = sin(x * 9.0 + uTime * 0.23 + uPhase) * 1.6;
    vBlend = x + 0.12 * sin(uTime * 0.13 + uPhase);
    vX = x;
    vV = v;
    gl_Position = vec4(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
  }
`

const RIBBON_FRAGMENT = `
  precision mediump float;
  uniform vec3 uColour, uColour2, uHighlight;
  uniform float uAlpha, uBody, uSheen;
  varying float vX, vV, vFold, vEdge, vWander, vBlend;
  varying vec3 vNormal, vThread;

  void main() {
    float fade = smoothstep(0.0, 0.16, vX) * (1.0 - smoothstep(0.84, 1.0, vX));
    vec3 normal = normalize(vNormal);
    vec3 thread = normalize(vThread);
    // Light from above and a little to the left; the viewer looks straight on.
    vec3 halfway = normalize(vec3(-0.3, 0.62, 0.72) + vec3(0.0, 0.0, 1.0));
    // Silk shines in bands that lie across its threads (Kajiya and Kay), with a second, softer
    // band shifted a little, which gives the double sheen of woven cloth.
    float t1 = dot(normalize(thread + normal * 0.12), halfway);
    float t2 = dot(normalize(thread - normal * 0.22), halfway);
    float lit = max(dot(normal, halfway), 0.0);
    float sheen = (pow(max(1.0 - t1 * t1, 0.0), 40.0) + 0.5 * pow(max(1.0 - t2 * t2, 0.0), 12.0)) * lit * lit;
    float rim = pow(1.0 - clamp(normal.z, 0.0, 1.0), 2.0);
    // Threads along the ribbon, fading where it is seen edge on and they would crowd together.
    float threads = sin(vV * 150.0 + vWander) * 0.6 + sin(vV * 61.0 - vWander * 1.7) * 0.4;
    threads = 1.0 + 0.2 * threads * (1.0 - vFold) * uSheen;
    float soft = smoothstep(0.0, 0.07, vV) * (1.0 - smoothstep(0.93, 1.0, vV));

    float alpha = uAlpha * fade * threads * (
      soft * (uBody * (0.55 + 0.6 * lit) + 1.05 * sheen * uSheen + 0.9 * rim)
      + 1.1 * vFold + 0.7 * vEdge);
    vec3 colour = mix(uColour, uColour2, smoothstep(0.15, 0.9, vBlend));
    colour = mix(colour, uHighlight, clamp(vFold * 0.45 + sheen * 0.3 * uSheen, 0.0, 0.7));
    gl_FragColor = vec4(colour * alpha, alpha);
  }
`

const MOTE_VERTEX = `
  attribute vec4 aMote; // x, y, depth, phase
  uniform float uScroll, uRatio;
  varying float vAlpha;
  ${SHEET}

  void main() {
    float x = fract(aMote.x + uTime * (0.003 + 0.009 * aMote.z));
    // Two in five travel with the first ribbon, the rest fill the sky and slide past on scroll.
    float near = step(aMote.w, 0.4);
    float free = fract(aMote.y - uScroll * (0.00005 + 0.0002 * aMote.z));
    float along = sheet(x, 0.5) + (aMote.y - 0.5) * 0.24 + 0.012 * sin(uTime * 0.8 + aMote.w * 40.0);
    float y = mix(free, along, near);
    float twinkle = 0.5 + 0.5 * sin(uTime * (0.8 + aMote.z) + aMote.w * 60.0);
    vAlpha = (0.12 + 0.5 * twinkle * twinkle) * (0.5 + 0.5 * aMote.z) * (1.0 + 0.8 * uEnergy);
    gl_PointSize = (1.6 + 3.2 * aMote.z * aMote.z + 2.0 * uEnergy * aMote.z) * uRatio;
    gl_Position = vec4(x * 2.0 - 1.0, 1.0 - y * 2.0, 0.0, 1.0);
  }
`

const MOTE_FRAGMENT = `
  precision mediump float;
  uniform vec3 uHighlight;
  uniform float uLevel;
  varying float vAlpha;

  void main() {
    float glow = 1.0 - smoothstep(0.05, 0.5, length(gl_PointCoord - 0.5));
    float alpha = min(vAlpha * glow * uLevel, 1.0);
    gl_FragColor = vec4(uHighlight * alpha, alpha);
  }
`

type Ribbon = {
  centre: number
  swing: number
  spread: number
  freq: number
  speed: number
  phase: number
  alpha: number
}

const RIBBONS: Ribbon[] = [
  // Far off and faint, higher up the screen, for depth.
  { centre: 0.3, swing: 0.07, spread: 0.3, freq: 0.55, speed: 0.4, phase: 1.2, alpha: 0.022 },
  { centre: 0.71, swing: 0.085, spread: 0.17, freq: 1.0, speed: 1.0, phase: 0.0, alpha: 0.075 },
  { centre: 0.76, swing: 0.105, spread: 0.11, freq: 1.25, speed: -0.8, phase: 2.4, alpha: 0.05 },
  { centre: 0.73, swing: 0.12, spread: 0.24, freq: 0.7, speed: 0.6, phase: 4.4, alpha: 0.052 },
]

const COLUMNS = 150
const ROWS = 30
const IDLE_FRAME_MS = 1000 / 40
const MOOD_CHECK_MS = 10 * 60 * 1000

function link(gl: WebGLRenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram()!
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('SpaceWaves:', gl.getProgramInfoLog(program))
    return null
  }
  const uniforms = new Map<string, WebGLUniformLocation | null>()
  const uniform = (name: string) => {
    if (!uniforms.has(name)) uniforms.set(name, gl.getUniformLocation(program, name))
    return uniforms.get(name)!
  }
  return { program, uniform }
}

// One grid of points across and along a ribbon, listed triangle by triangle.
function grid() {
  const points: number[] = []
  for (let row = 0; row < ROWS; row++) {
    for (let column = 0; column < COLUMNS; column++) {
      const left = column / COLUMNS
      const right = (column + 1) / COLUMNS
      const top = row / ROWS
      const bottom = (row + 1) / ROWS
      points.push(left, top, right, top, left, bottom, left, bottom, right, top, right, bottom)
    }
  }
  return new Float32Array(points)
}

export default function SpaceWaves() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reading = usePathname().startsWith('/blog') // long text with no card behind it

  useEffect(() => {
    const canvas = canvasRef.current
    const gl = canvas?.getContext('webgl', { antialias: true, powerPreference: 'low-power' })
    if (!canvas || !gl) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let scene: ReturnType<typeof build> = null
    let ratio = 1
    let calm = 1 // below 1 on narrow screens, where the same waves would look steep and busy
    let moteCount = 0
    let frame = 0
    let last = 0
    let flow = 20 // start part-way in, so the first frame already looks settled
    let energy = 0 // 0 at rest, up to 1 while scrolling fast
    let scroll = window.scrollY
    let mood = waveMood(new Date(), window.location.search)

    function build() {
      const ribbon = link(gl!, RIBBON_VERTEX, RIBBON_FRAGMENT)
      const mote = link(gl!, MOTE_VERTEX, MOTE_FRAGMENT)
      if (!ribbon || !mote) return null

      const sheet = gl!.createBuffer()!
      gl!.bindBuffer(gl!.ARRAY_BUFFER, sheet)
      const points = grid()
      gl!.bufferData(gl!.ARRAY_BUFFER, points, gl!.STATIC_DRAW)

      const motes = gl!.createBuffer()!
      gl!.bindBuffer(gl!.ARRAY_BUFFER, motes)
      gl!.bufferData(gl!.ARRAY_BUFFER, Float32Array.from({ length: 180 * 4 }, Math.random), gl!.STATIC_DRAW)

      // Light adds to light, as on a dark screen.
      gl!.enable(gl!.BLEND)
      gl!.blendFunc(gl!.ONE, gl!.ONE)
      return { ribbon, mote, sheet, motes, vertices: points.length / 2 }
    }

    const shape = (uniform: (name: string) => WebGLUniformLocation | null, ribbon: Ribbon, index: number) => {
      // Scrolling slowly lifts and lowers each ribbon by its own amount.
      const drift = 0.07 * Math.sin(scroll * 0.0013 + index * 1.9)
      gl.uniform1f(uniform('uTime'), flow * ribbon.speed)
      gl.uniform1f(uniform('uCalm'), calm)
      gl.uniform1f(uniform('uEnergy'), energy)
      gl.uniform1f(uniform('uCentre'), ribbon.centre + drift)
      gl.uniform1f(uniform('uSwing'), ribbon.swing)
      gl.uniform1f(uniform('uSpread'), ribbon.spread)
      gl.uniform1f(uniform('uFreq'), ribbon.freq)
      gl.uniform1f(uniform('uPhase'), ribbon.phase)
    }

    const draw = () => {
      if (!scene) return
      const { ribbon, mote, sheet, motes, vertices } = scene
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)

      // Past the first screen there is text to read, so the silk steps back.
      const past = Math.min(1, Math.max(0, scroll / window.innerHeight))
      const quiet = 1 - 0.4 * past * past * (3 - 2 * past)

      gl.useProgram(ribbon.program)
      gl.bindBuffer(gl.ARRAY_BUFFER, sheet)
      const point = gl.getAttribLocation(ribbon.program, 'aPoint')
      gl.enableVertexAttribArray(point)
      gl.vertexAttribPointer(point, 2, gl.FLOAT, false, 0, 0)
      RIBBONS.forEach((item, index) => {
        shape(ribbon.uniform, item, index)
        gl.uniform3fv(ribbon.uniform('uColour'), mood.ribbons[index % 3])
        gl.uniform3fv(ribbon.uniform('uColour2'), mood.ribbons[(index + 2) % 3])
        gl.uniform3fv(ribbon.uniform('uHighlight'), mood.highlight)
        gl.uniform1f(ribbon.uniform('uAlpha'), item.alpha * mood.level * quiet * (1 + 0.35 * energy))
        gl.uniform1f(ribbon.uniform('uSheen'), mood.sheen)
        gl.uniform1f(ribbon.uniform('uAspect'), canvas.width / canvas.height)
        gl.uniform1f(ribbon.uniform('uBody'), mood.body)
        gl.drawArrays(gl.TRIANGLES, 0, vertices)
      })

      gl.useProgram(mote.program)
      gl.bindBuffer(gl.ARRAY_BUFFER, motes)
      const speck = gl.getAttribLocation(mote.program, 'aMote')
      gl.enableVertexAttribArray(speck)
      gl.vertexAttribPointer(speck, 4, gl.FLOAT, false, 0, 0)
      shape(mote.uniform, RIBBONS[1], 1)
      gl.uniform1f(mote.uniform('uScroll'), scroll)
      gl.uniform1f(mote.uniform('uRatio'), ratio)
      gl.uniform3fv(mote.uniform('uHighlight'), mood.highlight)
      gl.uniform1f(mote.uniform('uLevel'), mood.motes)
      gl.drawArrays(gl.POINTS, 0, moteCount)
    }

    const resize = () => {
      ratio = Math.min(window.devicePixelRatio || 1, 1.5)
      const width = canvas.clientWidth
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(canvas.clientHeight * ratio)
      calm = Math.max(0.45, Math.min(1, width / 1100))
      moteCount = Math.min(180, Math.round(width / 8))
      draw()
    }

    // The glow behind the canvas is plain CSS, so it gets the month's colour too.
    const refreshMood = () => {
      mood = waveMood(new Date(), window.location.search, document.documentElement.dataset.theme === 'light')
      canvas.parentElement?.style.setProperty('--wave-glow-top', mood.glowTop)
      canvas.parentElement?.style.setProperty('--wave-glow-bottom', mood.glowBottom)
      draw()
    }

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      const elapsed = now - last
      // Full frame rate while the page is moving, a gentler one at rest.
      const moving = Math.abs(window.scrollY - scroll) > 1 || energy > 0.04
      if (!moving && elapsed < IDLE_FRAME_MS - 1) return
      const seconds = Math.min(elapsed, 100) / 1000
      last = now

      // A jump of several screens (a new page, a restored position) is not scrolling.
      if (Math.abs(window.scrollY - scroll) > window.innerHeight * 3) scroll = window.scrollY
      const previous = scroll
      scroll += (window.scrollY - scroll) * (1 - Math.exp(-seconds * 7))
      const speed = seconds > 0 ? Math.abs(scroll - previous) / seconds : 0
      energy += (Math.min(speed / 1400, 1) - energy) * (1 - Math.exp(-seconds * 3.5))
      const push = Math.max(-2 * seconds, Math.min(2 * seconds, (scroll - previous) * 0.0022))
      flow += seconds * (1 + 0.8 * energy) + push
      draw()
    }

    const stop = () => cancelAnimationFrame(frame)
    const start = () => {
      stop()
      if (reducedMotion.matches || document.hidden) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }

    const lost = (event: Event) => {
      event.preventDefault()
      stop()
      scene = null
    }
    const restored = () => {
      scene = build()
      resize()
      start()
    }

    scene = build()
    resize()
    refreshMood()
    start()
    const moodTimer = window.setInterval(refreshMood, MOOD_CHECK_MS)
    const themeWatcher = new MutationObserver(refreshMood)
    themeWatcher.observe(document.documentElement, { attributeFilter: ['data-theme'] })
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', start)
    reducedMotion.addEventListener('change', start)
    canvas.addEventListener('webglcontextlost', lost)
    canvas.addEventListener('webglcontextrestored', restored)
    return () => {
      stop()
      window.clearInterval(moodTimer)
      themeWatcher.disconnect()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', start)
      reducedMotion.removeEventListener('change', start)
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', restored)
      if (scene) {
        gl.deleteBuffer(scene.sheet)
        gl.deleteBuffer(scene.motes)
        gl.deleteProgram(scene.ribbon.program)
        gl.deleteProgram(scene.mote.program)
      }
    }
  }, [])

  return (
    <div aria-hidden className="space-waves pointer-events-none fixed left-0 top-0 -z-10 w-full print:hidden">
      <canvas ref={canvasRef} className={`h-full w-full ${reading ? 'opacity-50' : ''}`} />
    </div>
  )
}
