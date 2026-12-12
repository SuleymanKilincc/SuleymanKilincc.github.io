'use client'

import { useLanguage } from '@/contexts/LanguageContext'
import { Reveal, SectionHeading } from '@/components/ui'

export default function Skills() {
  const { t } = useLanguage()
  const s = t.skills

  return (
    <section id="skills" className="font-geist scroll-mt-20 px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHeading title={s.title} />

        <div className="surface grid overflow-hidden rounded-2xl border border-white/[0.08] sm:grid-cols-2 lg:grid-cols-4">
          {s.groups.map((group, index) => (
            <Reveal key={group.name} delay={index * 0.05} className="p-6 shadow-[0_0_0_0.5px_rgb(var(--overlay)/0.1)]">
              <h3 className="font-geist-mono text-xs uppercase tracking-[0.15em] text-zinc-400">{group.name}</h3>
              <ul className="mt-4 space-y-2">
                {group.items.map(item => (
                  <li key={item} className="text-zinc-200">
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>

        <Reveal className="halo mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <span className="text-zinc-400">{s.spokenTitle}</span>
          {s.spoken.map(item => (
            <span key={item} className="font-geist-mono rounded-md border border-white/10 px-2.5 py-1 text-xs text-zinc-300">
              {item}
            </span>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
