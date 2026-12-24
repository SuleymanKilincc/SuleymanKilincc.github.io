import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import LeakCheck from '@/components/tools/LeakCheck'
import { LanguageProvider } from '@/contexts/LanguageContext'
import { SOCIAL_IMAGE, alternatesFor } from '@/lib/seo'

const title = 'Screenshot leak check · Süleyman Kılınç'
const description =
  'Find sensitive information in a screenshot and cover it before you share it: ID numbers, IBAN, cards, phone numbers, e-mail, API keys and file paths. The image is read in your browser.'

export const metadata: Metadata = {
  title,
  description,
  alternates: alternatesFor('/tools/leak-check'),
  openGraph: { title, description, url: '/tools/leak-check', images: [SOCIAL_IMAGE] },
}

export default function LeakCheckPage() {
  return (
    <LanguageProvider>
      <main className="relative min-h-screen">
        <Navbar />
        <LeakCheck />
        <Footer />
      </main>
    </LanguageProvider>
  )
}
