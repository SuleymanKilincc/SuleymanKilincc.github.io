'use client'

import { useLanguage } from '@/contexts/LanguageContext'
import { GitHubIcon, LinkedInIcon, MailIcon, links } from '@/components/ui'

export default function Footer() {
  const { t } = useLanguage()

  return (
    <footer className="halo font-geist border-t border-white/[0.06] px-4 py-8 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-zinc-400 sm:flex-row">
        <p suppressHydrationWarning>
          © {new Date().getFullYear()} {t.footer.rights} · {t.footer.built}
        </p>
        <div className="flex items-center gap-4">
          <a href={links.email} aria-label="Email" className="hover:text-zinc-200">
            <MailIcon />
          </a>
          <a href={links.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="hover:text-zinc-200">
            <LinkedInIcon />
          </a>
          <a href={links.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="hover:text-zinc-200">
            <GitHubIcon />
          </a>
        </div>
      </div>
    </footer>
  )
}
