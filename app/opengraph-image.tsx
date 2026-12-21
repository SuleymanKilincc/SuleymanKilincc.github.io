import { renderSocialImage } from '@/lib/socialImage'

export const alt = 'Süleyman Kılınç, software engineering student, open to internships in 2027'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return renderSocialImage()
}

export const dynamic = 'force-static'
