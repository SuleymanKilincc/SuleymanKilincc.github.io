'use client'

import Image from 'next/image'
import { CSSProperties, ReactNode, useState } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import { Reveal, SectionHeading, ButtonLink, GitHubIcon, ArrowUpRightIcon, ArrowDownIcon, links, percent as asPercent } from '@/components/ui'
import type { PerfHubFigures } from '@/lib/perfhubFigures'
import type { PaperLanternFigures } from '@/lib/paperLanternFigures'

type Metric = { value: string; label: string }

const PERFHUB_SCREENSHOT = 'https://raw.githubusercontent.com/SuleymanKilincc/perfhub-ai/main/screenshots/results.png'

function fill(template: string, values: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match)
}

function CaseStudy({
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
        <dl className="text-[15px] leading-relaxed">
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

function BrowserFrame({ children, url }: { children: ReactNode; url: string }) {
  return (
    <div className="theme-dark overflow-hidden rounded-xl border border-white/10 bg-[#111116]">
      <div className="flex items-center gap-2 border-b border-white/[0.06] px-3 py-2">
        <span className="flex gap-1.5" aria-hidden>
          <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
        </span>
        <span className="font-geist-mono truncate text-[11px] text-zinc-400">{url}</span>
      </div>
      {children}
    </div>
  )
}

function HalcyonPipeline() {
  const { t } = useLanguage()
  const h = t.featured.halcyon

  return (
    <figure className="rounded-xl border border-white/10 bg-white/[0.02] p-5 sm:p-6">
      <figcaption className="font-geist-mono text-[11px] text-zinc-400">{h.pipelineTitle}</figcaption>
      <ol className="mt-5">
        {h.pipeline.map((stage, index) => (
          <li key={stage.step} className="relative flex gap-4 pb-5 last:pb-0">
            {index < h.pipeline.length - 1 && (
              <span aria-hidden className="absolute left-[11px] top-7 h-[calc(100%-1.5rem)] w-px bg-white/10" />
            )}
            <span
              style={{ animationDelay: `${index * 0.45}s` }}
              className="pipeline-step font-geist-mono flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/15 text-[11px] text-zinc-400"
            >
              {index + 1}
            </span>
            <div>
              <p className="text-sm font-medium text-zinc-100">{stage.step}</p>
              <p className="font-geist-mono mt-0.5 text-xs text-zinc-400">{stage.detail}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-6 rounded-lg border border-cyan-300/15 bg-cyan-300/[0.05] px-3 py-2 font-geist-mono text-xs text-cyan-200">
        {h.pipelineResult}
      </p>
    </figure>
  )
}

// A small paper lantern, the course's mark (same drawing as on database.suleymankilinc.com).
function LanternMark() {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" aria-hidden>
      <line x1="12" y1="0.5" x2="12" y2="3" stroke="#b96a07" strokeWidth="1.2" />
      <rect x="8.5" y="3" width="7" height="2" rx="0.8" fill="#7c4a05" />
      <ellipse cx="12" cy="11.9" rx="7" ry="7" fill="#f8b740" stroke="#b96a07" strokeWidth="1.1" />
      <g fill="none" stroke="rgba(124,74,5,0.55)" strokeWidth="0.9">
        <path d="M12 5v13.8" />
        <path d="M8.6 5.9c-1.7 3.6-1.7 8.4 0 12" />
        <path d="M15.4 5.9c1.7 3.6 1.7 8.4 0 12" />
      </g>
      <rect x="9" y="18.4" width="6" height="1.8" rx="0.7" fill="#7c4a05" />
      <line x1="12" y1="20.2" x2="12" y2="23.5" stroke="#df8a0c" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}

// A miniature of the course page: a query and the table it returns. Drawn in code, so it stays
// sharp at any size and needs no screenshot file.
function PaperLanternPreview() {
  const { t } = useLanguage()
  const rows = [
    ['Programming', '1'],
    ['Game Design', '1'],
    ['Art', '2'],
    ['Audio', '2'],
  ]

  return (
    <a
      href={links.paperLanternSite}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.featured.paperLantern.imageAlt}
      className="block transition-opacity hover:opacity-90"
    >
      <BrowserFrame url="database.suleymankilinc.com">
        <div className="bg-[#0c0a09] p-5 sm:p-6" aria-hidden>
          <p className="font-geist-mono flex items-center gap-2 text-xs text-amber-100/90">
            <LanternMark />
            <span>
              paper-lantern<span className="text-amber-400">.</span>db
            </span>
          </p>
          <p className="font-geist-mono mt-5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-[13px] text-zinc-200">
            <span className="text-amber-300">SELECT</span> * <span className="text-amber-300">FROM</span> departments;
          </p>
          <div className="mt-3 overflow-hidden rounded-lg border border-white/10">
            <table className="font-geist-mono w-full text-[12px]">
              <thead>
                <tr className="bg-white/[0.04] text-zinc-400">
                  <th className="px-3 py-1.5 text-left font-medium">department_name</th>
                  <th className="px-3 py-1.5 text-left font-medium">floor</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([name, floor]) => (
                  <tr key={name} className="border-t border-white/[0.06] text-zinc-200">
                    <td className="px-3 py-1.5">{name}</td>
                    <td className="px-3 py-1.5">{floor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="font-geist-mono mt-3 text-[11px] text-zinc-500">4 rows × 2 columns = 8 values</p>
        </div>
      </BrowserFrame>
    </a>
  )
}

export default function FeaturedProjects({ perfhub, paperLantern }: { perfhub: PerfHubFigures; paperLantern: PaperLanternFigures }) {
  const { t, language } = useLanguage()
  const f = t.featured
  const percent = (value: string) => asPercent(value, language)
  const perfhubValues = {
    fittedError: percent(perfhub.fittedError),
    derivedError: percent(perfhub.derivedError),
    within10: percent(perfhub.within10),
    measurements: perfhub.measurements,
    games: perfhub.games,
    gameplayError: percent(perfhub.gameplayError),
  }
  const paperLanternValues = { written: paperLantern.written, planned: paperLantern.planned }

  // To add another project, append a <CaseStudy> here and its text to both locale files.
  return (
    <section id="projects" className="font-geist scroll-mt-20 px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHeading title={f.title} subtitle={f.subtitle} />

        <div className="space-y-6">
          <Reveal>
            <CaseStudy
              id="perfhub"
              accent="--cyan-400"
              tag={f.perfhub.tag}
              name={f.perfhub.name}
              problem={f.perfhub.problem}
              built={f.perfhub.built}
              measured={fill(f.perfhub.measured, perfhubValues)}
              metrics={[
                { value: perfhub.games, label: f.perfhub.metrics.games },
                { value: perfhub.measurements, label: f.perfhub.metrics.measurements },
                { value: perfhubValues.fittedError, label: f.perfhub.metrics.error },
              ]}
              stack={['Python', 'TypeScript', 'GitHub Actions']}
              actions={
                <>
                  <ButtonLink href={links.perfhubSite} variant="primary" external>
                    {f.liveSite}
                    <ArrowUpRightIcon />
                  </ButtonLink>
                  <ButtonLink href={links.perfhubRepo} external>
                    <GitHubIcon />
                    {f.source}
                  </ButtonLink>
                  <ButtonLink href="/explore/perfhub">
                    {f.perfhub.explore3d}
                  </ButtonLink>
                </>
              }
              media={
                <a href={links.perfhubSite} target="_blank" rel="noopener noreferrer" className="block transition-opacity hover:opacity-90">
                  <BrowserFrame url="perfhub.suleymankilinc.com">
                    <Image
                      src={PERFHUB_SCREENSHOT}
                      alt={f.perfhub.imageAlt}
                      width={1600}
                      height={1000}
                      sizes="(min-width: 1152px) 560px, (min-width: 1024px) 48vw, 100vw"
                      className="h-auto w-full"
                    />
                  </BrowserFrame>
                </a>
              }
            />
          </Reveal>

          <Reveal>
            <CaseStudy
              id="halcyon"
              accent="--violet"
              tag={f.halcyon.tag}
              name={f.halcyon.name}
              note={f.halcyon.formerly}
              problem={f.halcyon.problem}
              built={f.halcyon.built}
              measured={f.halcyon.measured}
              metrics={f.halcyon.metrics}
              stack={['Python', 'Ollama', 'faster-whisper', 'Piper TTS', 'PyTorch · CUDA']}
              actions={
                <>
                  <ButtonLink href={links.halcyonDownload} variant="primary">
                    <ArrowDownIcon />
                    {f.halcyon.download}
                  </ButtonLink>
                  <ButtonLink href={links.halcyonRepo} external>
                    <GitHubIcon />
                    {f.source}
                  </ButtonLink>
                  <ButtonLink href={links.halcyonReleases} external>
                    {f.halcyon.releaseNotes}
                    <ArrowUpRightIcon />
                  </ButtonLink>
                  <ButtonLink href="/explore/halcyon">{f.halcyon.explore3d}</ButtonLink>
                  <p className="mt-1 w-full max-w-xl text-xs leading-relaxed text-zinc-400">{f.halcyon.downloadNote}</p>
                </>
              }
              media={<HalcyonPipeline />}
            />
          </Reveal>

          <Reveal>
            <CaseStudy
              id="paper-lantern"
              accent="--amber"
              tag={f.paperLantern.tag}
              name={f.paperLantern.name}
              note={f.paperLantern.note}
              problem={f.paperLantern.problem}
              built={f.paperLantern.built}
              measured={f.paperLantern.measured}
              measuredLabel={f.paperLantern.measuredLabel}
              metrics={f.paperLantern.metrics.map(metric => ({ value: fill(metric.value, paperLanternValues), label: fill(metric.label, paperLanternValues) }))}
              stack={['PostgreSQL', 'PGlite · WebAssembly', 'React', 'TypeScript', 'Docker']}
              actions={
                <>
                  <ButtonLink href={links.paperLanternSite} variant="primary" external>
                    {f.paperLantern.open}
                    <ArrowUpRightIcon />
                  </ButtonLink>
                  <ButtonLink href={links.paperLanternRepo} external>
                    <GitHubIcon />
                    {f.source}
                  </ButtonLink>
                </>
              }
              media={<PaperLanternPreview />}
            />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
