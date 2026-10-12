'use client'

import { useLanguage } from '@/contexts/LanguageContext'
import { Reveal, ButtonLink, GitHubIcon, LinkedInIcon, MailIcon, FileIcon, cvFor, links } from '@/components/ui'
import type { CvLinks } from '@/lib/cv'

export default function Contact({ cv }: { cv: CvLinks }) {
  const { t, language } = useLanguage()
  const c = t.contact
  const cvHref = cvFor(cv, language)

  return (
    <section id="contact" className="font-geist scroll-mt-20 px-4 py-20 sm:px-6 sm:py-28">
      <Reveal className="mx-auto max-w-6xl">
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.02] px-6 py-14 sm:px-12 sm:py-20">
          <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-400/[0.08] blur-3xl" />
          <p className="font-geist-mono text-xs uppercase tracking-[0.2em] text-cyan-300/80">{c.eyebrow}</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-50 sm:text-5xl">{c.title}</h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-zinc-400">{c.desc}</p>

          <a
            href={links.email}
            className="font-geist-mono mt-8 inline-block break-all text-lg text-zinc-100 underline decoration-white/20 underline-offset-8 transition-colors hover:decoration-cyan-300 sm:text-2xl"
          >
            {links.emailAddress}
          </a>

          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href={links.email} variant="primary">
              <MailIcon />
              {c.email}
            </ButtonLink>
            {cvHref && (
              <ButtonLink href={cvHref} download>
                <FileIcon />
                {c.cv}
              </ButtonLink>
            )}
            <ButtonLink href={links.linkedin} external>
              <LinkedInIcon />
              {c.linkedin}
            </ButtonLink>
            <ButtonLink href={links.github} external>
              <GitHubIcon />
              {c.github}
            </ButtonLink>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
