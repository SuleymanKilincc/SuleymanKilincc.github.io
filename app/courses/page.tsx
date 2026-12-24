import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import CoursesPage from '@/components/courses/CoursesPage'
import { LanguageProvider } from '@/contexts/LanguageContext'
import { getCourseFigures } from '@/lib/courseFigures'
import { SOCIAL_IMAGE, alternatesFor } from '@/lib/seo'

const title = 'Courses · Süleyman Kılınç'
const description = 'Free courses in English and Turkish, one short lesson a day: databases on a real PostgreSQL in your browser, and hardware from electric current to AI data centres with 3D models.'

export const metadata: Metadata = {
  title,
  description,
  alternates: alternatesFor('/courses'),
  openGraph: { title, description, url: '/courses', images: [SOCIAL_IMAGE] },
}

export default async function Courses() {
  const figures = await getCourseFigures()
  return (
    <LanguageProvider>
      <main className="relative min-h-screen">
        <Navbar />
        <CoursesPage figures={figures} />
        <Footer />
      </main>
    </LanguageProvider>
  )
}
