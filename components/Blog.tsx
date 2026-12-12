'use client'

import Link from 'next/link'
import { useLanguage } from '@/contexts/LanguageContext'
import { SectionHeading, ArrowUpRightIcon } from '@/components/ui'
import { posts, getPost, Block } from '@/content/posts'

function formatDate(date: string, language: 'en' | 'tr') {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function BlogIndex() {
  const { t, language } = useLanguage()
  const b = t.blog

  return (
    <section className="halo font-geist px-4 pb-24 pt-32 sm:px-6 sm:pt-40">
      <div className="mx-auto max-w-3xl">
        <SectionHeading eyebrow={b.eyebrow} title={b.title} subtitle={b.subtitle} />
        <a href="/blog/rss.xml" className="font-geist-mono -mt-6 mb-8 inline-block text-xs text-zinc-400 hover:text-cyan-200">
          {b.rss} ↗
        </a>
        <ul className="divide-y divide-white/[0.06] border-y border-white/[0.06]">
          {posts.map(post => (
            <li key={post.slug}>
              <Link href={`/blog/${post.slug}`} className="group block py-7">
                <p className="font-geist-mono text-xs text-zinc-400">
                  {formatDate(post.date, language)} · {post.readingMinutes} {b.minRead}
                </p>
                <h2 className="mt-2 text-xl font-semibold tracking-tight text-zinc-50 group-hover:text-cyan-100">{post[language].title}</h2>
                <p className="mt-2 leading-relaxed text-zinc-400">{post[language].summary}</p>
                <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-cyan-200">
                  {b.readMore}
                  <ArrowUpRightIcon />
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

// Post text may contain links written as [label](https://...); everything else stays plain text.
const LINK = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g

function Inline({ text }: { text: string }) {
  const parts: React.ReactNode[] = []
  let last = 0
  for (const match of Array.from(text.matchAll(LINK))) {
    const start = match.index ?? 0
    if (start > last) parts.push(text.slice(last, start))
    parts.push(
      <a
        key={start}
        href={match[2]}
        target="_blank"
        rel="noopener noreferrer"
        className="text-cyan-200 underline decoration-cyan-200/30 underline-offset-4 hover:decoration-cyan-200"
      >
        {match[1]}
      </a>,
    )
    last = start + match[0].length
  }
  if (last < text.length) parts.push(text.slice(last))
  return <>{parts}</>
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case 'h2':
      return <h2 className="mt-12 text-xl font-semibold tracking-tight text-zinc-50 sm:text-2xl">{block.text}</h2>
    case 'p':
      return (
        <p className="mt-5 leading-[1.8] text-zinc-300">
          <Inline text={block.text} />
        </p>
      )
    case 'quote':
      return (
        <blockquote className="mt-6 border-l-2 border-cyan-300/60 pl-5 text-lg leading-relaxed text-zinc-200">{block.text}</blockquote>
      )
    case 'ul':
      return (
        <ul className="mt-5 list-disc space-y-2 pl-5 leading-relaxed text-zinc-300 marker:text-zinc-600">
          {block.items.map(item => (
            <li key={item}>
              <Inline text={item} />
            </li>
          ))}
        </ul>
      )
  }
}

export function PostBody({ slug }: { slug: string }) {
  const { t, language } = useLanguage()
  const post = getPost(slug)
  if (!post) return null
  const content = post[language]

  // The browser's print dialog saves the page as a PDF. The file name comes from the page
  // title, so it is set to the post slug for the duration of the dialog.
  const downloadPdf = () => {
    const previous = document.title
    document.title = post.slug
    const restore = () => {
      document.title = previous
      window.removeEventListener('afterprint', restore)
    }
    window.addEventListener('afterprint', restore)
    window.print()
  }

  return (
    <article className="post-article halo font-geist px-4 pb-24 pt-32 sm:px-6 sm:pt-40">
      <div className="mx-auto max-w-2xl">
        <Link href="/blog" className="text-sm text-zinc-400 hover:text-zinc-200 print:hidden">
          ← {t.blog.back}
        </Link>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <p className="font-geist-mono text-xs text-zinc-400">
            {formatDate(post.date, language)} · {post.readingMinutes} {t.blog.minRead}
          </p>
          <button
            type="button"
            onClick={downloadPdf}
            className="font-geist-mono inline-flex items-center gap-1.5 rounded-md border border-white/10 px-2.5 py-1 text-xs text-zinc-300 transition-colors hover:border-cyan-300/40 hover:text-zinc-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 print:hidden"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3v12m0 0l-4-4m4 4l4-4M4 21h16" />
            </svg>
            {t.blog.downloadPdf}
          </button>
        </div>
        <p className="font-geist-mono hidden text-xs print:block">suleymankilinc.com/blog/{post.slug}</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">{content.title}</h1>
        <p className="mt-5 text-lg leading-relaxed text-zinc-400">{content.summary}</p>
        <div className="mt-4 border-t border-white/[0.06] pt-2">
          {content.blocks.map((block, index) => (
            <BlockView key={index} block={block} />
          ))}
        </div>
        <div className="mt-16 flex flex-wrap gap-6 border-t border-white/[0.06] pt-6 text-sm print:hidden">
          <Link href="/blog" className="text-zinc-400 hover:text-zinc-100">
            ← {t.blog.back}
          </Link>
          <Link href="/" className="text-zinc-400 hover:text-zinc-100">
            {t.blog.home}
          </Link>
        </div>
      </div>
    </article>
  )
}
