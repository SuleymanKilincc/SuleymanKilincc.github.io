'use client'

import { useCallback, useMemo, useRef, useState } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import SandboxPreview, { Pin } from '@/components/tools/SandboxPreview'
import PromptPanel from '@/components/tools/PromptPanel'
import {
  TEMPLATES,
  TEMPLATE_IDS,
  TemplateId,
  buildPrompt,
  estimateTokens,
  savingsPercent,
  snapshotPin,
} from '@/lib/pinToPrompt'

type Source = TemplateId | 'custom'

const segment = 'flex flex-wrap rounded-lg border border-white/10 bg-white/[0.03] p-0.5 font-geist-mono text-xs'
const segmentItem = (on: boolean) =>
  `rounded-md px-2.5 py-1.5 transition-colors ${on ? 'bg-zinc-50 text-zinc-950' : 'text-zinc-400 hover:text-zinc-100'}`

export default function PinToPrompt() {
  const { t, language } = useLanguage()
  const p = t.tools.pin

  const [source, setSource] = useState<Source>('dashboard')
  const [html, setHtml] = useState(TEMPLATES.dashboard)
  const [draft, setDraft] = useState(TEMPLATES.dashboard)
  const [codeOpen, setCodeOpen] = useState(false)
  const [pinMode, setPinMode] = useState(true)
  const [pins, setPins] = useState<Pin[]>([])
  const [activePinId, setActivePinId] = useState<number | null>(null)
  const [root, setRoot] = useState<HTMLElement | null>(null)
  const [markup, setMarkup] = useState('')
  const nextId = useRef(1)

  const clearPins = () => {
    setPins([])
    setActivePinId(null)
  }

  const pickTemplate = (id: TemplateId) => {
    setSource(id)
    setHtml(TEMPLATES[id])
    setDraft(TEMPLATES[id])
    clearPins()
  }

  const renderDraft = () => {
    setSource('custom')
    setHtml(draft)
    clearPins()
  }

  const onRendered = useCallback((next: HTMLElement, nextMarkup: string) => {
    setRoot(next)
    setMarkup(nextMarkup)
  }, [])

  // Clicking an element that already has a pin opens that pin again
  const onPin = (element: Element, fx: number, fy: number) => {
    const existing = pins.find(pin => pin.element === element)
    if (existing) {
      setActivePinId(existing.id)
      return
    }
    const id = nextId.current++
    setPins([...pins, { id, element, fx, fy, note: '' }])
    setActivePinId(id)
  }

  const setNote = (id: number, note: string) =>
    setPins(current => current.map(pin => (pin.id === id ? { ...pin, note } : pin)))

  const removePin = (id: number) => {
    setPins(current => current.filter(pin => pin.id !== id))
    setActivePinId(current => (current === id ? null : current))
  }

  // Computed styles are read again once the pointer has left the preview, so a pin dropped while
  // its element showed :hover styles ends up with its resting ones
  const [styleVersion, setStyleVersion] = useState(0)
  const restyle = useCallback(() => setStyleVersion(version => version + 1), [])

  // Read from the live elements each time a pin, a note or the styles change
  const snapshots = useMemo(
    () => (root ? pins.filter(pin => pin.element.isConnected).map(pin => ({ id: pin.id, ...snapshotPin(pin.element, root, pin.note, null) })) : []),
    // styleVersion is only a trigger to read the elements again
    [pins, root, styleVersion],
  )
  const prompt = useMemo(() => buildPrompt(snapshots, language), [snapshots, language])
  const tokens = useMemo(() => estimateTokens(prompt), [prompt])
  // The usual alternative: paste the whole markup and describe the change in words
  const baselineTokens = useMemo(
    () => estimateTokens([markup, ...snapshots.map(pin => pin.note)].join('\n\n')),
    [markup, snapshots],
  )

  return (
    <section id="pin-to-prompt" className="font-geist scroll-mt-24 px-4 pb-24 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="halo max-w-3xl">
          <p className="font-geist-mono text-xs text-cyan-200">{p.tag}</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">{p.name}</h2>
          <p className="mt-3 leading-relaxed text-zinc-400">{p.summary}</p>
          <ol className="mt-5 grid gap-2 text-sm text-zinc-300 sm:grid-cols-3">
            {p.steps.map((step, index) => (
              <li key={step} className="flex gap-2.5">
                <span className="font-geist-mono text-cyan-200">{String(index + 1).padStart(2, '0')}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
          <div className="surface rounded-2xl border border-white/[0.08] p-3 sm:p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div role="group" aria-label={p.templates.label} className={segment}>
                {TEMPLATE_IDS.map(id => (
                  <button key={id} type="button" aria-pressed={source === id} onClick={() => pickTemplate(id)} className={segmentItem(source === id)}>
                    {p.templates[id]}
                  </button>
                ))}
                <button type="button" aria-pressed={codeOpen} onClick={() => setCodeOpen(open => !open)} className={segmentItem(source === 'custom' || codeOpen)}>
                  {p.templates.custom}
                </button>
              </div>
              <div className="flex items-center gap-2">
                {pins.length > 0 && (
                  <button type="button" onClick={clearPins} className="font-geist-mono px-1 text-xs text-zinc-400 hover:text-zinc-100">
                    {p.clear}
                  </button>
                )}
                <button
                  type="button"
                  aria-pressed={pinMode}
                  onClick={() => setPinMode(on => !on)}
                  className={`font-geist-mono inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs transition-colors ${
                    pinMode ? 'border-cyan-300/40 bg-cyan-300/10 text-cyan-200 hover:bg-cyan-300/20' : 'border-white/10 text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  {pinMode ? p.pinModeOn : p.pinModeOff}
                </button>
              </div>
            </div>

            {codeOpen && (
              <div className="mb-3">
                <textarea
                  value={draft}
                  onChange={event => setDraft(event.target.value)}
                  spellCheck={false}
                  rows={8}
                  aria-label={p.codeLabel}
                  placeholder={p.codePlaceholder}
                  className="font-geist-mono block w-full resize-y rounded-lg border border-white/10 bg-white/[0.03] p-3 text-xs leading-relaxed text-zinc-200 placeholder:text-zinc-500 focus:border-cyan-300/60 focus:outline-none"
                />
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-zinc-500">{p.codeHint}</p>
                  <button
                    type="button"
                    onClick={renderDraft}
                    className="rounded-lg bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-950 hover:bg-cyan-100"
                  >
                    {p.render}
                  </button>
                </div>
              </div>
            )}

            <SandboxPreview
              html={html}
              pinMode={pinMode}
              pins={pins}
              activePinId={activePinId}
              labels={{ note: p.note, notePlaceholder: p.notePlaceholder, done: p.done, remove: p.remove, pinLabel: p.pinLabel }}
              onRendered={onRendered}
              onPin={onPin}
              onSelectPin={setActivePinId}
              onNoteChange={setNote}
              onRemovePin={removePin}
              onPointerLeave={restyle}
            />
            <p className="font-geist-mono mt-2 text-[11px] text-zinc-500">{pinMode ? p.pinHint : p.browseHint}</p>
          </div>

          <PromptPanel
            rows={snapshots.map(pin => ({ id: pin.id, tag: pin.tag, selector: pin.selector, note: pin.note }))}
            activePinId={activePinId}
            prompt={prompt}
            tokens={tokens}
            baselineTokens={baselineTokens}
            savings={savingsPercent(tokens, baselineTokens)}
            labels={p.panel}
            onSelectPin={setActivePinId}
            onRemovePin={removePin}
          />
        </div>
      </div>
    </section>
  )
}
