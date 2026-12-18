'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

// The trip between the portfolio and a 3D page: the page is pulled into a black hole, and the
// new one comes out of the other side. Anything can start it with
//   window.dispatchEvent(new CustomEvent(WORMHOLE_EVENT, { detail: { href, label } }))
// It lives in the root layout, so it stays on screen while the next page loads.

export const WORMHOLE_EVENT = 'wormhole:go'

const IN_MS = 2100
const OUT_MS = 1200
// When the screen is dark enough to switch pages behind it
const PUSH_AT = 0.8

type Phase = 'idle' | 'in' | 'hold' | 'out'
interface Star {
  // distance from the middle as a share of the screen's half-diagonal, and the angle round it
  r: number
  a: number
  speed: number
  weight: number
  hue: number
  age: number
}

const clamp = (x: number) => Math.min(Math.max(x, 0), 1)
const smooth = (x: number) => {
  const t = clamp(x)
  return t * t * (3 - 2 * t)
}

function spawn(star: Star, outer: boolean) {
  star.r = outer ? 0.95 + Math.random() * 0.15 : 0.1 + 1.05 * Math.pow(Math.random(), 1.2)
  star.a = Math.random() * Math.PI * 2
  star.age = outer ? 0 : 1
}

function makeStars(count: number): Star[] {
  return Array.from({ length: count }, () => {
    const star: Star = {
      r: 0,
      a: 0,
      age: 1,
      speed: 0.75 + Math.random() * 0.5,
      weight: 0.6 + Math.random() * 0.9,
      // mostly cyan to violet, a few warm ones
      hue: Math.random() < 0.1 ? 38 : 180 + Math.random() * 90,
    }
    spawn(star, false)
    return star
  })
}

// A bright ring that turns, as the disc of gas around a black hole would.
function ring(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, width: number, turn: number, alpha: number) {
  if (radius < 2 || alpha <= 0) return
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const gradient =
    typeof ctx.createConicGradient === 'function'
      ? (() => {
          const g = ctx.createConicGradient(turn, cx, cy)
          g.addColorStop(0, `rgba(103,232,249,${0.95 * alpha})`)
          g.addColorStop(0.25, `rgba(129,140,248,${0.7 * alpha})`)
          g.addColorStop(0.5, `rgba(251,191,36,${0.9 * alpha})`)
          g.addColorStop(0.75, `rgba(129,140,248,${0.6 * alpha})`)
          g.addColorStop(1, `rgba(103,232,249,${0.95 * alpha})`)
          return g
        })()
      : `rgba(103,232,249,${0.9 * alpha})`
  ctx.strokeStyle = gradient
  ctx.lineWidth = width
  ctx.shadowColor = `rgba(103,232,249,${0.9 * alpha})`
  ctx.shadowBlur = width * 1.6
  ctx.beginPath()
  ctx.arc(cx, cy, radius, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
}

// Matter falling into the hole: every speck drifts inward while it swings round the middle, the
// nearer ones faster, so each leaves a long curved trail instead of a straight stroke. The trail is
// kept on its own canvas and dims a little every frame, which is what makes it look blurred.
function drawIn(
  ctx: CanvasRenderingContext2D,
  trail: CanvasRenderingContext2D,
  w: number,
  h: number,
  stars: Star[],
  t: number,
  dt: number,
) {
  const cx = w / 2
  const cy = h / 2
  const R = Math.hypot(cx, cy)
  const seconds = dt / 1000

  // The hole: small at first, then it swallows the screen.
  let hole = R * 0.17 * smooth((t - 0.12) / 0.58)
  if (t > 0.72) hole = R * (0.17 + 1.25 * Math.pow(smooth((t - 0.72) / 0.28), 1.6))

  // Everything eases into motion and never jerks: the pace follows a gentle curve.
  const pace = 0.5 + 0.5 * smooth(t / 0.55)

  trail.globalCompositeOperation = 'destination-out'
  trail.fillStyle = `rgba(0,0,0,${1 - Math.exp(-dt / 240)})`
  trail.fillRect(0, 0, w, h)
  trail.globalCompositeOperation = 'lighter'
  // flat ends: round ones overlap where one frame's piece meets the next and show as beads
  trail.lineCap = 'butt'
  const fade = smooth(t / 0.18)
  for (const star of stars) {
    const x0 = cx + Math.cos(star.a) * star.r * R
    const y0 = cy + Math.sin(star.a) * star.r * R
    star.r -= (0.2 + 0.32 * (1 - Math.min(star.r, 1))) * star.speed * pace * seconds
    star.a += (1.5 / (star.r * 3 + 0.35)) * star.speed * pace * seconds
    star.age += seconds / 0.45
    if (star.r * R < hole * 1.03 || star.r < 0.05) {
      // swallowed: new matter keeps arriving until the screen is about to go dark
      if (t < 0.7) spawn(star, true)
      else star.r = 9
      continue
    }
    if (star.r > 2) continue
    const x1 = cx + Math.cos(star.a) * star.r * R
    const y1 = cy + Math.sin(star.a) * star.r * R
    const near = Math.min(star.r, 1)
    const alpha = (0.28 + 0.72 * near) * fade * smooth(star.age)
    const colour = `hsla(${star.hue},90%,${72 + 14 * near}%,`
    const width = (0.6 + 1.5 * near) * star.weight
    trail.beginPath()
    trail.moveTo(x0, y0)
    trail.lineTo(x1, y1)
    trail.strokeStyle = `${colour}${alpha * 0.12})`
    trail.lineWidth = width * 4
    trail.stroke()
    trail.strokeStyle = `${colour}${alpha * 0.55})`
    trail.lineWidth = width
    trail.stroke()
  }

  ctx.clearRect(0, 0, w, h)
  ctx.globalCompositeOperation = 'source-over'
  ctx.fillStyle = `rgba(2,4,10,${smooth((t - 0.04) / 0.55) * 0.88})`
  ctx.fillRect(0, 0, w, h)
  ctx.globalCompositeOperation = 'lighter'
  ctx.drawImage(trail.canvas, 0, 0, w, h)

  if (hole > 1) {
    ring(ctx, cx, cy, hole * 1.1, hole * 0.28, t * 9, 1)
    ctx.globalCompositeOperation = 'source-over'
    ctx.fillStyle = '#000'
    ctx.beginPath()
    ctx.arc(cx, cy, hole, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'
    ctx.lineWidth = 1.5
    ctx.stroke()
  }
  if (t >= 0.999) {
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, w, h)
  }
}

// The way out: a bright ring opens in the black and widens until the new page is all there is.
function drawOut(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  const cx = w / 2
  const cy = h / 2
  const R = Math.hypot(cx, cy)
  ctx.clearRect(0, 0, w, h)
  ctx.globalCompositeOperation = 'source-over'
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, w, h)
  const hole = R * 1.3 * smooth(t)
  if (hole > 1) {
    const cut = ctx.createRadialGradient(cx, cy, 0, cx, cy, hole)
    cut.addColorStop(0, 'rgba(0,0,0,1)')
    cut.addColorStop(0.8, 'rgba(0,0,0,1)')
    cut.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.globalCompositeOperation = 'destination-out'
    ctx.fillStyle = cut
    ctx.fillRect(0, 0, w, h)
    ring(ctx, cx, cy, hole * 0.92, hole * 0.09 + 2, -t * 7, 1 - t)
  }
}

export default function Wormhole() {
  const router = useRouter()
  const canvas = useRef<HTMLCanvasElement>(null)
  const [phase, setPhase] = useState<Phase>('idle')
  const [label, setLabel] = useState('')
  const phaseRef = useRef<Phase>('idle')
  const target = useRef('')
  const pushed = useRef(false)
  const stars = useRef<Star[]>([])
  phaseRef.current = phase

  useEffect(() => {
    const go = (event: Event) => {
      const detail = (event as CustomEvent<{ href: string; label?: string }>).detail
      if (!detail?.href || phaseRef.current !== 'idle') return
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        router.push(detail.href)
        return
      }
      target.current = detail.href
      pushed.current = false
      setLabel(detail.label ?? '')
      router.prefetch(detail.href)
      setPhase('in')
    }
    window.addEventListener(WORMHOLE_EVENT, go)
    return () => window.removeEventListener(WORMHOLE_EVENT, go)
  }, [router])

  // Drawing: the trip in, then the way out
  useEffect(() => {
    if (phase !== 'in' && phase !== 'out') return
    const element = canvas.current
    const ctx = element?.getContext('2d')
    if (!element || !ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const w = window.innerWidth
    const h = window.innerHeight
    element.width = Math.round(w * dpr)
    element.height = Math.round(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    if (phase === 'in') stars.current = makeStars(Math.min(Math.max(Math.round((w * h) / 1800), 450), 1000))

    // The light left behind by the stars lives on its own canvas
    const layer = document.createElement('canvas')
    layer.width = element.width
    layer.height = element.height
    const trail = layer.getContext('2d')
    trail?.setTransform(dpr, 0, 0, dpr, 0, 0)

    const total = phase === 'in' ? IN_MS : OUT_MS
    const start = performance.now()
    let frame = 0
    let last = start
    const tick = (now: number) => {
      const t = clamp((now - start) / total)
      const dt = Math.min(now - last, 100)
      last = now
      if (phase === 'in' && trail) {
        drawIn(ctx, trail, w, h, stars.current, t, dt)
        if (t >= PUSH_AT && !pushed.current) {
          pushed.current = true
          router.push(target.current)
        }
      } else {
        drawOut(ctx, w, h, t)
      }
      if (t < 1) frame = requestAnimationFrame(tick)
      else setPhase(phase === 'in' ? 'hold' : 'idle')
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [phase, router])

  // Dark until the new page is there and its 3D scene has started, then open the way out.
  useEffect(() => {
    if (phase !== 'hold') return
    const path = target.current.split(/[?#]/)[0].replace(/\/$/, '')
    let waited = 0
    const timer = window.setInterval(() => {
      waited += 100
      const arrived = window.location.pathname.replace(/\/$/, '') === path
      const ready = Boolean(document.querySelector('canvas[data-engine]'))
      if ((arrived && (ready || waited > 3500)) || waited > 7000) {
        window.clearInterval(timer)
        window.setTimeout(() => setPhase('out'), 250)
      }
    }, 100)
    return () => window.clearInterval(timer)
  }, [phase])

  return (
    <>
      <div
        aria-hidden
        className={phase === 'idle' ? 'hidden' : `fixed inset-0 z-[100] ${phase === 'out' ? 'pointer-events-none' : ''}`}
      >
        <canvas ref={canvas} className="h-full w-full" />
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {phase === 'in' ? label : ''}
      </p>
    </>
  )
}
