'use client'

import Link from 'next/link'
import { useLanguage } from '@/contexts/LanguageContext'
import { Reveal, SectionHeading, ArrowUpRightIcon, links } from '@/components/ui'
import { posts } from '@/content/posts'

const AI_POST = posts[0]

export default function HowIUseAI() {
  const { t, language } = useLanguage()
  const a = t.ai

  return (
    <section id="ai" className="font-geist scroll-mt-20 px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <SectionHeading eyebrow={a.eyebrow} title={a.title} subtitle={a.lead} />

        <div className="grid gap-4 sm:grid-cols-2">
          {a.items.map((item, index) => (
            <Reveal key={item.title} delay={index * 0.05} className="h-full">
              <div className="h-full rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6">
                <h3 className="font-medium text-zinc-100">{item.title}</h3>
                <p className="mt-2 leading-relaxed text-zinc-400">{item.body}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-6 grid gap-4 lg:grid-cols-[1fr_1fr]">
          <div className="rounded-2xl border border-white/[0.08] p-6">
            <h3 className="font-geist-mono text-xs uppercase tracking-[0.15em] text-zinc-500">{a.toolsTitle}</h3>
            <ul className="mt-3 space-y-1.5 text-zinc-300">
              {a.tools.map(tool => (
                <li key={tool}>{tool}</li>
              ))}
            </ul>
            <p className="mt-4 text-sm leading-relaxed text-zinc-500">
              {a.evidence}{' '}
              <span className="whitespace-nowrap">
                {a.historyLinks}:{' '}
                <a href={`${links.halcyonRepo}/commits`} target="_blank" rel="noopener noreferrer" className="text-zinc-300 underline decoration-white/20 underline-offset-4 hover:decoration-cyan-300">
                  Halcyon
                </a>
                ,{' '}
                <a href={`${links.perfhubRepo}/commits`} target="_blank" rel="noopener noreferrer" className="text-zinc-300 underline decoration-white/20 underline-offset-4 hover:decoration-cyan-300">
                  PerfHub
                </a>
              </span>
            </p>
          </div>

          <Link
            href={`/blog/${AI_POST.slug}`}
            className="group flex flex-col justify-between rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.04] p-6 transition-colors hover:border-cyan-300/30"
          >
            <div>
              <p className="font-geist-mono text-xs text-cyan-300/80">Blog</p>
              <p className="mt-2 text-lg font-medium text-zinc-50">{AI_POST[language].title}</p>
            </div>
            <p className="mt-6 inline-flex items-center gap-1.5 text-sm text-cyan-200">
              {a.readPost}
              <ArrowUpRightIcon />
            </p>
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
