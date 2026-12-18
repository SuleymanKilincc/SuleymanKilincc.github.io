import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import HalcyonExplore from '@/components/explore/HalcyonExplore'
import { LanguageProvider } from '@/contexts/LanguageContext'
import { SOCIAL_IMAGE, alternatesFor } from '@/lib/seo'

const description = 'Follow one spoken sentence through Halcyon, the on-device voice assistant, with the timings measured on a laptop GPU.'

export const metadata: Metadata = {
  title: 'Halcyon, one spoken turn · Süleyman Kılınç',
  description,
  alternates: alternatesFor('/explore/halcyon'),
  openGraph: {
    title: 'Halcyon, one spoken turn · Süleyman Kılınç',
    description,
    url: '/explore/halcyon',
    images: [SOCIAL_IMAGE],
  },
}

export default function HalcyonExplorePage() {
  return (
    <LanguageProvider>
      <main className="relative min-h-screen">
        <Navbar />
        <HalcyonExplore />
        <Footer />
      </main>
    </LanguageProvider>
  )
}
