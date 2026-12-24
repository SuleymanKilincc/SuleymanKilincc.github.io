'use client'

import { CSSProperties } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import { Reveal } from '@/components/ui'
import { fill } from '@/components/CaseStudy'
import { links } from '@/lib/links'
import type { CourseFigures } from '@/lib/courseFigures'

// The home page only says that the courses exist; /courses tells the rest.
export default function CoursesStrip({ figures }: { figures: CourseFigures }) {
  const { t } = useLanguage()
  const c = t.courses
  const courses = [
    { anchor: 'paper-lantern', accent: '--amber', ...c.strip.database, days: figures.database, soon: false },
    { anchor: 'hardware', accent: '--copper', ...c.strip.hardware, days: figures.hardware, soon: !links.hardwareLive },
  ]

  return (
    <section id="courses" className="font-geist scroll-mt-20 px-4 pb-20 sm:px-6 sm:pb-28">
      <Reveal className="mx-auto grid max-w-6xl gap-x-12 gap-y-8 border-t border-white/[0.08] pt-10 lg:grid-cols-[18rem_1fr]">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">{c.title}</h2>
          <p className="mt-3 leading-relaxed text-zinc-400">{c.strip.text}</p>
          <a href="/courses" className="mt-4 inline-block text-sm text-cyan-200 hover:text-cyan-100">
            {c.strip.all} <span aria-hidden>→</span>
          </a>
        </div>
        <ul className="divide-y divide-white/[0.08]">
          {courses.map(course => (
            // The id keeps old links to /#paper-lantern working.
            <li key={course.anchor} id={course.anchor} style={{ '--accent': `var(${course.accent})` } as CSSProperties} className="scroll-mt-24 first:-mt-5">
              <a href={`/courses#${course.anchor}`} className="group flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-5">
                <span className="min-w-0 max-w-xl">
                  <span className="block text-lg font-medium text-zinc-50 group-hover:text-[rgb(var(--accent))]">{course.name}</span>
                  <span className="mt-1 block text-[0.9375rem] leading-relaxed text-zinc-400">{course.text}</span>
                </span>
                <span className="font-geist-mono text-sm text-[rgb(var(--accent))]">{course.soon ? c.strip.soon : fill(c.strip.days, course.days)}</span>
              </a>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  )
}
