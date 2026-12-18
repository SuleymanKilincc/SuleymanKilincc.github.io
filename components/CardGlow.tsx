'use client'

import { useEffect } from 'react'

// A soft light follows the mouse over the cards. The cards only read where the pointer is
// (--mx, --my, --glow); the drawing is in globals.css. Mouse and pen only: a finger has no
// hover, and anyone who asked for less motion gets none.
const REACH = 280

export default function CardGlow() {
  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!fine.matches || calm.matches) return

    let x = 0
    let y = 0
    let inside = false
    let frame = 0

    const paint = () => {
      frame = 0
      const cards = Array.from(document.querySelectorAll<HTMLElement>('.surface'))
      // Read every position first, then write, so the page is laid out once.
      const reads = cards.map(card => card.getBoundingClientRect())
      cards.forEach((card, i) => {
        const r = reads[i]
        const dx = Math.max(r.left - x, 0, x - r.right)
        const dy = Math.max(r.top - y, 0, y - r.bottom)
        const glow = inside ? Math.max(0, 1 - Math.hypot(dx, dy) / REACH) : 0
        const was = card.dataset.glow
        if (glow === 0 && was === '0') return
        card.dataset.glow = glow === 0 ? '0' : '1'
        card.style.setProperty('--mx', `${Math.round(x - r.left)}px`)
        card.style.setProperty('--my', `${Math.round(y - r.top)}px`)
        card.style.setProperty('--glow', glow.toFixed(2))
      })
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(paint)
    }
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      x = event.clientX
      y = event.clientY
      inside = true
      queue()
    }
    const leave = () => {
      inside = false
      queue()
    }

    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('scroll', queue, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('scroll', queue)
      document.documentElement.removeEventListener('pointerleave', leave)
      if (frame) cancelAnimationFrame(frame)
      document.querySelectorAll<HTMLElement>('.surface').forEach(card => {
        card.style.removeProperty('--glow')
        delete card.dataset.glow
      })
    }
  }, [])

  return null
}
