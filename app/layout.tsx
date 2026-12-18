import './globals.css'
import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import SpaceWaves from '@/components/SpaceWaves'
import CardGlow from '@/components/CardGlow'
import Wormhole from '@/components/Wormhole'
import { Chakra_Petch, Geist, Geist_Mono } from 'next/font/google'

const geist = Geist({ subsets: ['latin', 'latin-ext'], variable: '--font-geist' })
const geistMono = Geist_Mono({ subsets: ['latin', 'latin-ext'], variable: '--font-geist-mono' })
// Headings only: squared letterforms with a console feel, to go with the ribbons.
const display = Chakra_Petch({ weight: ['500', '600'], subsets: ['latin', 'latin-ext'], variable: '--font-display' })

// Cloudflare Web Analytics: page views per URL, no cookies, so no consent banner.
// The site token is public by design (it ships in every page). It is only included in
// Netlify's production builds, so local runs and deploy previews don't count as visits.
// BUILD_CONTEXT comes from next.config.js, which fixes it at build time.
const ANALYTICS_TOKEN =
  process.env.BUILD_CONTEXT === 'production'
    ? process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN ?? '1dbb7ccc850743ac9c1b5c7a395191aa'
    : undefined

const description =
  'Software engineering student at Fırat University, on Erasmus+ at Politechnika Częstochowska from February 2027 and open to internships. Creator of PerfHub and Halcyon.'

export const metadata: Metadata = {
  metadataBase: new URL('https://suleymankilinc.com'),
  title: 'Süleyman Kılınç · Software Engineering Student',
  description,
  openGraph: {
    title: 'Süleyman Kılınç · Software Engineering Student',
    description,
    type: 'website',
    url: '/',
    siteName: 'Süleyman Kılınç',
    locale: 'en_US',
    alternateLocale: 'tr_TR',
  },
  twitter: { card: 'summary_large_image' },
  alternates: {
    types: { 'application/rss+xml': [{ url: '/blog/rss.xml', title: 'Süleyman Kılınç · Blog' }] },
  },
}

export const viewport: Viewport = {
  themeColor: '#0a0a0f',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${geist.variable} ${geistMono.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        {/* Runs before the first paint, so a saved light theme never flashes dark */}
        <script
          dangerouslySetInnerHTML={{
            __html: "try{if(localStorage.getItem('theme')==='light')document.documentElement.dataset.theme='light'}catch(e){}",
          }}
        />
      </head>
      <body>
        <SpaceWaves />
        <CardGlow />
        <Wormhole />
        {children}
        {ANALYTICS_TOKEN && (
          <Script
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: ANALYTICS_TOKEN })}
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  )
}
