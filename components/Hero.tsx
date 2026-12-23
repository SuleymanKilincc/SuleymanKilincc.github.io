'use client'

import { useLanguage } from '@/contexts/LanguageContext'
import { ButtonLink, GitHubIcon, LinkedInIcon, MailIcon, ArrowDownIcon, FileIcon, MapPinIcon, cvFor, links } from '@/components/ui'
import HeroProof from '@/components/HeroProof'
import type { CvLinks } from '@/lib/cv'
import type { PerfHubFigures } from '@/lib/perfhubFigures'
import type { PaperLanternFigures } from '@/lib/paperLanternFigures'

// The entrance animation is plain CSS (see .fade-up in globals.css): the hero is the
// first thing painted, so it must not wait for JavaScript to become visible.
const delay = (ms: number) => ({ animationDelay: `${ms}ms` })

export default function Hero({ cv, perfhub, paperLantern }: { cv: CvLinks; perfhub: PerfHubFigures; paperLantern: PaperLanternFigures }) {
  const { t, language } = useLanguage()
  const cvHref = cvFor(cv, language)

  return (
    <section id="top" className="font-geist relative overflow-hidden">
      {/* Soft accent light behind the name */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-cyan-400/[0.07] blur-3xl" />
      </div>

      <div className="halo relative mx-auto max-w-6xl px-4 pb-20 pt-32 sm:px-6 sm:pb-28 sm:pt-44 lg:grid lg:grid-cols-[1fr_320px] lg:items-center lg:gap-10">
        <div>
        <p
          className="fade-up mb-8 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.06] px-3 py-1 text-xs font-medium text-emerald-300"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          {t.hero.status}
        </p>

        <h1 className="fade-up text-5xl font-semibold tracking-tight text-zinc-50 sm:text-7xl" style={delay(50)}>
          {t.hero.name}
        </h1>
        <p className="fade-up mt-3 text-xl text-zinc-400 sm:text-2xl" style={delay(100)}>
          {t.hero.role}
        </p>

        <p
          className="fade-up mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-zinc-300 sm:text-base"
          style={delay(125)}
        >
          <span className="text-cyan-300">
            <MapPinIcon />
          </span>
          <span className="sr-only">{t.hero.location.label}:</span>
          <span>{t.hero.location.from}</span>
          <span className="text-zinc-400" aria-hidden>
            →
          </span>
          <span className="text-zinc-100">{t.hero.location.to}</span>
          {/* On narrow screens the date wraps to its own line, where a leading dot looks stray */}
          <span className="hidden text-zinc-400 sm:inline" aria-hidden>
            ·
          </span>
          <span className="basis-full pl-6 text-zinc-400 sm:basis-auto sm:pl-0">{t.hero.location.when}</span>
        </p>

        <p className="fade-up mt-8 max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg" style={delay(150)}>
          {t.hero.intro}
        </p>

        <ul className="fade-up mt-8 flex flex-wrap gap-2" style={delay(200)}>
          {t.hero.facts.map(fact => (
            <li
              key={fact}
              className="font-geist-mono rounded-md border border-white/10 bg-page/60 px-2.5 py-1 text-xs text-zinc-300 backdrop-blur-sm"
            >
              {fact}
            </li>
          ))}
        </ul>

        <div className="fade-up mt-10 flex flex-wrap items-center gap-3" style={delay(250)}>
          <ButtonLink href="/game/" variant="primary">
            ▶ {t.hero.cta.demo}
          </ButtonLink>
          <ButtonLink href="#projects" variant="primary">
            {t.hero.cta.projects}
            <ArrowDownIcon />
          </ButtonLink>
          {cvHref && (
            <ButtonLink href={cvHref} download>
              <FileIcon />
              {t.hero.cta.cv}
            </ButtonLink>
          )}
          <ButtonLink href={links.email}>
            <MailIcon />
            {t.hero.cta.email}
          </ButtonLink>
          <ButtonLink href={links.linkedin} external>
            <LinkedInIcon />
            LinkedIn
          </ButtonLink>
          <ButtonLink href={links.github} external>
            <GitHubIcon />
            GitHub
          </ButtonLink>
        </div>
        </div>

        <HeroProof perfhub={perfhub} paperLantern={paperLantern} />
      </div>
    </section>
  )
}
