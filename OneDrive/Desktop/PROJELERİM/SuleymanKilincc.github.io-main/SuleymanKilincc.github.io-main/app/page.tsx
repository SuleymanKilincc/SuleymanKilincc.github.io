'use client'

import Navbar from '@/components/Navbar'
import Hero3D from '@/components/Hero3D'
import Skills from '@/components/Skills'
import ProjectsSlider from '@/components/ProjectsSlider'
import PerfHubSection from '@/components/PerfHubSection'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'
import { LanguageProvider } from '@/contexts/LanguageContext'

export default function Home() {
  return (
    <LanguageProvider>
      <main className="relative">
        <Navbar />
        <Hero3D />
        <Skills />
        <ProjectsSlider />
        <PerfHubSection />
        <Contact />
        <Footer />
      </main>
    </LanguageProvider>
  )
}
