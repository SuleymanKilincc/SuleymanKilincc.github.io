'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import trLocale from '@/locales/tr.json'
import enLocale from '@/locales/en.json'

export type Language = 'en' | 'tr'
type Translations = typeof enLocale

interface LanguageContextType {
  language: Language
  setLanguage: (language: Language) => void
  toggleLanguage: () => void
  t: Translations
}

const STORAGE_KEY = 'language'

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: ReactNode }) {
  // English is the default; a visitor's choice is remembered in this browser.
  const [language, setLanguageState] = useState<Language>('en')

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored === 'tr' || stored === 'en') setLanguageState(stored)
    } catch {}
  }, [])

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const setLanguage = (next: Language) => {
    setLanguageState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {}
  }

  const toggleLanguage = () => setLanguage(language === 'en' ? 'tr' : 'en')

  const t: Translations = language === 'tr' ? trLocale : enLocale

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider')
  }
  return context
}
