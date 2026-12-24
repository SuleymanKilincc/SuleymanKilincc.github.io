'use client'

import Image from 'next/image'
import { useLanguage } from '@/contexts/LanguageContext'
import { BrowserFrame, CaseStudy, fill } from '@/components/CaseStudy'
import { Reveal, SectionHeading, ButtonLink, GitHubIcon, ArrowUpRightIcon, links } from '@/components/ui'
import type { CourseFigures } from '@/lib/courseFigures'

// A small paper lantern, the course's mark (same drawing as on database.suleymankilinc.com).
function LanternMark() {
  return (
    <svg width="1.125rem" height="1.125rem" viewBox="0 0 24 24" aria-hidden>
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
          <p className="font-geist-mono mt-5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-[0.8125rem] text-zinc-200">
            <span className="text-amber-300">SELECT</span> * <span className="text-amber-300">FROM</span> departments;
          </p>
          <div className="mt-3 overflow-hidden rounded-lg border border-white/10">
            <table className="font-geist-mono w-full text-[0.75rem]">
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
          <p className="font-geist-mono mt-3 text-[0.6875rem] text-zinc-500">4 rows × 2 columns = 8 values</p>
        </div>
      </BrowserFrame>
    </a>
  )
}

// Every course on one page. To add another, append a <CaseStudy> here, a row in CoursesStrip and
// its text to both locale files.
export default function CoursesPage({ figures }: { figures: CourseFigures }) {
  const { t } = useLanguage()
  const c = t.courses
  const paperLantern = t.featured.paperLantern

  return (
    <section className="halo font-geist px-4 pb-20 pt-32 sm:px-6 sm:pb-28 sm:pt-40">
      <div className="mx-auto max-w-6xl">
        <SectionHeading as="h1" title={c.title} subtitle={c.subtitle} />

        <div className="space-y-6">
          <CaseStudy
            id="paper-lantern"
            accent="--amber"
            tag={paperLantern.tag}
            name={paperLantern.name}
            note={paperLantern.note}
            problem={paperLantern.problem}
            built={paperLantern.built}
            measured={paperLantern.measured}
            measuredLabel={paperLantern.measuredLabel}
            metrics={paperLantern.metrics.map(metric => ({ value: fill(metric.value, figures.database), label: metric.label }))}
            stack={['PostgreSQL', 'PGlite · WebAssembly', 'React', 'TypeScript', 'Docker']}
            actions={
              <>
                <ButtonLink href={links.paperLanternSite} variant="primary" external>
                  {paperLantern.open}
                  <ArrowUpRightIcon />
                </ButtonLink>
                <ButtonLink href={links.paperLanternRepo} external>
                  <GitHubIcon />
                  {t.featured.source}
                </ButtonLink>
              </>
            }
            media={<PaperLanternPreview />}
          />

          <Reveal>
            <CaseStudy
              id="hardware"
              accent="--copper"
              tag={links.hardwareLive ? c.hardware.tag : c.hardware.tagSoon}
              name={c.hardware.name}
              note={c.hardware.note}
              problem={c.hardware.problem}
              built={c.hardware.built}
              measured={c.hardware.measured}
              measuredLabel={c.hardware.measuredLabel}
              metrics={c.hardware.metrics.map(metric => ({ value: fill(metric.value, figures.hardware), label: metric.label }))}
              stack={['Blender', 'three.js', 'React', 'TypeScript']}
              actions={
                links.hardwareLive ? (
                  <>
                    <ButtonLink href={links.hardwareSite} variant="primary" external>
                      {paperLantern.open}
                      <ArrowUpRightIcon />
                    </ButtonLink>
                    <ButtonLink href={links.hardwareRepo} external>
                      <GitHubIcon />
                      {t.featured.source}
                    </ButtonLink>
                  </>
                ) : (
                  <p className="text-sm text-zinc-400">{c.hardware.soon}</p>
                )
              }
              media={
                <Image
                  src="/courses/hardware.webp"
                  alt={c.hardware.imageAlt}
                  width={1600}
                  height={1000}
                  sizes="(min-width: 1152px) 560px, (min-width: 1024px) 48vw, 100vw"
                  className="h-auto w-full rounded-xl border border-white/10"
                />
              }
            />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
