'use client'

import dynamic from 'next/dynamic'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import { ArrowDownIcon, SectionHeading, links } from '@/components/ui'
import { STATIONS, TIMELINE, stationAt, type StationId } from './HalcyonScene'

function Loading() {
  const { t } = useLanguage()
  return <p className="font-geist-mono flex h-full items-center justify-center text-xs text-zinc-400">{t.explore.loading}</p>
}

const HalcyonScene = dynamic(() => import('./HalcyonScene'), { ssr: false, loading: () => <Loading /> })

const SPAN = TIMELINE.end - TIMELINE.start
const pct = (ms: number) => ((ms - TIMELINE.start) / SPAN) * 100

// Segments of the bar under the scene, in order.
const SEGMENTS = [
  { key: 'listening', from: TIMELINE.start, to: 0, colour: 'bg-cyan-300/40' },
  { key: 'silence', from: 0, to: TIMELINE.silenceEnd, colour: 'bg-zinc-400/40' },
  { key: 'stt', from: TIMELINE.silenceEnd, to: TIMELINE.sttEnd, colour: 'bg-cyan-300' },
  { key: 'token', from: TIMELINE.sttEnd, to: TIMELINE.firstToken, colour: 'bg-emerald-300' },
  { key: 'sentence', from: TIMELINE.firstToken, to: TIMELINE.firstAudio, colour: 'bg-emerald-300/50' },
  { key: 'speaking', from: TIMELINE.firstAudio, to: TIMELINE.end, colour: 'bg-amber-300' },
] as const

type PhaseKey = (typeof SEGMENTS)[number]['key']

function phaseAt(ms: number): PhaseKey {
  for (const segment of SEGMENTS) if (ms < segment.to) return segment.key
  return 'speaking'
}

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

export default function HalcyonExplore() {
  const { t } = useLanguage()
  const e = t.explore
  const h = e.halcyon
  const pipeline = t.featured.halcyon.pipeline
  const names = Object.fromEntries(STATIONS.map((id, i) => [id, pipeline[i].step])) as Record<StationId, string>

  const [selected, setSelected] = useState<StationId | null>(null)
  const [playing, setPlaying] = useState(false)
  const [started, setStarted] = useState(false)
  // The station the clock is at, so the phone's station buttons can follow the turn.
  const [current, setCurrent] = useState(0)
  const currentRef = useRef(0)
  const [slow, setSlow] = useState(false)
  const [interruptAt, setInterruptAt] = useState<number | null>(null)
  const [canInterrupt, setCanInterrupt] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [webgl, setWebgl] = useState<boolean | null>(null)

  // The clock lives in refs so the 3D scene and the bar can follow it every frame
  // without re-rendering the page.
  const timeRef = useRef<number>(TIMELINE.start)
  const interruptRef = useRef<number | null>(null)
  const playingRef = useRef(false)
  const slowRef = useRef(false)
  const allowedRef = useRef(false)
  const cursor = useRef<HTMLDivElement>(null)
  const readout = useRef<HTMLSpanElement>(null)
  const phase = useRef<HTMLSpanElement>(null)
  const phaseHelp = useRef<HTMLParagraphElement>(null)
  const phaseTexts = useRef(h.phaseText)
  phaseTexts.current = h.phaseText
  const phaseNames = useRef(h.phases)
  phaseNames.current = h.phases
  const doneText = useRef(h.done)
  doneText.current = h.done
  const idleText = useRef(h.idle)
  idleText.current = h.idle
  const interruptedText = useRef(h.interrupted)
  interruptedText.current = h.interrupted

  slowRef.current = slow

  const play = useCallback(() => {
    timeRef.current = TIMELINE.start
    interruptRef.current = null
    // Let the camera follow the turn again.
    setSelected(null)
    setInterruptAt(null)
    playingRef.current = true
    setPlaying(true)
    setStarted(true)
  }, [])

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setReduced(prefersReduced)
    const ok = hasWebGL()
    setWebgl(ok)
    if (!ok) return
    // Show a finished turn without moving if the visitor asked for less motion; otherwise play once.
    if (prefersReduced) {
      timeRef.current = TIMELINE.firstAudio + 300
      setStarted(true)
    } else {
      const timer = setTimeout(play, 900)
      return () => clearTimeout(timer)
    }
  }, [play])

  useEffect(() => {
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      const elapsed = now - last
      last = now
      if (playingRef.current) {
        timeRef.current += elapsed * (slowRef.current ? 0.25 : 1)
        if (timeRef.current >= TIMELINE.end + 150) {
          timeRef.current = TIMELINE.end + 150
          playingRef.current = false
          setPlaying(false)
        }
      }
      const ms = timeRef.current
      if (stationAt(ms) !== currentRef.current) {
        currentRef.current = stationAt(ms)
        setCurrent(currentRef.current)
      }
      const allowed = playingRef.current && interruptRef.current === null && ms >= TIMELINE.firstAudio
      if (allowed !== allowedRef.current) {
        allowedRef.current = allowed
        setCanInterrupt(allowed)
      }
      if (cursor.current) cursor.current.style.left = `${Math.min(Math.max(pct(ms), 0), 100)}%`
      if (readout.current) readout.current.textContent = `${ms >= 0 ? '+' : '−'}${(Math.abs(ms) / 1000).toFixed(2)} s`
      if (phase.current) {
        const idle = !playingRef.current && ms <= TIMELINE.start
        const done = !playingRef.current && ms > TIMELINE.end
        const stopped = interruptRef.current !== null && ms > interruptRef.current + 100
        phase.current.textContent = idle
          ? idleText.current
          : done
            ? doneText.current
            : stopped
              ? interruptedText.current
              : phaseNames.current[phaseAt(ms)]
        if (phaseHelp.current) phaseHelp.current.textContent = idle || done || stopped ? '' : phaseTexts.current[phaseAt(ms)]
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  const interrupt = () => {
    const ms = timeRef.current
    if (ms < TIMELINE.firstAudio || interruptRef.current !== null) return
    interruptRef.current = ms
    setInterruptAt(ms)
  }

  const index = selected ? STATIONS.indexOf(selected) : -1
  const note = selected ? (h.stationNotes as Record<string, string>)[selected] : undefined

  return (
    <section className="halo font-geist px-4 pb-24 pt-28 sm:px-6 sm:pt-36">
      <div className="mx-auto max-w-6xl">
        <a href="/#projects" className="font-geist-mono mb-6 inline-block text-xs text-zinc-400 hover:text-cyan-200">
          ← {e.back}
        </a>
        <SectionHeading title={h.title} subtitle={h.subtitle} />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="surface flex flex-col overflow-hidden rounded-2xl border border-white/[0.08]">
            <div className="min-h-[50svh] flex-1 sm:min-h-[min(460px,80svh)]" aria-label={h.canvasLabel} role="group">
              {webgl === false ? (
                <p className="flex h-full items-center justify-center px-6 text-center text-sm text-zinc-400">{e.noWebgl}</p>
              ) : webgl ? (
                <HalcyonScene timeRef={timeRef} interruptRef={interruptRef} selected={selected} onSelect={setSelected} names={names} counter={h.counter} reduced={reduced} />
              ) : (
                <Loading />
              )}
            </div>

            {/* On a phone the stations and what the picked one does sit right under the picture */}
            <div className="border-t border-white/[0.08] px-4 py-3 lg:hidden">
              <ul className="flex flex-wrap gap-1.5">
                {STATIONS.map((id, i) => (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => setSelected(selected === id ? null : id)}
                      aria-pressed={selected === id}
                      className={`rounded-md border px-2 py-1 text-[11px] transition-colors ${
                        (selected ? selected === id : current === i) ? 'border-cyan-300/60 bg-cyan-300/10 text-cyan-200' : 'border-white/10 text-zinc-300'
                      }`}
                    >
                      {names[id]}
                    </button>
                  </li>
                ))}
              </ul>
              {selected && <p className="mt-2 text-xs leading-relaxed text-zinc-300">{(h.stations as Record<string, string>)[selected]}</p>}
            </div>

            <div className="border-t border-white/[0.08] px-5 py-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={play}
                  className="rounded-lg bg-zinc-50 px-3.5 py-1.5 text-sm font-medium text-page transition-opacity hover:opacity-90"
                >
                  {started && !playing ? h.replay : h.play}
                </button>
                <button
                  type="button"
                  onClick={interrupt}
                  disabled={!canInterrupt}
                  className="rounded-lg border border-white/15 px-3.5 py-1.5 text-sm text-zinc-300 transition-colors enabled:hover:border-white/30 disabled:opacity-40"
                >
                  {h.interrupt}
                </button>
                <div className="font-geist-mono ml-auto flex gap-1 text-xs" role="group" aria-label="Speed">
                  {[
                    [false, h.speedNormal],
                    [true, h.speedSlow],
                  ].map(([value, label]) => (
                    <button
                      key={String(label)}
                      type="button"
                      onClick={() => setSlow(value as boolean)}
                      aria-pressed={slow === value}
                      className={`rounded-md border px-2.5 py-1 transition-colors ${
                        slow === value ? 'border-cyan-300/60 bg-cyan-300/10 text-cyan-200' : 'border-white/10 text-zinc-300 hover:border-white/25'
                      }`}
                    >
                      {label as string}
                    </button>
                  ))}
                </div>
              </div>

              <div className="font-geist-mono mt-4 flex items-baseline justify-between gap-3 text-xs">
                <span className="text-zinc-400">{h.timeTitle}</span>
                <span className="text-zinc-50" aria-live="off">
                  <span ref={readout} /> · <span ref={phase} className="text-cyan-200" />
                </span>
              </div>

              <p ref={phaseHelp} className="mt-1 min-h-[2.5rem] text-xs leading-relaxed text-zinc-400 sm:min-h-[1.25rem]" aria-live="off" />

              <div className="relative mt-2 h-3 w-full">
                <div className="absolute inset-0 flex overflow-hidden rounded-full">
                  {SEGMENTS.map(segment => (
                    <div key={segment.key} className={segment.colour} style={{ width: `${pct(segment.to) - pct(segment.from)}%` }} />
                  ))}
                </div>
                {/* The measured range for first sound */}
                <div
                  className="absolute -inset-y-1 rounded-md border border-dashed border-zinc-50/70"
                  style={{ left: `${pct(1100)}%`, width: `${pct(1600) - pct(1100)}%` }}
                  title={h.measured}
                />
                {/* The model keeps writing while the first sentence is spoken */}
                <div
                  className="absolute left-0 top-[18px] h-1 rounded-full bg-emerald-300/45"
                  style={{ left: `${pct(TIMELINE.firstToken)}%`, width: `${pct(TIMELINE.writingEnd) - pct(TIMELINE.firstToken)}%` }}
                />
                {interruptAt !== null && <div className="absolute -inset-y-1.5 w-0.5 bg-rose-400" style={{ left: `${pct(interruptAt)}%` }} />}
                <div ref={cursor} className="absolute -inset-y-2 w-0.5 rounded-full bg-zinc-50 shadow-[0_0_6px_rgba(255,255,255,0.8)]" style={{ left: '0%' }} />
                {/* 0 = the moment the speaker stops */}
                <div className="font-geist-mono absolute top-6 -translate-x-1/2 text-[10px] text-zinc-400" style={{ left: `${pct(0)}%` }}>
                  0
                </div>
              </div>
              <p className="font-geist-mono mt-9 text-[11px] text-zinc-300">▭ {h.measured}</p>

              <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-xs text-zinc-400 sm:grid-cols-2">
                {SEGMENTS.map(segment => (
                  <li key={segment.key} className="flex items-center gap-2">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${segment.colour}`} />
                    {h.legend[segment.key]}
                  </li>
                ))}
                <li className="flex items-center gap-2 sm:col-span-2">
                  <span className="h-1 w-3 shrink-0 rounded-full bg-emerald-300/45" />
                  {h.writing}
                </li>
              </ul>
              <p className="mt-3 text-xs leading-relaxed text-zinc-400">{h.note}</p>
            </div>
          </div>

          <aside className="flex flex-col gap-6">
            <div className="surface rounded-2xl border border-white/[0.08] p-5">
              <ul className="flex flex-wrap gap-2">
                {STATIONS.map(id => (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => setSelected(selected === id ? null : id)}
                      aria-pressed={selected === id}
                      className={`rounded-md border px-2.5 py-1 text-xs transition-colors ${
                        selected === id ? 'border-cyan-300/60 bg-cyan-300/10 text-cyan-200' : 'border-white/10 text-zinc-300 hover:border-white/25'
                      }`}
                    >
                      {names[id]}
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-5 min-h-[9rem] border-t border-white/[0.08] pt-4" aria-live="polite">
                {selected ? (
                  <>
                    <p className="text-sm font-medium text-zinc-50">{names[selected]}</p>
                    <p className="font-geist-mono mt-1 text-[11px] text-emerald-300">{pipeline[index].detail}</p>
                    <p className="font-geist-mono mt-3 text-[11px] text-zinc-400">{h.whatTitle}</p>
                    <p className="mt-1 text-sm leading-relaxed text-zinc-300">{(h.stations as Record<string, string>)[selected]}</p>
                    {note && (
                      <>
                        <p className="font-geist-mono mt-3 text-[11px] text-zinc-400">{h.detailTitle}</p>
                        <p className="mt-1 text-sm leading-relaxed text-zinc-400">{note}</p>
                      </>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-zinc-400">{h.pick}</p>
                )}
              </div>
            </div>

            <div className="surface rounded-2xl border border-white/[0.08] p-5">
              <h3 className="text-sm font-medium text-zinc-50">{h.modelsTitle}</h3>
              <ol className="mt-3 space-y-2 text-sm leading-relaxed text-zinc-400">
                {h.modelsSteps.map((step, i) => (
                  <li key={step} className="flex gap-3">
                    <span className="font-geist-mono mt-0.5 text-xs text-cyan-200">{i + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
              <p className="mt-3 text-xs leading-relaxed text-zinc-400">{h.modelsNote}</p>
            </div>

            <div className="surface rounded-2xl border border-white/[0.08] p-5">
              <dl className="grid grid-cols-3 gap-3">
                {t.featured.halcyon.metrics.map(metric => (
                  <div key={metric.label}>
                    <dt className="font-geist-mono text-sm text-zinc-50">{metric.value}</dt>
                    <dd className="mt-1 text-[11px] leading-snug text-zinc-400">{metric.label}</dd>
                  </div>
                ))}
              </dl>
              <a
                href={links.halcyonDownload}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-zinc-50 px-4 py-2.5 text-sm font-medium text-zinc-950 transition-colors hover:bg-cyan-100"
              >
                <ArrowDownIcon />
                {t.featured.halcyon.download}
              </a>
              <p className="mt-3 text-xs leading-relaxed text-zinc-400">{t.featured.halcyon.downloadNote}</p>
              <h3 className="mt-5 text-sm font-medium text-zinc-50">{h.newsTitle}</h3>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-zinc-400">
                {h.news.map(item => (
                  <li key={item} className="flex gap-2">
                    <span className="text-cyan-200">·</span>
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                <a href={links.halcyonRepo} target="_blank" rel="noreferrer" className="text-cyan-200 underline-offset-4 hover:underline">
                  {h.source} ↗
                </a>
                <a href={links.halcyonReleases} target="_blank" rel="noreferrer" className="text-cyan-200 underline-offset-4 hover:underline">
                  {t.featured.halcyon.releaseNotes} ↗
                </a>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
