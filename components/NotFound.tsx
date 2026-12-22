'use client'

import { useLanguage } from '@/contexts/LanguageContext'
import { ButtonLink } from '@/components/ui'

export default function NotFound() {
  const { t } = useLanguage()
  const n = t.notFound

  return (
    <section className="halo font-geist flex min-h-[70svh] flex-col items-center justify-center px-4 pb-24 pt-32 text-center sm:px-6">
      <p className="font-geist-mono text-sm text-cyan-200">404</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">{n.title}</h1>
      <p className="mt-4 max-w-md leading-relaxed text-zinc-400">{n.text}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/" variant="primary">
          {n.home}
        </ButtonLink>
        <ButtonLink href="/#projects">{n.projects}</ButtonLink>
        <ButtonLink href="/blog">{n.blog}</ButtonLink>
      </div>
    </section>
  )
}
