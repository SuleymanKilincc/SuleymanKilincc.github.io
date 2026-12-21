import { ImageResponse } from 'next/og'
import { MARK_COLORS, MARK_DOT, MARK_S_PATH, MARK_S_TRANSFORM, MARK_VIEWBOX } from '@/lib/brandMark'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

// Same mark as app/icon.svg, on a full square: iOS rounds the corners itself.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: MARK_COLORS.background }}>
        <svg width="180" height="180" viewBox={MARK_VIEWBOX}>
          <path transform={MARK_S_TRANSFORM} fill={MARK_COLORS.letter} d={MARK_S_PATH} />
          <circle cx={MARK_DOT.cx} cy={MARK_DOT.cy} r={MARK_DOT.r} fill={MARK_COLORS.dot} />
        </svg>
      </div>
    ),
    size,
  )
}

export const dynamic = 'force-static'
