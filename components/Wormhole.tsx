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
  angle: number
  depth: number
  speed: number
  weight: number
  hue: number
}

const clamp = (x: number) => Math.min(Math.max(x, 0), 1)
const smooth = (x: number) => {
  const t = clamp(x)
  return t * t * (3 - 2 * t)
}
const wrap = (x: number) => x - Math.floor(x)

function makeStars(count: number): Star[] {
  return Array.from({ length: count }, () => ({
    angle: Math.random() * Math.PI * 2,
    depth: Math.pow(Math.random(), 0.8),
    speed: 0.7 + Math.random() * 0.6,
    weight: 0.5 + Math.random(),
    // mostly cyan to violet, a few warm ones
    hue: Math.random() < 0.1 ? 38 : 180 + Math.random() * 90,
  }))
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

function drawIn(ctx: CanvasRenderingContext2D, w: number, h: number, stars: Star[], t: number) {
  const cx = w / 2
  const cy = h / 2
  const R = Math.hypot(cx, cy)
  ctx.clearRect(0, 0, w, h)
  ctx.globalCompositeOperation = 'source-over'
  ctx.fillStyle = `rgba(2,4,10,${smooth((t - 0.04) / 0.55) * 0.88})`
  ctx.fillRect(0, 0, w, h)

  // The hole: small at first, then it swallows the screen.
  let hole = R * 0.17 * smooth((t - 0.12) / 0.58)
  if (t > 0.72) hole = R * (0.17 + 1.25 * Math.pow(smooth((t - 0.72) / 0.28), 1.6))

  // Streaks of light spiralling in, getting longer and faster.
  const fade = smooth(t / 0.18)
  const travel = Math.pow(t, 2.1) * 16
  const swirl = 3.2 * smooth(t / 0.9)
  const length = 0.02 + 0.07 * t
  ctx.globalCompositeOperation = 'lighter'
  ctx.lineCap = 'round'
  for (const star of stars) {
    const z = wrap(star.depth - travel * star.speed)
    const z2 = Math.min(z + length * star.speed, 1)
    const r1 = (R * 0.025) / (z + 0.025)
    const r2 = (R * 0.025) / (z2 + 0.025)
    if (r1 < hole) continue
    const a1 = star.angle + swirl * (1 - Math.min(r1 / R, 1))
    const a2 = star.angle + swirl * (1 - Math.min(r2 / R, 1))
    // Faint and fine near the middle, bright and bold toward the edges, as if rushing past
    const near = Math.min(r1 / R, 1)
    ctx.strokeStyle = `hsla(${star.hue},90%,${68 + 18 * near}%,${(0.2 + 0.8 * near) * fade})`
    ctx.lineWidth = (0.4 + 2.6 * near) * star.weight
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(a2) * r2, cy + Math.sin(a2) * r2)
    ctx.lineTo(cx + Math.cos(a1) * r1, cy + Math.sin(a1) * r1)
    ctx.stroke()
  }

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
    if (!stars.current.length) stars.current = makeStars(Math.min(Math.max(Math.round((w * h) / 1500), 500), 1500))

    const total = phase === 'in' ? IN_MS : OUT_MS
    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const t = clamp((now - start) / total)
      if (phase === 'in') {
        drawIn(ctx, w, h, stars.current, t)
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
