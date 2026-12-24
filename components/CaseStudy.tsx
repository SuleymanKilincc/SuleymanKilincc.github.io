'use client'

import { CSSProperties, ReactNode, useState } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import { ArrowDownIcon } from '@/components/ui'

// The large card that presents one project or course: on the home page and on /courses.

type Metric = { value: string; label: string }

export function fill(template: string, values: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match)
}

export function CaseStudy({
  id,
  accent,
  tag,
  name,
  note,
  problem,
  built,
  measured,
  measuredLabel,
  metrics,
  stack,
  actions,
  media,
}: {
  id: string
  /** The project's own colour: an "r g b" CSS variable, used for its tag and the card's glow. */
  accent: string
  tag: string
  name: string
  note?: string
  problem: string
  built: string
  measured: string
  /** Replaces the "What I measured" label when a project checked something rather than measured it. */
  measuredLabel?: string
  metrics: Metric[]
  stack: string[]
  actions: ReactNode
  media: ReactNode
}) {
  const { t } = useLanguage()
  const labels = t.featured.labels
  const [expanded, setExpanded] = useState(false)
  const moreId = `${id}-more`

  // Header and metrics, the picture and the problem are always there; the long parts wait
  // behind "Read more" so a card can be read at a glance. From lg up the picture sits beside
  // the text and stays in view while an opened card is scrolled.
  // The id doubles as an anchor, so old links to /#perfhub still land on the project.
  return (
    <article id={id} style={{ '--accent': `var(${accent})` } as CSSProperties} className="scroll-mt-24 grid gap-6 surface rounded-2xl border border-white/[0.08] p-5 sm:p-8 lg:grid-cols-[1fr_1.05fr] lg:gap-x-10 lg:grid-rows-[auto_1fr] lg:[grid-template-areas:'head_media'_'body_media']">
      <div className="lg:[grid-area:head]">
        <p className="font-geist-mono text-xs text-[rgb(var(--accent))]">{tag}</p>
        <h3 className="mt-3 flex flex-wrap items-baseline gap-x-3 text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
          {name}
          {note && <span className="text-sm font-normal text-zinc-400">{note}</span>}
        </h3>

        <dl className="mt-6 grid grid-cols-3 gap-3 border-y border-white/[0.06] py-5">
          {metrics.map(metric => (
            <div key={metric.label}>
              <dt className="sr-only">{metric.label}</dt>
              <dd className="font-geist-mono text-base font-medium text-zinc-50 sm:text-xl">{metric.value}</dd>
              <dd className="mt-1 text-xs leading-snug text-zinc-400">{metric.label}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="min-w-0 lg:sticky lg:top-24 lg:self-start lg:pt-1 lg:[grid-area:media]">{media}</div>

      <div className="flex flex-col lg:[grid-area:body]">
        <dl className="text-[0.9375rem] leading-relaxed">
          <div>
            <dt className="text-sm font-medium text-zinc-100">{labels.problem}</dt>
            <dd className="mt-1 text-zinc-400">{problem}</dd>
          </div>
          <div id={moreId} className={`mt-5 space-y-5 ${expanded ? '' : 'hidden'}`}>
            {[
              [labels.built, built],
              [measuredLabel ?? labels.measured, measured],
            ].map(([label, body]) => (
              <div key={label}>
                <dt className="text-sm font-medium text-zinc-100">{label}</dt>
                <dd className="mt-1 text-zinc-400">{body}</dd>
              </div>
            ))}
          </div>
        </dl>

        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          aria-controls={moreId}
          className="mt-3 inline-flex items-center gap-1.5 self-start text-sm text-cyan-200 hover:text-cyan-100"
        >
          {expanded ? t.featured.readLess : t.featured.readMore}
          <span className={`transition-transform ${expanded ? 'rotate-180' : ''}`}>
            <ArrowDownIcon />
          </span>
        </button>

        <div className="mt-6">
          <p className="sr-only">{labels.stack}</p>
          <ul className="flex flex-wrap gap-1.5">
            {stack.map(item => (
              <li key={item} className="font-geist-mono rounded-md bg-white/[0.04] px-2 py-0.5 text-xs text-zinc-400">
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">{actions}</div>
      </div>
    </article>
  )
}

export function BrowserFrame({ children, url }: { children: ReactNode; url: string }) {
  return (
    <div className="theme-dark overflow-hidden rounded-xl border border-white/10 bg-[#111116]">
      <div className="flex items-center gap-2 border-b border-white/[0.06] px-3 py-2">
        <span className="flex gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
        </span>
        <span className="font-geist-mono truncate text-[0.6875rem] text-zinc-400">{url}</span>
      </div>
      {children}
    </div>
  )
}
