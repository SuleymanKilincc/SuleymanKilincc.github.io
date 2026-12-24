'use client'

import { CSSProperties, ReactNode } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import { percent } from '@/components/ui'
import type { PerfHubFigures } from '@/lib/perfhubFigures'
import type { PaperLanternFigures } from '@/lib/paperLanternFigures'

// The figure each project is judged by, beside the name on wide screens. Every number is the
// one its card further down shows, read from the project's own repository at build time.

function Proof({ href, accent, name, value, label, delay, children }: {
  href: string
  accent: string
  name: string
  value: string
  label: string
  delay: number
  children: ReactNode
}) {
  return (
    <li className="fade-up" style={{ animationDelay: `${delay}ms` }}>
      <a
        href={href}
        style={{ '--accent': `var(${accent})` } as CSSProperties}
        className="surface block rounded-2xl border border-white/[0.08] p-4 backdrop-blur-md transition duration-300 hover:border-white/20 motion-safe:hover:-translate-y-0.5"
      >
        <span className="font-geist-mono text-[0.6875rem] text-[rgb(var(--accent))]">{name}</span>
        <span className="font-geist-mono mt-1 block text-2xl font-medium text-zinc-50">{value}</span>
        <span className="block text-xs text-zinc-400">{label}</span>
        <span aria-hidden className="mt-3 block">
          {children}
        </span>
      </a>
    </li>
  )
}

function Meter({ share }: { share: number }) {
  return (
    <span className="block h-1 overflow-hidden rounded-full bg-white/10">
      <span className="meter block h-full rounded-full bg-[rgb(var(--accent))]" style={{ width: `${Math.round(share * 100)}%` }} />
    </span>
  )
}

export default function HeroProof({ perfhub, paperLantern }: { perfhub: PerfHubFigures; paperLantern: PaperLanternFigures }) {
  const { t, language } = useLanguage()
  const f = t.featured
  const voice = f.halcyon.metrics[0]
  const days = f.paperLantern.metrics[0]

  return (
    <ul aria-label={t.hero.proof.label} className="hidden flex-col gap-3 lg:flex">
      <Proof href="#perfhub" accent="--cyan-400" name={f.perfhub.name} value={percent(perfhub.fittedError, language)} label={f.perfhub.metrics.error} delay={200}>
        <Meter share={Number(perfhub.within10) / 100} />
        <span className="mt-1.5 block text-[0.6875rem] text-zinc-400">{t.hero.proof.within10.replace('{within10}', percent(perfhub.within10, language))}</span>
      </Proof>
      <Proof href="#halcyon" accent="--violet" name={f.halcyon.name} value={voice.value} label={voice.label} delay={300}>
        <span className="flex h-6 items-center gap-[3px]">
          {Array.from({ length: 36 }, (_, i) => (
            <span
              key={i}
              className="voice-bar w-[3px] flex-1 rounded-full bg-[rgb(var(--accent))]"
              style={{ height: `${30 + 70 * Math.abs(Math.sin(i * 0.9) * Math.sin(i * 0.23 + 1))}%`, animationDelay: `${(i % 9) * -0.13}s` }}
            />
          ))}
        </span>
      </Proof>
      <Proof
        href="#paper-lantern"
        accent="--amber"
        name={f.paperLantern.name}
        value={days.value.replace('{written}', paperLantern.written).replace('{planned}', paperLantern.planned)}
        label={days.label}
        delay={400}
      >
        <Meter share={Number(paperLantern.written) / Number(paperLantern.planned)} />
      </Proof>
    </ul>
  )
}
