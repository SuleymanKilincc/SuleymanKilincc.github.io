'use client'

import Image from 'next/image'
import { ReactNode, useState } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import { Reveal, SectionHeading, ButtonLink, GitHubIcon, ArrowUpRightIcon, ArrowDownIcon, links } from '@/components/ui'
import type { PerfHubFigures } from '@/lib/perfhubFigures'

type Metric = { value: string; label: string }

const PERFHUB_SCREENSHOT = 'https://raw.githubusercontent.com/SuleymanKilincc/perfhub-ai/main/screenshots/results.png'

function fill(template: string, values: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match)
}

function CaseStudy({
  id,
  tag,
  name,
  note,
  problem,
  built,
  measured,
  metrics,
  stack,
  actions,
  media,
}: {
  id: string
  tag: string
  name: string
  note?: string
  problem: string
  built: string
  measured: string
  metrics: Metric[]
  stack: string[]
  actions: ReactNode
  media: ReactNode
}) {
  const { t } = useLanguage()
  const labels = t.featured.labels
  const [expanded, setExpanded] = useState(false)
  const moreId = `${id}-more`

  // Phones get header and metrics, then the picture, then the problem, with the rest
  // behind "Read more". From lg up the text sits beside the media and is always open.
  // The id doubles as an anchor, so old links to /#perfhub still land on the project.
  return (
    <article id={id} className="scroll-mt-24 grid gap-6 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 sm:p-8 lg:grid-cols-[1fr_1.05fr] lg:gap-x-10 lg:[grid-template-areas:'head_media'_'body_media']">
      <div className="lg:[grid-area:head]">
        <p className="font-geist-mono text-xs text-cyan-300/80">{tag}</p>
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

      <div className="min-w-0 lg:self-start lg:pt-1 lg:[grid-area:media]">{media}</div>

      <div className="flex flex-col lg:[grid-area:body]">
        <dl className="text-[15px] leading-relaxed">
          <div>
            <dt className="text-sm font-medium text-zinc-100">{labels.problem}</dt>
            <dd className="mt-1 text-zinc-400">{problem}</dd>
          </div>
          <div id={moreId} className={`mt-5 space-y-5 ${expanded ? '' : 'hidden lg:block'}`}>
            {[
              [labels.built, built],
              [labels.measured, measured],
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
          className="mt-3 inline-flex items-center gap-1.5 self-start text-sm text-cyan-200 hover:text-cyan-100 lg:hidden"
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
    <div className="overflow-hidden rounded-xl border border-white/10 bg-zinc-900/60">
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
    <figure className="rounded-xl border border-white/10 bg-zinc-900/60 p-5 sm:p-6">
      <figcaption className="font-geist-mono text-[11px] text-zinc-400">{h.pipelineTitle}</figcaption>
      <ol className="mt-5">
        {h.pipeline.map((stage, index) => (
          <li key={stage.step} className="relative flex gap-4 pb-5 last:pb-0">
            {index < h.pipeline.length - 1 && (
              <span aria-hidden className="absolute left-[11px] top-7 h-[calc(100%-1.5rem)] w-px bg-white/10" />
            )}
            <span className="font-geist-mono flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/15 text-[11px] text-zinc-400">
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

export default function FeaturedProjects({ perfhub }: { perfhub: PerfHubFigures }) {
  const { t, language } = useLanguage()
  const f = t.featured
  const percent = (value: string) => (language === 'tr' ? `%${value.replace('.', ',')}` : `${value}%`)
  const perfhubValues = {
    fittedError: percent(perfhub.fittedError),
    derivedError: percent(perfhub.derivedError),
    within10: percent(perfhub.within10),
    measurements: perfhub.measurements,
    games: perfhub.games,
  }

  // To add a third project, append another <CaseStudy> here and its text to both locale files.
  return (
    <section id="projects" className="font-geist scroll-mt-20 px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHeading eyebrow={f.eyebrow} title={f.title} subtitle={f.subtitle} />

        <div className="space-y-6">
          <Reveal>
            <CaseStudy
              id="perfhub"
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
              tag={f.halcyon.tag}
              name={f.halcyon.name}
              note={f.halcyon.formerly}
              problem={f.halcyon.problem}
              built={f.halcyon.built}
              measured={f.halcyon.measured}
              metrics={f.halcyon.metrics}
              stack={['Python', 'Ollama', 'faster-whisper', 'Piper TTS', 'PyTorch · CUDA']}
              actions={
                <ButtonLink href={links.halcyonRepo} variant="primary" external>
                  <GitHubIcon />
                  {f.source}
                  <ArrowUpRightIcon />
                </ButtonLink>
              }
              media={<HalcyonPipeline />}
            />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
