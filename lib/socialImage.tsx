import { ImageResponse } from 'next/og'
import { MARK_COLORS, MARK_DOT, MARK_S_PATH, MARK_S_TRANSFORM, MARK_VIEWBOX } from '@/lib/brandMark'

// The preview image shown when the site is shared on LinkedIn, Slack, X and so on.
// Rendered once at build time by app/opengraph-image.tsx and app/twitter-image.tsx.

const SOCIAL_SIZE = { width: 1200, height: 630 }

const TEXT = {
  status: 'Open to internships · 2027',
  name: 'Süleyman Kılınç',
  role: 'Software engineering student · Fırat University',
  facts: ['Erasmus+ · Częstochowa, Feb 2027', 'PerfHub', 'Halcyon', 'English · B2'],
  domain: 'suleymankilinc.com',
}

// The default ImageResponse font has no "ı" or "ę", so Geist is loaded from Google
// Fonts, subset to exactly the characters on the image.
async function loadGoogleFont(family: string, weight: number, text: string): Promise<ArrayBuffer | null> {
  try {
    const url = `https://fonts.googleapis.com/css2?family=${family}:wght@${weight}&text=${encodeURIComponent(text)}`
    const css = await (await fetch(url)).text()
    const source = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)
    if (!source) return null
    const response = await fetch(source[1])
    return response.ok ? await response.arrayBuffer() : null
  } catch {
    return null
  }
}

export async function renderSocialImage() {
  const sans = [TEXT.status, TEXT.name, TEXT.role].join('')
  const mono = [...TEXT.facts, TEXT.domain].join('')
  const [geistSemibold, geistRegular, geistMono] = await Promise.all([
    loadGoogleFont('Geist', 600, sans),
    loadGoogleFont('Geist', 400, sans),
    loadGoogleFont('Geist+Mono', 400, mono),
  ])
  const fonts = [
    geistSemibold && { name: 'Geist', data: geistSemibold, weight: 600 as const, style: 'normal' as const },
    geistRegular && { name: 'Geist', data: geistRegular, weight: 400 as const, style: 'normal' as const },
    geistMono && { name: 'Geist Mono', data: geistMono, weight: 400 as const, style: 'normal' as const },
  ].filter(Boolean) as { name: string; data: ArrayBuffer; weight: 400 | 600; style: 'normal' }[]

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          background: '#0a0a0f',
          backgroundImage: 'radial-gradient(ellipse 900px 420px at 50% -80px, rgba(34, 211, 238, 0.14), transparent)',
          fontFamily: 'Geist',
          color: '#fafafa',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <svg width="76" height="76" viewBox={MARK_VIEWBOX}>
            <rect x="1" y="1" width="62" height="62" rx="15" fill={MARK_COLORS.background} stroke="#ffffff" strokeOpacity="0.14" strokeWidth="2" />
            <path transform={MARK_S_TRANSFORM} fill={MARK_COLORS.letter} d={MARK_S_PATH} />
            <circle cx={MARK_DOT.cx} cy={MARK_DOT.cy} r={MARK_DOT.r} fill={MARK_COLORS.dot} />
          </svg>
          <div style={{ display: 'flex', fontFamily: 'Geist Mono', fontSize: 26, color: '#a1a1aa' }}>{TEXT.domain}</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              alignSelf: 'flex-start',
              gap: 12,
              padding: '8px 18px',
              borderRadius: 999,
              border: '1px solid rgba(52, 211, 153, 0.3)',
              background: 'rgba(52, 211, 153, 0.08)',
              color: '#6ee7b7',
              fontSize: 24,
            }}
          >
            <div style={{ width: 12, height: 12, borderRadius: 999, background: '#34d399' }} />
            {TEXT.status}
          </div>
          <div style={{ display: 'flex', marginTop: 28, fontSize: 92, fontWeight: 600, letterSpacing: '-0.03em', lineHeight: 1 }}>
            {TEXT.name}
          </div>
          <div style={{ display: 'flex', marginTop: 20, fontSize: 36, color: '#a1a1aa' }}>{TEXT.role}</div>
        </div>

        <div style={{ display: 'flex', gap: 14 }}>
          {TEXT.facts.map(fact => (
            <div
              key={fact}
              style={{
                display: 'flex',
                padding: '10px 18px',
                borderRadius: 10,
                border: '1px solid rgba(255, 255, 255, 0.12)',
                background: 'rgba(255, 255, 255, 0.03)',
                fontFamily: 'Geist Mono',
                fontSize: 24,
                color: '#d4d4d8',
              }}
            >
              {fact}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...SOCIAL_SIZE, fonts },
  )
}
