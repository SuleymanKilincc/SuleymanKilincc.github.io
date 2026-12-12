'use client'

import Link from 'next/link'
import { useLanguage } from '@/contexts/LanguageContext'
import { Reveal, SectionHeading, ArrowUpRightIcon, links } from '@/components/ui'
import { posts } from '@/content/posts'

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
              <div className="surface h-full rounded-2xl border border-white/[0.08] p-6">
                <h3 className="font-medium text-zinc-100">{item.title}</h3>
                <p className="mt-2 leading-relaxed text-zinc-400">{item.body}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-6 grid gap-4 lg:grid-cols-[1fr_1fr]">
          <div className="surface rounded-2xl border border-white/[0.08] p-6">
            <h3 className="font-geist-mono text-xs uppercase tracking-[0.15em] text-zinc-400">{a.toolsTitle}</h3>
            <ul className="mt-3 space-y-1.5 text-zinc-300">
              {a.tools.map(tool => (
                <li key={tool}>{tool}</li>
              ))}
            </ul>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400">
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

          <div className="flex flex-col surface rounded-2xl border border-cyan-300/20 bg-gradient-to-b from-cyan-300/[0.05] to-cyan-300/[0.05] p-6">
            <p className="font-geist-mono text-xs text-cyan-300/80">Blog</p>
            <ul className="mt-2 divide-y divide-white/[0.06]">
              {posts.map(post => (
                <li key={post.slug}>
                  <Link href={`/blog/${post.slug}`} className="group flex items-start justify-between gap-4 py-3">
                    <span className="text-zinc-100 group-hover:text-cyan-100">{post[language].title}</span>
                    <span className="mt-1 shrink-0 text-cyan-200">
                      <ArrowUpRightIcon />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/blog" className="mt-auto pt-3 text-sm text-cyan-200 hover:text-cyan-100">
              {a.readPost}
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
