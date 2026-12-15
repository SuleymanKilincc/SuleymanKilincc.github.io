'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import { SectionHeading, links } from '@/components/ui'
import type { Pace, PartId } from './XrayScene'

function Loading() {
  const { t } = useLanguage()
  return <p className="font-geist-mono flex h-full items-center justify-center text-xs text-zinc-400">{t.explore.loading}</p>
}

// three.js only loads on this page, and only in the browser.
const XrayScene = dynamic(() => import('./XrayScene'), { ssr: false, loading: () => <Loading /> })

type Resolution = '1080p' | '1440p' | '4K'

// Relative frame time per component. The CPU does not care about resolution; the GPU does.
// Only the shape of the idea is shown here, so there are no numbers on screen.
const CPU_TIME = 1
const GPU_TIME: Record<Resolution, number> = { '1080p': 0.6, '1440p': 1.15, '4K': 2.2 }

const MODELLED: PartId[] = ['gpu', 'cpuDie', 'vram']
const ALL_PARTS: PartId[] = ['gpu', 'cpuDie', 'vram', 'heatsink', 'shroud', 'pcb', 'backplate', 'cpuLid', 'cpuBoard']

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

export default function PerfHubExplore() {
  const { t } = useLanguage()
  const e = t.explore
  const [explode, setExplode] = useState(0)
  const [selected, setSelected] = useState<PartId | null>(null)
  const [resolution, setResolution] = useState<Resolution>('1440p')
  const [reduced, setReduced] = useState(false)
  const [webgl, setWebgl] = useState<boolean | null>(null)

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setReduced(prefersReduced)
    setWebgl(hasWebGL())
    // Start together, then ease apart so the first thing seen is the whole machine.
    if (prefersReduced) {
      setExplode(0.65)
      return
    }
    let frame = 0
    const start = performance.now() + 700
    const step = (now: number) => {
      const progress = Math.min(Math.max((now - start) / 1600, 0), 1)
      setExplode(0.65 * (1 - Math.pow(1 - progress, 3)))
      if (progress < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [])

  const names = Object.fromEntries(ALL_PARTS.map(id => [id, e.parts[id].name])) as Record<PartId, string>
  const gpuTime = GPU_TIME[resolution]
  const pace: Pace = gpuTime >= CPU_TIME ? 'gpu' : 'cpu'
  const slowest = Math.max(gpuTime, CPU_TIME)
  const role = selected ? (e.parts[selected] as { role?: string }).role : undefined
  const modelled = selected !== null && MODELLED.includes(selected)

  return (
    <section className="halo font-geist px-4 pb-24 pt-28 sm:px-6 sm:pt-36">
      <div className="mx-auto max-w-6xl">
        <a href="/#projects" className="font-geist-mono mb-6 inline-block text-xs text-zinc-400 hover:text-cyan-200">
          ← {e.back}
        </a>
        <SectionHeading title={e.title} subtitle={e.subtitle} />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="surface flex flex-col overflow-hidden rounded-2xl border border-white/[0.08]">
            <div className="min-h-[400px] flex-1 sm:min-h-[540px]" aria-label={e.canvasLabel} role="group">
              {webgl === false ? (
                <p className="flex h-full items-center justify-center px-6 text-center text-sm text-zinc-400">{e.noWebgl}</p>
              ) : webgl ? (
                <XrayScene explode={explode} selected={selected} onSelect={setSelected} pace={pace} reduced={reduced} names={names} />
              ) : (
                <Loading />
              )}
            </div>
            <div className="flex items-center gap-4 border-t border-white/[0.08] px-5 py-4">
              <label htmlFor="explode" className="font-geist-mono shrink-0 text-xs text-zinc-300">
                {e.explode}
              </label>
              <input
                id="explode"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={explode}
                onChange={event => setExplode(Number(event.target.value))}
                className="h-1 w-full cursor-pointer accent-cyan-300"
              />
              <span className="font-geist-mono hidden shrink-0 text-xs text-zinc-400 sm:block">{e.hint}</span>
            </div>
          </div>

          <aside className="flex flex-col gap-6">
            <div className="surface rounded-2xl border border-white/[0.08] p-5">
              <h3 className="font-geist-mono mb-3 text-xs text-zinc-400">{e.partsTitle}</h3>
              <ul className="flex flex-wrap gap-2">
                {ALL_PARTS.map(id => (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => setSelected(selected === id ? null : id)}
                      aria-pressed={selected === id}
                      className={`rounded-md border px-2.5 py-1 text-xs transition-colors ${
                        selected === id
                          ? 'border-cyan-300/60 bg-cyan-300/10 text-cyan-200'
                          : 'border-white/10 text-zinc-300 hover:border-white/25'
                      }`}
                    >
                      {names[id]}
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-5 min-h-[7.5rem] border-t border-white/[0.08] pt-4" aria-live="polite">
                {selected ? (
                  <>
                    <p className="text-sm font-medium text-zinc-50">{names[selected]}</p>
                    <p className={`font-geist-mono mt-1 text-[11px] ${modelled ? 'text-emerald-300' : 'text-zinc-400'}`}>
                      {modelled ? e.modelled : e.notModelled}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {role ?? e.notModelledText}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-zinc-400">{e.pick}</p>
                )}
              </div>
            </div>

            <div className="surface rounded-2xl border border-white/[0.08] p-5">
              <h3 className="text-sm font-medium text-zinc-50">{e.paceTitle}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{e.paceText}</p>
              <div className="mt-4 flex gap-2" role="group" aria-label={e.resolution}>
                {(Object.keys(GPU_TIME) as Resolution[]).map(r => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setResolution(r)}
                    aria-pressed={resolution === r}
                    className={`font-geist-mono rounded-md border px-3 py-1 text-xs transition-colors ${
                      resolution === r
                        ? 'border-cyan-300/60 bg-cyan-300/10 text-cyan-200'
                        : 'border-white/10 text-zinc-300 hover:border-white/25'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <div className="mt-4 space-y-2">
                {(
                  [
                    ['cpu', e.cpu, CPU_TIME],
                    ['gpu', e.gpu, gpuTime],
                  ] as const
                ).map(([key, label, time]) => (
                  <div key={key} className="flex items-center gap-3">
                    <span className="font-geist-mono w-20 shrink-0 text-xs text-zinc-300">{label}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.08]">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${pace === key ? 'bg-cyan-300' : 'bg-zinc-400/60'}`}
                        style={{ width: `${(time / slowest) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-sm font-medium text-cyan-200" aria-live="polite">
                {pace === 'cpu' ? e.paceCpu : e.paceGpu}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">{e.paceNote}</p>
              <a
                href={links.perfhubSite}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-block text-sm text-cyan-200 underline-offset-4 hover:underline"
              >
                {e.open} ↗
              </a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
