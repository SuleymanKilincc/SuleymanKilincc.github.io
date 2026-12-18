import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import PerfHubExplore from '@/components/explore/PerfHubExplore'
import { LanguageProvider } from '@/contexts/LanguageContext'
import { SOCIAL_IMAGE, alternatesFor } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Inside a graphics card and a processor · Süleyman Kılınç',
  description: 'A graphics card and a processor in 3D: take them apart, see what every part does, and what the PerfHub model uses.',
  alternates: alternatesFor('/explore/perfhub'),
  openGraph: {
    title: 'Inside a graphics card and a processor · Süleyman Kılınç',
    description: 'A graphics card and a processor in 3D: take them apart, see what every part does, and what the PerfHub model uses.',
    url: '/explore/perfhub',
    images: [SOCIAL_IMAGE],
  },
}

export default function PerfHubExplorePage() {
  return (
    <LanguageProvider>
      <main className="relative min-h-screen">
        <Navbar />
        <PerfHubExplore />
        <Footer />
      </main>
    </LanguageProvider>
  )
}
