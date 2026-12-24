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
import CoursesStrip from '@/components/courses/CoursesStrip'
import { getCourseFigures } from '@/lib/courseFigures'
import { getCvLinks } from '@/lib/cv'
import { links } from '@/lib/links'
import { SITE_URL, alternatesFor } from '@/lib/seo'
import type { Metadata } from 'next'

export const metadata: Metadata = { alternates: alternatesFor('/') }

// Tells search engines who this site is about, and which other pages are the same person, so a
// search for the name is more likely to land here than on someone with a similar name.
const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Süleyman Kılınç',
  url: SITE_URL,
  jobTitle: 'Software engineering student',
  description: 'Software engineering student at Fırat University, creator of PerfHub and Halcyon.',
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Fırat University' },
  knowsAbout: ['Software engineering', 'Machine learning', 'On-device speech recognition'],
  sameAs: [links.github, links.linkedin],
}

export default async function Home() {
  const [perfhub, courses] = await Promise.all([getPerfHubFigures(), getCourseFigures()])
  const cv = getCvLinks()

  return (
    <LanguageProvider>
      <main className="relative">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, '\\u003c') }} />
        <Navbar />
        <Hero cv={cv} perfhub={perfhub} />
        <FeaturedProjects perfhub={perfhub} />
        <CoursesStrip figures={courses} />
        <About />
        <Skills />
        <HowIUseAI />
        <Contact cv={cv} />
        <Footer />
      </main>
    </LanguageProvider>
  )
}
