import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import PerfHubExplore from '@/components/explore/PerfHubExplore'
import { LanguageProvider } from '@/contexts/LanguageContext'
import { SOCIAL_IMAGE } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'PerfHub, taken apart · Süleyman Kılınç',
  description: 'A graphics card and a processor in 3D: take them apart and see what PerfHub does with each part.',
  openGraph: {
    title: 'PerfHub, taken apart · Süleyman Kılınç',
    description: 'A graphics card and a processor in 3D: take them apart and see what PerfHub does with each part.',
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
