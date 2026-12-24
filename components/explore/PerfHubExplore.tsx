'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import { links } from '@/components/ui'
import type { Mode, Pace, PartId } from './XrayScene'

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
const GPU_PARTS: PartId[] = ['gpu', 'vram', 'pcb', 'heatsink', 'shroud', 'backplate']
const CPU_PARTS: PartId[] = ['cpuDie', 'cpuLid', 'cpuBoard']
const ALL_PARTS: PartId[] = [...GPU_PARTS, ...CPU_PARTS]
const PARTS_IN: Record<Mode, PartId[]> = { both: ['gpu', 'cpuDie', 'vram', 'heatsink', 'shroud', 'pcb', 'backplate', 'cpuLid', 'cpuBoard'], gpu: GPU_PARTS, cpu: CPU_PARTS }
const MODES: Mode[] = ['both', 'gpu', 'cpu']

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

// Fades the edges of the picture, and fades it away under the text that covers its right side.
function fade(inset: number): CSSProperties {
  const image = `linear-gradient(to right, black calc(100% - ${inset + 90}px), transparent calc(100% - ${inset - 50}px)), linear-gradient(to bottom, transparent, black 7%, black 93%, transparent)`
  return { maskImage: image, WebkitMaskImage: image, maskComposite: 'intersect', WebkitMaskComposite: 'source-in' }
}

export default function PerfHubExplore() {
  const { t } = useLanguage()
  const e = t.explore
  const [explode, setExplode] = useState(0)
  const [selected, setSelected] = useState<PartId | null>(null)
  const [mode, setMode] = useState<Mode>('both')
  const stage = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLElement>(null)
  // How much of the picture the text on the right covers, so the camera can frame the rest.
  const [inset, setInset] = useState(0)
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

  useEffect(() => {
    const box = stage.current
    const side = panel.current
    if (!box || !side) return
    const measure = () => {
      const over = getComputedStyle(side).position === 'absolute'
      setInset(over ? Math.round(box.getBoundingClientRect().right - side.getBoundingClientRect().left) : 0)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    return () => observer.disconnect()
  }, [])

  const names = Object.fromEntries(ALL_PARTS.map(id => [id, e.parts[id].name])) as Record<PartId, string>
  const gpuTime = GPU_TIME[resolution]
  const pace: Pace = gpuTime >= CPU_TIME ? 'gpu' : 'cpu'
  const slowest = Math.max(gpuTime, CPU_TIME)
  const info = selected ? (e.parts[selected] as { what: string; role?: string }) : null
  const modelled = selected !== null && MODELLED.includes(selected)
  const visibleParts = PARTS_IN[mode]
  const modeInfo = e.modes[mode]

  const chooseMode = (next: Mode, scroll = false) => {
    setMode(next)
    // A part that is no longer on screen cannot stay selected.
    setSelected(current => (current && PARTS_IN[next].includes(current) ? current : null))
    if (scroll) stage.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' })
  }

  // The hardware sits straight on the page: no box around it, the full width of the window.
  // On wide screens the controls and the text lie over the picture; on a phone they follow it.
  const edge = 'lg:absolute lg:z-10 lg:mx-0 lg:p-0'

  return (
    <section className="halo font-geist px-4 pb-24 pt-24 sm:px-6 lg:pt-20">
      <div className="mx-auto max-w-6xl">
        <a href="/#projects" className="font-geist-mono mb-2 inline-block text-xs text-zinc-400 hover:text-cyan-200">
          ← {e.back}
        </a>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-50">{e.title}</h1>
        <p className="mb-4 mt-2 max-w-4xl text-sm leading-relaxed text-zinc-400">{e.subtitle}</p>
      </div>

      <div ref={stage} className="relative -mx-4 scroll-mt-20 sm:-mx-6 lg:h-[calc(100svh-13.5rem)] lg:max-h-[56.25rem] lg:min-h-[31.25rem]">
        <div
          className={`mx-auto flex max-w-6xl flex-wrap gap-2 px-4 pb-2 sm:px-6 lg:left-[max(1.5rem,calc(50%-36rem))] lg:top-0 ${edge}`}
          role="group"
          aria-label={e.modeLabel}
        >
          {MODES.map(m => (
            <button
              key={m}
              type="button"
              onClick={() => chooseMode(m)}
              aria-pressed={mode === m}
              className={`font-geist-mono rounded-md border px-3 py-1.5 text-xs backdrop-blur-md transition-colors ${
                mode === m ? 'border-cyan-300/60 bg-cyan-300/10 text-cyan-200' : 'border-white/10 text-zinc-300 hover:border-white/25'
              }`}
            >
              {e.modes[m].tab}
            </button>
          ))}
        </div>

        <div
          className="h-[52svh] sm:h-[min(33.75rem,80svh)] lg:absolute lg:inset-0 lg:h-auto"
          style={inset ? fade(inset) : undefined}
          aria-label={e.canvasLabel}
          role="group"
        >
          {webgl === false ? (
            <p className="flex h-full items-center justify-center px-6 text-center text-sm text-zinc-400">{e.noWebgl}</p>
          ) : webgl ? (
            <XrayScene explode={explode} selected={selected} onSelect={setSelected} pace={pace} mode={mode} reduced={reduced} names={names} inset={inset} />
          ) : (
            <Loading />
          )}
        </div>

        <div className={`mx-auto flex max-w-6xl items-center gap-4 px-4 py-3 sm:px-6 lg:bottom-0 lg:left-[max(1.5rem,calc(50%-36rem))] lg:w-[38rem] ${edge}`}>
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

        {/* On a phone the details are further down, so say what the picked part does right here */}
        {selected && info && (
          <div className="px-4 pb-2 sm:px-6 lg:hidden">
            <p className="text-sm font-medium text-zinc-50">{names[selected]}</p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-300">{info.what}</p>
          </div>
        )}

        <aside
          ref={panel}
          className={`mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:bottom-0 lg:right-[max(1.5rem,calc(50%-36rem))] lg:top-0 lg:w-[20rem] lg:overflow-y-auto ${edge}`}
        >
          <h3 className="text-sm font-medium text-zinc-50">{modeInfo.title}</h3>
          <p className={`mt-2 text-sm leading-relaxed text-zinc-400 ${selected ? 'lg:hidden' : ''}`}>{modeInfo.blurb}</p>
          <h3 className="font-geist-mono mb-3 mt-5 text-xs text-zinc-400">{e.partsTitle}</h3>
          <ul className="flex flex-wrap gap-2">
            {visibleParts.map(id => (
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
          <div className="mt-5 border-t border-white/[0.08] pt-4" aria-live="polite">
            {selected && info ? (
              <>
                <p className="text-sm font-medium text-zinc-50">{names[selected]}</p>
                <p className="font-geist-mono mt-3 text-[0.6875rem] text-zinc-400">{e.whatTitle}</p>
                <p className="mt-1 text-sm leading-relaxed text-zinc-300">{info.what}</p>
                <p className={`font-geist-mono mt-3 text-[0.6875rem] ${modelled ? 'text-emerald-300' : 'text-zinc-400'}`}>
                  {e.perfhubTitle} · {modelled ? e.modelled : e.notModelled}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-zinc-400">{info.role ?? e.notModelledText}</p>
              </>
            ) : (
              <p className="text-sm text-zinc-400">{e.pick}</p>
            )}
          </div>
        </aside>
      </div>

      <div className="mx-auto max-w-6xl">
        <div className="surface mt-12 grid gap-x-10 rounded-2xl border border-white/[0.08] p-5 lg:grid-cols-2">
          <div>
            <h3 className="text-sm font-medium text-zinc-50">{e.paceTitle}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{e.paceText}</p>
          </div>
          <div>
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
        </div>

        <div className="mt-16">
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">{e.compare.title}</h2>
          <p className="mt-2 text-sm text-zinc-400">{e.compare.subtitle}</p>
          <div className="surface mt-6 overflow-hidden rounded-2xl border border-white/[0.08]">
            <div className="grid grid-cols-[5rem_1fr_1fr] text-sm sm:grid-cols-[10rem_1fr_1fr]">
              <div className="border-b border-white/[0.08] p-4" />
              <div className="font-geist-mono border-b border-l border-white/[0.08] p-4 text-xs text-cyan-200">{e.cpu}</div>
              <div className="font-geist-mono border-b border-l border-white/[0.08] p-4 text-xs text-cyan-200">{e.gpu}</div>
              {e.compare.rows.map(([label, cpu, gpu], i) => {
                const last = i === e.compare.rows.length - 1
                const edge = last ? '' : 'border-b '
                return (
                  <div key={label} className="contents">
                    <div className={`${edge}border-white/[0.08] p-4 text-xs text-zinc-400`}>{label}</div>
                    <div className={`${edge}border-l border-white/[0.08] p-4 leading-relaxed text-zinc-300`}>{cpu}</div>
                    <div className={`${edge}border-l border-white/[0.08] p-4 leading-relaxed text-zinc-300`}>{gpu}</div>
                  </div>
                )
              })}
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => chooseMode('cpu', true)}
              className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-zinc-100 transition-colors hover:border-white/25 hover:bg-white/[0.06]"
            >
              {e.compare.cpuOpen}
            </button>
            <button
              type="button"
              onClick={() => chooseMode('gpu', true)}
              className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-zinc-100 transition-colors hover:border-white/25 hover:bg-white/[0.06]"
            >
              {e.compare.gpuOpen}
            </button>
          </div>
          <div className="surface mt-6 rounded-2xl border border-white/[0.08] p-5">
            <h3 className="text-sm font-medium text-zinc-50">{e.compare.togetherTitle}</h3>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-400">{e.compare.togetherText}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
