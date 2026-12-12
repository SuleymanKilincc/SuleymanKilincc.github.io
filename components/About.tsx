'use client'

import { useLanguage } from '@/contexts/LanguageContext'
import { Reveal, SectionHeading } from '@/components/ui'

export default function About() {
  const { t } = useLanguage()
  const a = t.about

  return (
    <section id="about" className="font-geist scroll-mt-20 px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHeading eyebrow={a.eyebrow} title={a.title} />

        <div className="halo grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <Reveal>
            <p className="text-lg leading-relaxed text-zinc-300">{a.body}</p>

            <div className="surface mt-8 rounded-2xl border border-emerald-400/20 bg-gradient-to-b from-emerald-400/[0.05] to-emerald-400/[0.05] p-6">
              <h3 className="text-sm font-medium text-emerald-300">{a.lookingTitle}</h3>
              <p className="mt-2 leading-relaxed text-zinc-300">{a.looking}</p>
              <h4 className="mt-5 text-sm font-medium text-emerald-300">{a.availabilityTitle}</h4>
              <dl className="mt-2 grid gap-x-4 gap-y-1.5 text-sm sm:grid-cols-[auto_1fr]">
                {a.availability.map(item => (
                  <div key={item.label} className="contents">
                    <dt className="font-medium text-zinc-100">{item.label}</dt>
                    <dd className="mb-1.5 text-zinc-300 sm:mb-0">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <ol className="relative space-y-8 border-l border-white/10 pl-6">
              {a.timeline.map(item => (
                <li key={item.what} className="relative">
                  <span aria-hidden className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-page bg-cyan-300" />
                  <p className="font-geist-mono text-xs text-zinc-400">{item.when}</p>
                  <p className="mt-1 font-medium text-zinc-100">{item.what}</p>
                  <p className="text-sm text-zinc-400">{item.where}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
