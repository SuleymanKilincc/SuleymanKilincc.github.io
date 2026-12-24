'use client'

import { PointerEvent, useCallback, useEffect, useRef, useState } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import { SectionHeading } from '@/components/ui'
import { READINGS, readImage, boxesFrom, merge } from '@/lib/leakCheck/read.mjs'

// Covers sensitive information in a screenshot. Everything happens on this device: the OCR
// engine is served from /ocr (see scripts/copy-ocr.mjs) and the image is never uploaded.

type Box = { x0: number; y0: number; x1: number; y1: number; cats: string[]; text: string; on: boolean }
type Status = { kind: 'idle' | 'loading' | 'done' | 'failed' | 'badFile' } | { kind: 'reading'; i: number }
type Drag = { x: number; y: number; clientX: number; clientY: number }
type Worker = Awaited<ReturnType<(typeof import('tesseract.js'))['createWorker']>>

// Twice the size of a 4K screenshot. Larger images are enlarged less, to stay within memory.
const MAX_PIXELS = 3840 * 2160 * 4
const TYPES = ['image/png', 'image/jpeg', 'image/webp']

async function startWorker(): Promise<Worker> {
  const { createWorker } = (await import('tesseract.js')).default
  return createWorker('eng', 1, { workerPath: '/ocr/worker.min.js', corePath: '/ocr', langPath: '/ocr', workerBlobURL: false })
}

const fill = (ctx: CanvasRenderingContext2D, b: Box) =>
  ctx.fillRect(Math.floor(b.x0), Math.floor(b.y0), Math.ceil(b.x1) - Math.floor(b.x0), Math.ceil(b.y1) - Math.floor(b.y0))

export default function LeakCheck() {
  const { t } = useLanguage()
  const s = t.tools.leak

  const [image, setImage] = useState<ImageBitmap | null>(null)
  const [boxes, setBoxes] = useState<Box[]>([])
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [draft, setDraft] = useState<Box | null>(null)
  const [over, setOver] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const drag = useRef<Drag | null>(null)
  const job = useRef(0)
  const worker = useRef<Promise<Worker> | null>(null)

  const load = useCallback(async (file?: File) => {
    if (!file) return
    const mine = ++job.current
    setStatus({ kind: 'loading' }) // saving is off from here on
    let bmp: ImageBitmap
    try {
      if (!TYPES.includes(file.type)) throw new Error('type')
      bmp = await createImageBitmap(file)
    } catch {
      if (mine !== job.current) return
      setImage(null)
      setBoxes([])
      setStatus({ kind: 'badFile' })
      return
    }
    if (mine !== job.current) return
    setImage(bmp)
    setBoxes([])
    try {
      worker.current ??= startWorker()
      const reader = await worker.current.catch(e => {
        worker.current = null
        throw e
      })
      const found: ReturnType<typeof boxesFrom> = []
      const scale = Math.min(2, Math.sqrt(MAX_PIXELS / (bmp.width * bmp.height)))
      for (let i = 0; i < READINGS.length; i++) {
        if (mine !== job.current) return
        setStatus({ kind: 'reading', i: i + 1 })
        found.push(...boxesFrom(await readImage(reader, bmp, { ...READINGS[i], scale })))
      }
      if (mine !== job.current) return
      // Boxes drawn while the image was being read are kept.
      setBoxes(drawn => [...merge(found).map(b => ({ ...b, on: true })), ...drawn])
      setStatus({ kind: 'done' })
    } catch (e) {
      console.error(e)
      if (mine === job.current) setStatus({ kind: 'failed' })
    }
  }, [])

  // Paste and drop work anywhere on the page. Leaving the page stops the OCR worker.
  useEffect(() => {
    const paste = (e: ClipboardEvent) => load(e.clipboardData?.files[0])
    const dragOver = (e: DragEvent) => {
      e.preventDefault()
      setOver(true)
    }
    const dragLeave = (e: DragEvent) => {
      if (!e.relatedTarget) setOver(false)
    }
    const drop = (e: DragEvent) => {
      e.preventDefault()
      setOver(false)
      load(e.dataTransfer?.files[0])
    }
    window.addEventListener('paste', paste)
    window.addEventListener('dragover', dragOver)
    window.addEventListener('dragleave', dragLeave)
    window.addEventListener('drop', drop)
    return () => {
      window.removeEventListener('paste', paste)
      window.removeEventListener('dragover', dragOver)
      window.removeEventListener('dragleave', dragLeave)
      window.removeEventListener('drop', drop)
      job.current++
      worker.current?.then(w => w.terminate()).catch(() => {})
      worker.current = null
    }
  }, [load])

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx || !image) return
    // Setting the size clears the canvas, so only do it for a new image.
    if (el.width !== image.width || el.height !== image.height) {
      el.width = image.width
      el.height = image.height
    }
    ctx.drawImage(image, 0, 0)
    const px = el.width / (el.clientWidth || el.width) // one screen pixel
    ctx.lineWidth = 2 * px
    ctx.strokeStyle = '#f97316'
    ctx.fillStyle = '#000'
    for (const b of boxes) {
      ctx.setLineDash(b.on ? [] : [6 * px, 4 * px])
      if (b.on) fill(ctx, b)
      ctx.strokeRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0)
    }
    ctx.setLineDash([])
    if (draft) ctx.strokeRect(draft.x0, draft.y0, draft.x1 - draft.x0, draft.y1 - draft.y0)
  }, [image, boxes, draft])

  function save() {
    if (!image) return
    const out = document.createElement('canvas')
    out.width = image.width
    out.height = image.height
    const ctx = out.getContext('2d')!
    ctx.drawImage(image, 0, 0)
    ctx.fillStyle = '#000'
    for (const b of boxes) if (b.on) fill(ctx, b)
    out.toBlob(blob => {
      if (!blob) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = 'covered.png'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    }, 'image/png')
  }

  function point(e: PointerEvent<HTMLCanvasElement>) {
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    const x = ((e.clientX - r.left - el.clientLeft) * el.width) / el.clientWidth
    const y = ((e.clientY - r.top - el.clientTop) * el.height) / el.clientHeight
    return { x: Math.max(0, Math.min(el.width, x)), y: Math.max(0, Math.min(el.height, y)) }
  }
  const spanned = (from: Drag, to: { x: number; y: number }): Box => ({
    x0: Math.min(from.x, to.x), y0: Math.min(from.y, to.y), x1: Math.max(from.x, to.x), y1: Math.max(from.y, to.y), cats: [], text: '', on: true,
  })
  function pointerUp(e: PointerEvent<HTMLCanvasElement>) {
    const from = drag.current
    if (!from) return
    drag.current = null
    setDraft(null)
    const to = point(e)
    // A small movement is a click on a box; anything larger draws a new one.
    if (Math.hypot(e.clientX - from.clientX, e.clientY - from.clientY) < 5) {
      const hit = boxes.findLast(b => from.x >= b.x0 && from.x <= b.x1 && from.y >= b.y0 && from.y <= b.y1)
      if (hit) setBoxes(all => all.map(b => (b === hit ? { ...b, on: !b.on } : b)))
    } else setBoxes(all => [...all, spanned(from, to)])
  }

  const covered = boxes.filter(b => b.on).length
  const message =
    status.kind === 'loading' ? s.loading
    : status.kind === 'reading' ? s.reading.replace('{i}', String(status.i)).replace('{n}', String(READINGS.length))
    : status.kind === 'done' ? s.result.replace('{found}', String(boxes.filter(b => b.cats.length).length)).replace('{covered}', String(covered))
    : status.kind === 'failed' ? s.failed
    : status.kind === 'badFile' ? s.badFile
    : ''

  return (
    <section className="halo font-geist px-4 pb-24 pt-32 sm:px-6 sm:pt-40">
      <div className="mx-auto max-w-6xl">
        <a href="/tools" className="text-sm text-cyan-200 hover:text-cyan-100">← {s.back}</a>
        <div className="mt-4">
          <SectionHeading as="h1" title={s.name} subtitle={s.intro} />
        </div>

        <label
          className={`surface block cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center text-sm text-zinc-300 transition-colors focus-within:border-cyan-300/60 hover:border-white/30 ${over ? 'border-cyan-300/60' : 'border-white/15'}`}
        >
          <input
            type="file"
            accept={TYPES.join(',')}
            className="sr-only"
            onChange={e => {
              load(e.target.files?.[0])
              e.target.value = ''
            }}
          />
          {s.drop}
        </label>

        <p role="status" aria-live="polite" className="my-4 min-h-6 font-medium text-zinc-100">{message}</p>

        {image && (
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div>
              <canvas
                ref={canvas}
                className="block max-w-full cursor-crosshair touch-none rounded-lg border border-white/10"
                onPointerDown={e => {
                  e.currentTarget.setPointerCapture(e.pointerId)
                  drag.current = { ...point(e), clientX: e.clientX, clientY: e.clientY }
                }}
                onPointerMove={e => drag.current && setDraft(spanned(drag.current, point(e)))}
                onPointerUp={pointerUp}
                onPointerCancel={() => {
                  drag.current = null
                  setDraft(null)
                }}
              />
            </div>
            <aside className="surface rounded-2xl border border-white/[0.08] p-4">
              <p className="text-sm leading-relaxed text-zinc-400">{s.hint}</p>
              <ul className="my-3 max-h-[60vh] divide-y divide-white/[0.08] overflow-auto">
                {boxes.map((box, i) => (
                  <li key={i} className="py-2">
                    <label className="flex cursor-pointer gap-2 text-sm text-zinc-200">
                      <input
                        type="checkbox"
                        className="mt-1"
                        checked={box.on}
                        onChange={() => setBoxes(all => all.map(b => (b === box ? { ...b, on: !b.on } : b)))}
                      />
                      <span className="min-w-0">
                        {box.cats.length ? box.cats.map(c => s.cats[c as keyof typeof s.cats]).join(' / ') : s.manual}
                        {box.text && <code className="font-geist-mono block break-all text-xs text-zinc-500">{box.text}</code>}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
              {/* Saving waits for the reading to end, so a half-checked image is not shared by mistake. */}
              <button
                type="button"
                onClick={save}
                disabled={status.kind !== 'done' && status.kind !== 'failed'}
                className="w-full rounded-lg bg-zinc-50 px-4 py-2.5 text-sm font-medium text-zinc-950 transition-colors hover:bg-cyan-100 disabled:opacity-50"
              >
                {s.save}
              </button>
            </aside>
          </div>
        )}

        <p className="mt-8 max-w-3xl text-sm leading-relaxed text-zinc-500">{s.limits}</p>
      </div>
    </section>
  )
}
