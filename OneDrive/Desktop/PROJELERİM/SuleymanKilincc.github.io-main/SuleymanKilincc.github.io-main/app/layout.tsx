import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Süleyman | Software Engineer',
  description: 'Modern portfolio of a software engineer specializing in Unity, Java, and hardware architecture',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="tr">
      <body>
        <div className="cyber-grid" />
        <div className="scanline" />
        {children}
      </body>
    </html>
  )
}
