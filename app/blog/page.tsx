import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { BlogIndex } from '@/components/Blog'
import { LanguageProvider } from '@/contexts/LanguageContext'

export const metadata: Metadata = {
  title: 'Blog · Süleyman Kılınç',
  description: 'Notes on building and measuring software.',
}

export default function BlogPage() {
  return (
    <LanguageProvider>
      <main className="relative min-h-screen">
        <Navbar />
        <BlogIndex />
        <Footer />
      </main>
    </LanguageProvider>
  )
}
