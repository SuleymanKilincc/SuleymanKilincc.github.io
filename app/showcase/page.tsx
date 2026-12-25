import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import ShowcaseIndex from '@/components/showcase/ShowcaseIndex'
import { LanguageProvider } from '@/contexts/LanguageContext'
import { STADIUM_POSTER, alternatesFor } from '@/lib/seo'

const title = 'Showcase · Süleyman Kılınç'
const description = 'Larger 3D pieces that run in the browser. Sit in any seat of the Santiago Bernabéu and look around the stadium in 360°, with path-traced light.'

export const metadata: Metadata = {
  title,
  description,
  alternates: alternatesFor('/showcase'),
  openGraph: { title, description, url: '/showcase', images: [STADIUM_POSTER] },
}

export default function ShowcasePage() {
  return (
    <LanguageProvider>
      <main className="relative min-h-screen">
        <Navbar />
        <ShowcaseIndex />
        <Footer />
      </main>
    </LanguageProvider>
  )
}
