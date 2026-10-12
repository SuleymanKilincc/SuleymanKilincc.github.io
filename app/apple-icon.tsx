import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

// Same mark as app/icon.svg, on a full square: iOS rounds the corners itself.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#0f0f16' }}>
        <svg width="180" height="180" viewBox="0 0 64 64">
          <path transform="translate(7.503 48.770) scale(0.06082 -0.06082)" fill="#fafafa" d="M306 -12Q230 -12 178.5 12.25Q127 36.5 99.25 77.25Q71.5 118 67 168L193 173.5Q201.5 138 228.5 117.0Q255.5 96 307 96Q355.5 96 379.25 108.25Q403 120.5 403 145Q403 161.5 394.75 172.25Q386.5 183 363.0 191.5Q339.5 200 293 209Q212.5 225.5 165.75 246.75Q119 268 99.0 300.25Q79 332.5 79 380Q79 426.5 103.0 464.25Q127 502 175.25 524.5Q223.5 547 295.5 547Q373.5 547 422.25 521.5Q471 496 496.25 455.5Q521.5 415 528 369L401 363Q396.5 385.5 383.0 402.5Q369.5 419.5 347.5 429.25Q325.5 439 296 439Q250 439 229.5 421.25Q209 403.5 209 380Q209 360 219.75 347.25Q230.5 334.5 257.25 325.5Q284 316.5 332 307Q410.5 292 454.0 271.75Q497.5 251.5 515.25 221.75Q533 192 533 147Q533 97.5 505.75 62.0Q478.5 26.5 427.75 7.25Q377 -12 306 -12Z" />
          <circle cx="47.42" cy="44.50" r="5.0" fill="#67e8f9" />
        </svg>
      </div>
    ),
    size,
  )
}
