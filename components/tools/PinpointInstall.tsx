'use client'

import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import { GitHubIcon } from '@/components/ui'
import { copyText } from '@/components/tools/PromptPanel'

// How to use pinpoint-ui in your own app, under the Pin-to-Prompt demo. The snippets match the
// package README; keep the two in step when the setup changes.

type Framework = 'next' | 'vite' | 'html'
const FRAMEWORKS: Framework[] = ['next', 'vite', 'html']

const INSTALL = 'npm install --save-dev pinpoint-ui'
const MCP = 'claude mcp add --scope user pinpoint -- npx -y pinpoint-ui-mcp'

const SETUP: Record<Framework, { file: string; code: string }[]> = {
  next: [
    {
      file: 'app/pinpoint.tsx',
      code: `'use client'
import { useEffect } from 'react'

export default function Pinpoint() {
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') import('pinpoint-ui/auto')
  }, [])
  return null
}`,
    },
    {
      file: 'app/layout.tsx',
      code: `import Pinpoint from './pinpoint'

// inside <body>, after {children}
<Pinpoint />`,
    },
  ],
  vite: [{ file: 'src/main.tsx', code: `if (import.meta.env.DEV) import('pinpoint-ui/auto')` }],
  html: [{ file: 'index.html', code: `<script src="https://cdn.jsdelivr.net/npm/pinpoint-ui@0.1/dist/pinpoint.global.js"></script>` }],
}

const REPO = 'https://github.com/SuleymanKilincc/pinpoint-ui'
const NPM = 'https://www.npmjs.com/package/pinpoint-ui'
// Copied from the pinpoint-ui package into public/ before dev and build (scripts/copy-pinpoint.mjs)
const OVERLAY_SCRIPT = '/tools/pinpoint.global.js'

interface OverlayHandle {
  setActive(on: boolean): void
  destroy(): void
}

declare global {
  interface Window {
    pinpoint?: OverlayHandle
  }
}

const segment = 'flex flex-wrap rounded-lg border border-white/10 bg-white/[0.03] p-0.5 font-geist-mono text-xs'
const segmentItem = (on: boolean) =>
  `rounded-md px-2.5 py-1.5 transition-colors ${on ? 'bg-zinc-50 text-zinc-950' : 'text-zinc-400 hover:text-zinc-100'}`

function CodeBlock({ code, file, copy, copied }: { code: string; file?: string; copy: string; copied: string }) {
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!done) return
    const timer = setTimeout(() => setDone(false), 1600)
    return () => clearTimeout(timer)
  }, [done])

  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-zinc-950/60">
      <div className="font-geist-mono flex items-center justify-between gap-2 border-b border-white/[0.06] px-3 py-1.5 text-[0.6875rem] text-zinc-500">
        <span>{file ?? 'terminal'}</span>
        <button
          type="button"
          onClick={async () => setDone(await copyText(code))}
          className="rounded px-1.5 py-0.5 text-zinc-400 transition-colors hover:text-zinc-100"
        >
          {done ? copied : copy}
        </button>
      </div>
      <pre className="font-geist-mono overflow-x-auto p-3 text-xs leading-relaxed text-zinc-200">
        <code>{code}</code>
      </pre>
    </div>
  )
}

export default function PinpointInstall() {
  const { t, language } = useLanguage()
  const s = t.tools.install
  const [framework, setFramework] = useState<Framework>('next')
  const [overlay, setOverlay] = useState<'off' | 'loading' | 'on' | 'failed'>('off')

  // The script tag while it loads, so leaving /tools mid-load can cancel it
  const pending = useRef<HTMLScriptElement | null>(null)
  const mounted = useRef(true)

  // Leaving /tools removes the overlay, so it never follows the visitor to other pages
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      pending.current?.remove()
      pending.current = null
      window.pinpoint?.destroy()
      delete window.pinpoint
    }
  }, [])

  // Loads the overlay script, which mounts itself in pin mode, or turns pin mode back on after Esc
  // or ×. There is no "off" here: while pin mode is on, the overlay takes every click on the page,
  // this button's too, so Esc and the panel's × are the way out.
  const startOverlay = () => {
    if (window.pinpoint) {
      window.pinpoint.setActive(true)
      return
    }
    setOverlay('loading')
    const script = document.createElement('script')
    script.src = OVERLAY_SCRIPT
    script.dataset.lang = language
    script.dataset.active = 'true'
    // No Send button: this page is not on your machine, so there is no MCP server to send to
    script.dataset.agent = 'off'
    script.onload = () => {
      script.remove()
      pending.current = null
      // The visitor left /tools before the script ran: remove what it mounted
      if (!mounted.current) {
        window.pinpoint?.destroy()
        delete window.pinpoint
        return
      }
      setOverlay(window.pinpoint ? 'on' : 'failed')
    }
    script.onerror = () => {
      script.remove()
      pending.current = null
      if (mounted.current) setOverlay('failed')
    }
    pending.current = script
    document.body.appendChild(script)
  }

  const copyLabels = { copy: s.copy, copied: s.copied }

  return (
    <section id="pinpoint-install" className="font-geist scroll-mt-24 px-4 pb-24 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="halo max-w-3xl">
          <p className="font-geist-mono text-xs text-cyan-200">{s.tag}</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">{s.title}</h2>
          <p className="mt-3 leading-relaxed text-zinc-400">{s.summary}</p>
        </div>

        <div className="surface mt-8 flex flex-col gap-3 rounded-2xl border border-cyan-300/20 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm leading-relaxed text-zinc-300">{overlay === 'failed' ? s.tryFailed : s.tryHint}</p>
          <button
            type="button"
            onClick={startOverlay}
            disabled={overlay === 'loading'}
            className="shrink-0 rounded-lg bg-zinc-50 px-4 py-2.5 text-sm font-medium text-zinc-950 transition-colors hover:bg-cyan-100 disabled:opacity-60"
          >
            {overlay === 'loading' ? s.tryLoading : overlay === 'on' ? s.tryAgain : s.tryLabel}
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <ol className="flex flex-col gap-4">
            <li className="surface rounded-2xl border border-white/[0.08] p-4">
              <p className="mb-3 flex gap-2.5 text-sm text-zinc-200">
                <span className="font-geist-mono text-cyan-200">01</span>
                {s.steps[0]}
              </p>
              <CodeBlock code={INSTALL} {...copyLabels} />
            </li>
            <li className="surface rounded-2xl border border-white/[0.08] p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="flex gap-2.5 text-sm text-zinc-200">
                  <span className="font-geist-mono text-cyan-200">02</span>
                  {s.steps[1]}
                </p>
                <div role="group" aria-label={s.setupLabel} className={segment}>
                  {FRAMEWORKS.map(id => (
                    <button key={id} type="button" aria-pressed={framework === id} onClick={() => setFramework(id)} className={segmentItem(framework === id)}>
                      {s.frameworks[id]}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-2">
                {SETUP[framework].map(block => (
                  <CodeBlock key={block.file} code={block.code} file={block.file} {...copyLabels} />
                ))}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-zinc-500">{s.notes[framework]}</p>
            </li>
            <li className="surface rounded-2xl border border-white/[0.08] p-4">
              <p className="flex gap-2.5 text-sm text-zinc-200">
                <span className="font-geist-mono text-cyan-200">03</span>
                {s.steps[2]}
              </p>
            </li>
          </ol>

          <div className="flex flex-col gap-4">
            <div className="surface rounded-2xl border border-white/[0.08] p-4">
              <h3 className="text-sm font-semibold text-zinc-50">{s.claudeTitle}</h3>
              <p className="mt-1.5 mb-3 text-sm leading-relaxed text-zinc-400">{s.claudeText}</p>
              <CodeBlock code={MCP} {...copyLabels} />
            </div>
            <p className="px-1 text-sm leading-relaxed text-zinc-400">{s.works}</p>
            <div className="font-geist-mono flex flex-wrap gap-4 px-1 text-sm">
              <a href={REPO} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-cyan-200 hover:text-cyan-100">
                <GitHubIcon />
                {s.github}
              </a>
              <a href={NPM} target="_blank" rel="noopener noreferrer" className="text-cyan-200 hover:text-cyan-100">
                {s.npm}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
