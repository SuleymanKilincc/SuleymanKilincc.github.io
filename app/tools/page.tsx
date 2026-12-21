import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import ToolsIndex from '@/components/tools/ToolsIndex'
import PinToPrompt from '@/components/tools/PinToPrompt'
import PinpointInstall from '@/components/tools/PinpointInstall'
import { LanguageProvider } from '@/contexts/LanguageContext'
import { SOCIAL_IMAGE, alternatesFor } from '@/lib/seo'

const title = 'Developer tools · Süleyman Kılınç'
const description =
  'Small open-source tools that run in the browser. Visual Pin-to-Prompt: click any element in a live preview and get a structured prompt for Claude Code or Cursor.'

export const metadata: Metadata = {
  title,
  description,
  alternates: alternatesFor('/tools'),
  openGraph: { title, description, url: '/tools', images: [SOCIAL_IMAGE] },
}

export default function ToolsPage() {
  return (
    <LanguageProvider>
      <main className="relative min-h-screen">
        <Navbar />
        <ToolsIndex />
        <PinToPrompt />
        <PinpointInstall />
        <Footer />
      </main>
    </LanguageProvider>
  )
}
