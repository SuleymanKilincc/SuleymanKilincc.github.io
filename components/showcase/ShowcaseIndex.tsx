'use client'

import { useLanguage } from '@/contexts/LanguageContext'
import { ArrowUpRightIcon, Reveal, SectionHeading } from '@/components/ui'
import { StadiumFacts } from './StadiumAbout'

// The list of showcases. The stadium is the first one.
export default function ShowcaseIndex() {
  const { t } = useLanguage()
  const s = t.showcase
  const href = '/showcase/santiago-bernabeu'
  return (
    <section className="font-geist px-4 pb-24 pt-32 sm:px-6 sm:pt-40">
      <div className="mx-auto max-w-6xl">
        <SectionHeading as="h1" title={s.title} subtitle={s.subtitle} />
        <Reveal>
          <a href={href} className="theme-dark group relative block overflow-hidden rounded-2xl border border-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60">
            <img src="/showcase/bernabeu/poster.webp" alt={s.stadium.posterAlt} width={1600} height={900} fetchPriority="high" className="aspect-[4/5] w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.02] sm:aspect-[16/9]" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent sm:via-black/10" />
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
              <p className="text-sm text-cyan-200">{s.stadium.tag}</p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">{s.stadium.name}</h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-200">{s.stadium.card}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-lg bg-zinc-50 px-4 py-2.5 text-sm font-medium text-zinc-950 transition-colors group-hover:bg-cyan-100">
                  {s.open}
                  <ArrowUpRightIcon />
                </span>
                {s.stadium.badges.map(badge => (
                  <span key={badge} className="font-geist-mono rounded-md border border-white/20 bg-black/40 px-2 py-1 text-[0.6875rem] text-zinc-200">
                    {badge}
                  </span>
                ))}
              </div>
            </div>
          </a>
        </Reveal>
        <Reveal className="halo mt-12 max-w-4xl">
          <h2 className="mb-6 text-xl font-semibold tracking-tight text-zinc-50">{s.about.title}</h2>
          <StadiumFacts />
        </Reveal>
      </div>
    </section>
  )
}
