'use client'

import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react'
import { sanitizeMarkup } from '@/lib/pinToPrompt'

// Built from lib/pinToPrompt/sandbox.css before `dev` and `build` (see package.json)
const SANDBOX_CSS = '/tools/sandbox.css'

export interface Pin {
  id: number
  element: Element
  /** Where on the element it was clicked, as a fraction of its width and height */
  fx: number
  fy: number
  note: string
}

export interface PreviewLabels {
  note: string
  notePlaceholder: string
  done: string
  remove: string
  pinLabel: string
}

interface Box {
  left: number
  top: number
  width: number
  height: number
}

interface Props {
  html: string
  pinMode: boolean
  pins: Pin[]
  activePinId: number | null
  labels: PreviewLabels
  onRendered: (root: HTMLElement, markup: string) => void
  onPin: (element: Element, fx: number, fy: number) => void
  onSelectPin: (id: number | null) => void
  onNoteChange: (id: number, note: string) => void
  onRemovePin: (id: number) => void
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const MARKER = 22
const POPOVER_WIDTH = 264

/**
 * The live preview. Markup is rendered inside a shadow root, so the site's styles and the
 * preview's Tailwind stylesheet never meet; pins and highlights are drawn on top of it.
 */
export default function SandboxPreview({
  html,
  pinMode,
  pins,
  activePinId,
  labels,
  onRendered,
  onPin,
  onSelectPin,
  onNoteChange,
  onRemovePin,
}: Props) {
  const frameRef = useRef<HTMLDivElement>(null)
  const hostRef = useRef<HTMLDivElement>(null)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const [hovered, setHovered] = useState<Element | null>(null)
  // Bumped whenever the preview's layout may have moved, so pins are measured again
  const [, setLayoutVersion] = useState(0)

  // The render effect runs only for new markup and reads the newest callback through this ref
  const onRenderedRef = useRef(onRendered)
  useEffect(() => {
    onRenderedRef.current = onRendered
  })

  // The shadow root, its stylesheet and the element the markup goes into
  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const shadow = host.shadowRoot ?? host.attachShadow({ mode: 'open' })
    let root = shadow.querySelector<HTMLDivElement>('[data-pp-root]')
    if (!root) {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = SANDBOX_CSS
      link.addEventListener('load', () => setLayoutVersion(v => v + 1))
      root = document.createElement('div')
      root.setAttribute('data-pp-root', '')
      shadow.append(link, root)
    }
    rootRef.current = root

    const remeasure = () => setLayoutVersion(v => v + 1)
    const observer = new ResizeObserver(remeasure)
    observer.observe(host)
    return () => observer.disconnect()
  }, [])

  // New markup: clean it, then show it
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const { nodes, markup } = sanitizeMarkup(html)
    root.replaceChildren(...nodes.map(node => document.importNode(node, true)))
    setHovered(null)
    onRenderedRef.current(root, markup)
  }, [html])

  useEffect(() => {
    if (!pinMode) setHovered(null)
  }, [pinMode])

  // Outside pin mode the preview works as a page, but links and forms never leave this one
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest('a[href]')) event.preventDefault()
    }
    const onSubmit = (event: Event) => event.preventDefault()
    root.addEventListener('click', onClick, true)
    root.addEventListener('submit', onSubmit, true)
    return () => {
      root.removeEventListener('click', onClick, true)
      root.removeEventListener('submit', onSubmit, true)
    }
  }, [])

  // In pin mode a clear layer lies over the content and takes the pointer, so the preview's own
  // :hover and :focus styles stay off and the computed styles read are the element's resting ones.
  // The element under the pointer is found by position instead.
  const elementAt = (x: number, y: number): Element | null => {
    const root = rootRef.current
    const shadow = hostRef.current?.shadowRoot
    if (!root || !shadow) return null
    const hit = shadow.elementsFromPoint(x, y).find(el => el !== root && root.contains(el))
    // An icon is pinned as a whole, not as one of the shapes it is drawn from
    return hit ? hit.closest('svg') ?? hit : null
  }

  const pinAt = (event: ReactMouseEvent) => {
    const element = elementAt(event.clientX, event.clientY)
    if (!element) return
    const rect = element.getBoundingClientRect()
    const fx = rect.width ? clamp((event.clientX - rect.left) / rect.width, 0, 1) : 0.5
    const fy = rect.height ? clamp((event.clientY - rect.top) / rect.height, 0, 1) : 0.5
    onPin(element, fx, fy)
  }

  // Positions are measured against the scrolling frame, so pins scroll with the content
  const frame = frameRef.current
  const boxOf = (element: Element): Box | null => {
    if (!frame || !element.isConnected) return null
    const outer = frame.getBoundingClientRect()
    const rect = element.getBoundingClientRect()
    return {
      left: rect.left - outer.left + frame.scrollLeft,
      top: rect.top - outer.top + frame.scrollTop,
      width: rect.width,
      height: rect.height,
    }
  }

  const hoverBox = pinMode && hovered ? boxOf(hovered) : null
  const placed = pins
    .map((pin, index) => {
      const box = boxOf(pin.element)
      if (!box) return null
      const x = box.left + pin.fx * box.width
      const y = box.top + pin.fy * box.height
      return { pin, index, box, x, y }
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
  const active = placed.find(item => item.pin.id === activePinId)
  const frameWidth = frame?.clientWidth ?? 0
  const host = hostRef.current
  const contentSize = host ? { width: Math.max(host.scrollWidth, host.offsetWidth), height: host.offsetHeight } : undefined

  return (
    <div
      ref={frameRef}
      className="relative h-[480px] overflow-auto rounded-xl border border-white/[0.08] bg-[#f8fafc] sm:h-[560px]"
    >
      <div ref={hostRef} />

      {pinMode && contentSize && (
        <div
          aria-hidden
          className="absolute left-0 top-0 z-[5] cursor-crosshair"
          style={contentSize}
          onPointerMove={event => setHovered(elementAt(event.clientX, event.clientY))}
          onPointerLeave={() => setHovered(null)}
          onClick={pinAt}
        />
      )}

      {hoverBox && (
        <div
          aria-hidden
          className="pointer-events-none absolute rounded-[3px] border-2 border-cyan-400 bg-cyan-400/10"
          style={{ left: hoverBox.left, top: hoverBox.top, width: hoverBox.width, height: hoverBox.height }}
        />
      )}

      {placed.map(({ pin, index, box, x, y }) => (
        <div key={pin.id}>
          <div
            aria-hidden
            className="pointer-events-none absolute rounded-[3px] border border-dashed border-cyan-400/80"
            style={{ left: box.left, top: box.top, width: box.width, height: box.height }}
          />
          <button
            type="button"
            onClick={() => onSelectPin(pin.id === activePinId ? null : pin.id)}
            aria-label={labels.pinLabel.replace('{n}', String(index + 1))}
            className={`font-geist-mono absolute z-10 flex items-center justify-center rounded-full bg-cyan-300 text-[11px] font-semibold text-zinc-950 shadow-md transition-transform hover:scale-110 ${
              pin.id === activePinId ? 'ring-2 ring-cyan-200 ring-offset-2 ring-offset-page' : ''
            }`}
            style={{ left: x - MARKER / 2, top: y - MARKER / 2, width: MARKER, height: MARKER }}
          >
            {index + 1}
          </button>
        </div>
      ))}

      {active && (
        <NotePopover
          key={active.pin.id}
          number={active.index + 1}
          tag={active.pin.element.tagName.toLowerCase()}
          note={active.pin.note}
          labels={labels}
          left={clamp(active.x - POPOVER_WIDTH / 2, 8, Math.max(8, frameWidth - POPOVER_WIDTH - 8))}
          top={active.y + MARKER / 2 + 8}
          onChange={note => onNoteChange(active.pin.id, note)}
          onClose={() => onSelectPin(null)}
          onRemove={() => onRemovePin(active.pin.id)}
        />
      )}
    </div>
  )
}

function NotePopover({
  number,
  tag,
  note,
  labels,
  left,
  top,
  onChange,
  onClose,
  onRemove,
}: {
  number: number
  tag: string
  note: string
  labels: PreviewLabels
  left: number
  top: number
  onChange: (note: string) => void
  onClose: () => void
  onRemove: () => void
}) {
  const fieldRef = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    fieldRef.current?.focus({ preventScroll: true })
  }, [])

  return (
    <div
      role="dialog"
      aria-label={`${labels.note} ${number}`}
      className="font-geist absolute z-20 rounded-lg border border-white/10 bg-page p-3 shadow-xl"
      style={{ left, top, width: POPOVER_WIDTH }}
    >
      <p className="font-geist-mono mb-2 text-[11px] text-zinc-400">
        #{number} · &lt;{tag}&gt;
      </p>
      <textarea
        ref={fieldRef}
        value={note}
        rows={3}
        onChange={event => onChange(event.target.value)}
        onKeyDown={event => {
          if (event.key === 'Escape' || (event.key === 'Enter' && !event.shiftKey)) {
            event.preventDefault()
            onClose()
          }
        }}
        placeholder={labels.notePlaceholder}
        className="block w-full resize-none rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-cyan-300/60 focus:outline-none"
      />
      <div className="mt-2 flex items-center justify-between">
        <button type="button" onClick={onRemove} className="text-xs text-zinc-400 hover:text-zinc-100">
          {labels.remove}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md bg-zinc-50 px-3 py-1 text-xs font-medium text-zinc-950 hover:bg-cyan-100"
        >
          {labels.done}
        </button>
      </div>
    </div>
  )
}
