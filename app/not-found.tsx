import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import NotFound from '@/components/NotFound'
import { LanguageProvider } from '@/contexts/LanguageContext'

export const metadata: Metadata = {
  title: 'Page not found · Süleyman Kılınç',
}

export default function NotFoundPage() {
  return (
    <LanguageProvider>
      <main className="relative min-h-screen">
        <Navbar />
        <NotFound />
        <Footer />
      </main>
    </LanguageProvider>
  )
}
