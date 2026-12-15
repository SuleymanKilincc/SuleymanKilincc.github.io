'use client'

import { motion } from 'framer-motion'
import { ReactNode } from 'react'
import type { CvLinks } from '@/lib/cv'

export function cvFor(cv: CvLinks, language: 'en' | 'tr'): string | undefined {
  return cv[language] ?? cv.en
}

export const links = {
  email: 'mailto:kilincsuleyman.dev@gmail.com',
  emailAddress: 'kilincsuleyman.dev@gmail.com',
  github: 'https://github.com/SuleymanKilincc',
  linkedin: 'https://www.linkedin.com/in/suleyman-kilinc-software-dev',
  perfhubSite: 'https://perfhub.suleymankilinc.com',
  perfhubRepo: 'https://github.com/SuleymanKilincc/perfhub-ai',
  halcyonRepo: 'https://github.com/SuleymanKilincc/Halcyon',
  // Always the newest release, so these do not go stale when a new version is published.
  halcyonReleases: 'https://github.com/SuleymanKilincc/Halcyon/releases/latest',
  halcyonDownload: 'https://github.com/SuleymanKilincc/Halcyon/releases/latest/download/HalcyonSetup.exe',
  paperLanternSite: 'https://database.suleymankilinc.com',
  paperLanternRepo: 'https://github.com/SuleymanKilincc/paper-lantern-studio-db',
}

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function SectionHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <Reveal className="halo mb-10 sm:mb-14 max-w-2xl">
      <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-50">{title}</h2>
      {subtitle && <p className="mt-4 text-zinc-400 leading-relaxed">{subtitle}</p>}
    </Reveal>
  )
}

type ButtonProps = {
  href: string
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'ghost'
  external?: boolean
  download?: boolean
}

export function ButtonLink({ href, children, variant = 'secondary', external, download }: ButtonProps) {
  const base =
    'inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60'
  const styles = {
    primary: 'bg-zinc-50 text-zinc-950 hover:bg-cyan-100',
    secondary: 'border border-white/10 bg-white/[0.03] text-zinc-100 hover:border-white/25 hover:bg-white/[0.06]',
    ghost: 'text-zinc-300 hover:text-zinc-50',
  }
  return (
    <a
      href={href}
      className={`${base} ${styles[variant]}`}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...(download ? { download: '' } : {})}
    >
      {children}
    </a>
  )
}

const iconProps = { width: 16, height: 16, 'aria-hidden': true } as const

export function GitHubIcon() {
  return (
    <svg {...iconProps} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  )
}

export function LinkedInIcon() {
  return (
    <svg {...iconProps} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  )
}

export function MailIcon() {
  return (
    <svg {...iconProps} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-10 6L2 7" />
    </svg>
  )
}

export function ArrowUpRightIcon() {
  return (
    <svg {...iconProps} width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 17 17 7M7 7h10v10" />
    </svg>
  )
}

export function MapPinIcon() {
  return (
    <svg {...iconProps} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  )
}

export function FileIcon() {
  return (
    <svg {...iconProps} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M12 12v6M9 15l3 3 3-3" />
    </svg>
  )
}

export function ArrowDownIcon() {
  return (
    <svg {...iconProps} width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 5v14M19 12l-7 7-7-7" />
    </svg>
  )
}
