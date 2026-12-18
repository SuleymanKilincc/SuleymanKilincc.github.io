'use client'

import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useLanguage } from '@/contexts/LanguageContext'

const WORLDS = [
  { id: 'perfhub', href: '/explore/perfhub' },
  { id: 'halcyon', href: '/explore/halcyon' },
] as const

function Glyph({ id }: { id: (typeof WORLDS)[number]['id'] }) {
  return (
    <svg viewBox="0 0 48 48" className="h-12 w-12 text-cyan-300" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {id === 'perfhub' ? (
        <>
          <rect x="13" y="13" width="22" height="22" rx="3" />
          <rect x="19" y="19" width="10" height="10" rx="1.5" />
          <path d="M18 8v5M24 8v5M30 8v5M18 35v5M24 35v5M30 35v5M8 18h5M8 24h5M8 30h5M35 18h5M35 24h5M35 30h5" />
        </>
      ) : (
        <>
          <path d="M8 24v0M13 19v10M18 14v20M23 9v30M28 16v16M33 12v24M38 20v8" />
        </>
      )}
    </svg>
  )
}

// Asks which project's 3D page to enter. Choosing one hands over to the wormhole trip.
export default function WorldPicker({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (href: string, name: string) => void }) {
  const { t } = useLanguage()
  const w = t.worlds
  const first = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const before = document.activeElement as HTMLElement | null
    first.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      if (event.key !== 'Tab' || !panel.current) return
      // Keep Tab inside the window
      const stops = panel.current.querySelectorAll<HTMLElement>('button')
      const firstStop = stops[0]
      const lastStop = stops[stops.length - 1]
      if (event.shiftKey && document.activeElement === firstStop) {
        event.preventDefault()
        lastStop.focus()
      } else if (!event.shiftKey && document.activeElement === lastStop) {
        event.preventDefault()
        firstStop.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      before?.focus?.()
    }
  }, [open, onClose])

  if (!open || typeof document === 'undefined') return null

  return createPortal(
    <div className="font-geist fixed inset-0 z-[90] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="worlds-title">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div ref={panel} className="fade-up relative w-full max-w-2xl rounded-2xl border border-white/10 bg-page/90 p-6 backdrop-blur-xl sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="worlds-title" className="text-2xl font-semibold tracking-tight text-zinc-50">
              {w.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">{w.subtitle}</p>
          </div>
          <button type="button" onClick={onClose} aria-label={w.close} className="-mr-2 -mt-2 rounded-md p-2 text-zinc-400 hover:text-zinc-50">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {WORLDS.map(({ id, href }, i) => (
            <button
              key={id}
              ref={i === 0 ? first : undefined}
              type="button"
              onClick={() => onPick(href, w[id].name)}
              className="surface group flex flex-col rounded-2xl border border-white/10 p-5 text-left transition-colors hover:border-cyan-300/40"
            >
              <Glyph id={id} />
              <span className="font-geist-mono mt-4 text-xs text-cyan-200">{w[id].tag}</span>
              <span className="mt-1 text-lg font-medium text-zinc-50">{w[id].name}</span>
              <span className="mt-2 text-sm leading-relaxed text-zinc-400">{w[id].text}</span>
              <span className="font-geist-mono mt-4 text-xs text-zinc-300 transition-colors group-hover:text-cyan-200">{w.enter} →</span>
            </button>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  )
}
