'use client'

import { useLanguage } from '@/contexts/LanguageContext'

export default function Footer() {
  const { t } = useLanguage()
  
  return (
    <footer className="py-12 px-6 bg-[#0a0a0f] border-t border-neon-blue/20 text-center">
      <p className="text-gray-500">
        {t.footer.copyright}
      </p>
    </footer>
  )
}
