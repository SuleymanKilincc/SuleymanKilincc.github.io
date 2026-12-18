import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { BlogIndex } from '@/components/Blog'
import { LanguageProvider } from '@/contexts/LanguageContext'
import { SOCIAL_IMAGE, alternatesFor } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Blog · Süleyman Kılınç',
  description: 'Notes on building and measuring software.',
  alternates: alternatesFor('/blog'),
  openGraph: {
    title: 'Blog · Süleyman Kılınç',
    description: 'Notes on building and measuring software.',
    url: '/blog',
    images: [SOCIAL_IMAGE],
  },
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
