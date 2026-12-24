'use client'

import Image from 'next/image'
import { useLanguage } from '@/contexts/LanguageContext'
import { BrowserFrame, CaseStudy, fill } from '@/components/CaseStudy'
import { Reveal, SectionHeading, ButtonLink, GitHubIcon, ArrowUpRightIcon, ArrowDownIcon, links, percent as asPercent } from '@/components/ui'
import type { PerfHubFigures } from '@/lib/perfhubFigures'

const PERFHUB_SCREENSHOT = 'https://raw.githubusercontent.com/SuleymanKilincc/perfhub-ai/main/screenshots/results.png'

// Two pictures of Halcyon's own window, one in each of its themes, taken from the running app.
function HalcyonScreens() {
  const { t } = useLanguage()
  const shots = t.featured.halcyon.shots

  return (
    <div className="space-y-5">
      {[
        { src: '/halcyon/answer.webp', ...shots.answer },
        { src: '/halcyon/asks-first.webp', ...shots.asksFirst },
      ].map(shot => (
        <figure key={shot.src}>
          <a href={shot.src} target="_blank" rel="noopener noreferrer" className="block transition-opacity hover:opacity-90">
            <Image
              src={shot.src}
              alt={shot.alt}
              width={1455}
              height={939}
              sizes="(min-width: 1152px) 560px, (min-width: 1024px) 48vw, 100vw"
              className="h-auto w-full rounded-xl border border-white/10"
            />
          </a>
          <figcaption className="mt-2 text-xs leading-relaxed text-zinc-400">{shot.caption}</figcaption>
        </figure>
      ))}
    </div>
  )
}

export default function FeaturedProjects({ perfhub }: { perfhub: PerfHubFigures }) {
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

  // To add another project, append a <CaseStudy> here and its text to both locale files.
  // Courses have a page of their own: components/courses/CoursesPage.tsx.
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
              media={<HalcyonScreens />}
            />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
