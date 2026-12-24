'use client'

import { useEffect, useRef, useState } from 'react'

export interface PinRow {
  id: number
  tag: string
  selector: string
  note: string
}

export interface PanelLabels {
  pins: string
  noPins: string
  noNote: string
  prompt: string
  promptEmpty: string
  tokens: string
  savings: string
  estimate: string
  copy: string
  copied: string
  copyFailed: string
  remove: string
}

interface Props {
  rows: PinRow[]
  activePinId: number | null
  prompt: string
  tokens: number
  baselineTokens: number
  savings: number
  labels: PanelLabels
  onSelectPin: (id: number) => void
  onRemovePin: (id: number) => void
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Older browsers, or a page without clipboard permission
    const field = document.createElement('textarea')
    field.value = text
    field.setAttribute('readonly', '')
    field.style.position = 'fixed'
    field.style.opacity = '0'
    document.body.appendChild(field)
    field.select()
    const done = document.execCommand('copy')
    field.remove()
    return done
  }
}

export default function PromptPanel({
  rows,
  activePinId,
  prompt,
  tokens,
  baselineTokens,
  savings,
  labels,
  onSelectPin,
  onRemovePin,
}: Props) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    const ok = await copyText(prompt)
    setCopyState(ok ? 'copied' : 'failed')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopyState('idle'), 1800)
  }

  return (
    <div className="surface flex flex-col rounded-2xl border border-white/[0.08] p-4 sm:p-5">
      <h3 className="font-geist-mono text-xs uppercase tracking-wider text-zinc-400">{labels.pins}</h3>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm leading-relaxed text-zinc-400">{labels.noPins}</p>
      ) : (
        <ol className="mt-3 space-y-1.5">
          {rows.map((row, index) => (
            <li key={row.id} className="flex items-start gap-2">
              <button
                type="button"
                onClick={() => onSelectPin(row.id)}
                className={`flex min-w-0 flex-1 items-start gap-2.5 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                  row.id === activePinId ? 'border-cyan-300/50 bg-cyan-300/[0.06]' : 'border-white/[0.06] hover:border-white/20'
                }`}
              >
                <span className="font-geist-mono flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-300 text-[0.6875rem] font-semibold text-zinc-950">
                  {index + 1}
                </span>
                <span className="min-w-0">
                  <span className="font-geist-mono block truncate text-xs text-zinc-200">{row.selector}</span>
                  <span className={`mt-0.5 block truncate text-xs ${row.note ? 'text-zinc-400' : 'italic text-zinc-500'}`}>
                    {row.note || labels.noNote}
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => onRemovePin(row.id)}
                aria-label={`${labels.remove} ${index + 1}`}
                className="mt-1.5 p-1 text-zinc-500 hover:text-zinc-100"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </li>
          ))}
        </ol>
      )}

      <h3 className="font-geist-mono mt-6 text-xs uppercase tracking-wider text-zinc-400">{labels.prompt}</h3>
      <pre
        aria-live="polite"
        className="font-geist-mono mt-3 max-h-[21.25rem] min-h-[10rem] flex-1 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-white/[0.06] bg-white/[0.02] p-3 text-[0.75rem] leading-relaxed text-zinc-200"
      >
        {prompt || <span className="text-zinc-500">{labels.promptEmpty}</span>}
      </pre>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div className="font-geist-mono text-xs leading-relaxed">
          <p className="text-zinc-100">{labels.tokens.replace('{count}', prompt ? tokens.toLocaleString() : '0')}</p>
          {prompt && savings > 0 && (
            <p className="text-emerald-400">
              {labels.savings.replace('{percent}', String(savings)).replace('{raw}', baselineTokens.toLocaleString())}
            </p>
          )}
          <p className="text-zinc-500">{labels.estimate}</p>
        </div>
        <button
          type="button"
          onClick={copy}
          disabled={!prompt}
          className="inline-flex items-center gap-2 rounded-lg bg-zinc-50 px-4 py-2.5 text-sm font-medium text-zinc-950 transition-colors hover:bg-cyan-100 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            {copyState === 'copied' ? (
              <path d="M5 12l5 5L20 7" />
            ) : (
              <>
                <rect x="9" y="9" width="11" height="11" rx="2" />
                <path d="M5 15V5a2 2 0 0 1 2-2h10" />
              </>
            )}
          </svg>
          <span aria-live="polite">
            {copyState === 'copied' ? labels.copied : copyState === 'failed' ? labels.copyFailed : labels.copy}
          </span>
        </button>
      </div>
    </div>
  )
}
