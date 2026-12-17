import Navbar from '@/components/Navbar'
import Hero from '@/components/Hero'
import FeaturedProjects from '@/components/FeaturedProjects'
import About from '@/components/About'
import Skills from '@/components/Skills'
import HowIUseAI from '@/components/HowIUseAI'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'
import { LanguageProvider } from '@/contexts/LanguageContext'
import { getPerfHubFigures } from '@/lib/perfhubFigures'
import { getPaperLanternFigures } from '@/lib/paperLanternFigures'
import { getCvLinks } from '@/lib/cv'

export default async function Home() {
  const [perfhub, paperLantern] = await Promise.all([getPerfHubFigures(), getPaperLanternFigures()])
  const cv = getCvLinks()

  return (
    <LanguageProvider>
      <main className="relative">
        <Navbar />
        <Hero cv={cv} />
        <FeaturedProjects perfhub={perfhub} paperLantern={paperLantern} />
        <About />
        <Skills />
        <HowIUseAI />
        <Contact cv={cv} />
        <Footer />
      </main>
    </LanguageProvider>
  )
}
