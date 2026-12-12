'use client'

import { useEffect } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'

// The theme lives on <html data-theme>, set before the first paint by a script in the layout.
// The icon is picked by CSS from that attribute, so this component keeps no state of its own and
// the desktop and mobile copies can never disagree.
function paintBrowserBar() {
  const light = document.documentElement.dataset.theme === 'light'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#f5f7fb' : '#0a0a0f')
}

export default function ThemeSwitch() {
  const { t } = useLanguage()
  useEffect(paintBrowserBar, [])

  const toggle = () => {
    const root = document.documentElement
    const next = root.dataset.theme === 'light' ? 'dark' : 'light'
    if (next === 'light') root.dataset.theme = 'light'
    else delete root.dataset.theme
    try {
      localStorage.setItem('theme', next)
    } catch {
      // Private windows can refuse storage; the theme then lasts until the page is closed.
    }
    paintBrowserBar()
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={t.nav.theme}
      title={t.nav.theme}
      className="rounded-lg border border-white/10 bg-white/[0.03] p-1.5 text-zinc-400 transition-colors hover:text-zinc-100"
    >
      <svg className="theme-sun h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" viewBox="0 0 24 24" aria-hidden>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
      <svg className="theme-moon h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden>
        <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
      </svg>
    </button>
  )
}
