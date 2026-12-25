'use client'

import { useCallback, useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useLanguage, Language } from '@/contexts/LanguageContext'
import ThemeSwitch from '@/components/ThemeSwitch'
import WorldPicker from '@/components/WorldPicker'
import { WORMHOLE_EVENT } from '@/components/Wormhole'

function LanguageSwitch() {
  const { language, setLanguage, t } = useLanguage()
  const options: Language[] = ['en', 'tr']

  return (
    <div role="group" aria-label={t.nav.language} className="flex rounded-lg border border-white/10 bg-white/[0.03] p-0.5 font-geist-mono text-xs">
      {options.map(option => (
        <button
          key={option}
          onClick={() => setLanguage(option)}
          aria-pressed={language === option}
          className={`rounded-md px-2.5 py-1 uppercase transition-colors ${
            language === option ? 'bg-zinc-50 text-zinc-950' : 'text-zinc-400 hover:text-zinc-100'
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  )
}

// The cube that marks the 3D entry
function CubeIcon() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
      <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
    </svg>
  )
}

export default function Navbar() {
  const { t } = useLanguage()
  const [isOpen, setIsOpen] = useState(false)
  const [worldsOpen, setWorldsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [reading, setReading] = useState('') // the home page section under the reader's eyes

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8)
      // A section counts once its top has passed the upper third of the screen.
      const line = window.innerHeight * 0.35
      let current = ''
      for (const id of ['projects', 'courses', 'about', 'skills', 'ai', 'contact']) {
        const element = document.getElementById(id)
        if (element && element.getBoundingClientRect().top <= line) current = id
      }
      // The last section is too short to reach the line.
      if (current && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = 'contact'
      setReading(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // On the blog and tools pages, section links have to go back to the home page first
  const pathname = usePathname()
  const onHome = pathname === '/'
  const section = (id: string) => (onHome ? `#${id}` : `/#${id}`)
  const items = [
    { id: 'projects', href: section('projects'), label: t.nav.projects },
    { id: 'courses', href: '/courses', label: t.nav.courses },
    { id: 'about', href: section('about'), label: t.nav.about },
    { id: 'skills', href: section('skills'), label: t.nav.skills },
    { id: 'ai', href: section('ai'), label: t.nav.ai },
    { id: 'showcase', href: '/showcase', label: t.nav.showcase },
    { id: 'blog', href: '/blog', label: t.nav.blog },
    { id: 'tools', href: '/tools', label: t.nav.tools },
    { id: 'game', href: '/game/', label: t.nav.game },
    { id: 'contact', href: section('contact'), label: t.nav.contact },
  ]
  const active = onHome ? reading : (pathname.split('/')[1] ?? '')

  const closeWorlds = useCallback(() => setWorldsOpen(false), [])
  const enter = (href: string, name: string) => {
    setWorldsOpen(false)
    // Already there: nothing to travel to
    if (pathname.replace(/\/$/, '') === href) return
    window.dispatchEvent(new CustomEvent(WORMHOLE_EVENT, { detail: { href, label: t.worlds.entering.replace('{name}', name) } }))
  }
  const worldsButton = (extra: string, afterClick?: () => void) => (
    <button
      type="button"
      onClick={() => {
        afterClick?.()
        setWorldsOpen(true)
      }}
      aria-haspopup="dialog"
      className={`font-geist-mono inline-flex items-center gap-1.5 rounded-md border border-cyan-300/40 bg-cyan-300/10 px-2.5 py-1 text-xs text-cyan-200 transition-colors hover:bg-cyan-300/20 ${extra}`}
    >
      <CubeIcon />
      {t.nav.threeD}
    </button>
  )

  return (
    <>
    <nav
      className={`font-geist fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || isOpen ? 'border-b border-white/[0.06] bg-page/80 backdrop-blur-xl' : 'border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <a href={onHome ? '#top' : '/'} className="font-geist-mono text-sm font-medium text-zinc-100">
          süleyman<span className="text-cyan-300">.</span>kılınç
        </a>

        <div className="hidden items-center gap-2.5 lg:flex xl:gap-4">
          {items.map(item => (
            <a
              key={item.href}
              href={item.href}
              aria-current={active === item.id ? 'true' : undefined}
              className={`relative whitespace-nowrap text-[0.8125rem] transition-colors hover:text-zinc-50 xl:text-sm ${active === item.id ? 'text-zinc-50' : 'text-zinc-400'}`}
            >
              {item.label}
              {active === item.id && (
                <motion.span layoutId="nav-active" aria-hidden className="absolute -bottom-1.5 left-0 right-0 h-0.5 rounded-full bg-cyan-300" />
              )}
            </a>
          ))}
          {worldsButton('')}
          <div className="flex items-center gap-2">
            <ThemeSwitch />
            <LanguageSwitch />
          </div>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeSwitch />
          <LanguageSwitch />
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 text-zinc-300"
            aria-label="Toggle menu"
            aria-expanded={isOpen}
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
              {isOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden lg:hidden"
          >
            <div className="space-y-1 px-4 pb-4">
              {items.map(item => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  aria-current={active === item.id ? 'true' : undefined}
                  className={`block rounded-lg px-2 py-2.5 hover:bg-white/[0.04] hover:text-zinc-50 ${active === item.id ? 'bg-white/[0.05] text-zinc-50' : 'text-zinc-300'}`}
                >
                  {item.label}
                </a>
              ))}
              {worldsButton('mt-2', () => setIsOpen(false))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
    <WorldPicker open={worldsOpen} onClose={closeWorlds} onPick={enter} />
    </>
  )
}
