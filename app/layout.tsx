import './globals.css'
import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'

const geist = Geist({ subsets: ['latin', 'latin-ext'], variable: '--font-geist' })
const geistMono = Geist_Mono({ subsets: ['latin', 'latin-ext'], variable: '--font-geist-mono' })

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
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`}>
      <body>{children}</body>
    </html>
  )
}
