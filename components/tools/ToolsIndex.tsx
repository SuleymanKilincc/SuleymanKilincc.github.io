'use client'

import { useLanguage } from '@/contexts/LanguageContext'
import { SectionHeading, ArrowDownIcon, ArrowUpRightIcon } from '@/components/ui'

// The list of tools at the top of /tools. A card jumps to its tool further down the page, or
// opens the tool's own page.
export default function ToolsIndex() {
  const { t } = useLanguage()
  const tools = [
    { id: 'pin-to-prompt', href: '#pin-to-prompt', badges: t.tools.badges, ...t.tools.pin },
    // Only "runs in your browser": its source is public with this site, not as its own project.
    { id: 'leak-check', href: '/tools/leak-check', badges: t.tools.badges.slice(1), ...t.tools.leak },
  ]

  return (
    <section className="halo font-geist px-4 pb-14 pt-32 sm:px-6 sm:pt-40">
      <div className="mx-auto max-w-6xl">
        <SectionHeading as="h1" title={t.tools.title} subtitle={t.tools.subtitle} />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map(tool => (
            <li key={tool.id}>
              <a
                href={tool.href}
                className="surface group flex h-full flex-col rounded-2xl border border-white/[0.08] p-5 transition-colors hover:border-white/20"
              >
                <div className="font-geist-mono flex flex-wrap gap-1.5 text-[0.6875rem] text-zinc-400">
                  {tool.badges.map(badge => (
                    <span key={badge} className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5">
                      {badge}
                    </span>
                  ))}
                </div>
                <h3 className="mt-4 text-lg font-semibold tracking-tight text-zinc-50 group-hover:text-cyan-100">{tool.name}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-400">{tool.card}</p>
                <p className="mt-4 inline-flex items-center gap-1.5 text-sm text-cyan-200">
                  {t.tools.open}
                  {tool.href.startsWith('#') ? <ArrowDownIcon /> : <ArrowUpRightIcon />}
                </p>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
