import { getPaperLanternFigures } from '@/lib/paperLanternFigures'
import { links } from '@/lib/links'

export type LessonCount = { written: string; planned: string }
export type CourseFigures = { database: LessonCount; hardware: LessonCount }

const HARDWARE_ROADMAP = 'https://raw.githubusercontent.com/SuleymanKilincc/paper-lantern-hardware/main/days/roadmap.json'

// Values as of December 2026, used only if the roadmap can't be fetched at build time.
const HARDWARE_FALLBACK: LessonCount = { written: '8', planned: '61' }

async function getHardwareFigures(): Promise<LessonCount> {
  // Until the course is public there is nothing to ask.
  if (!links.hardwareLive) return HARDWARE_FALLBACK
  try {
    const response = await fetch(`${HARDWARE_ROADMAP}?build=${Date.now()}`, { next: { revalidate: 86400 } })
    if (!response.ok) return HARDWARE_FALLBACK
    const { days } = (await response.json()) as { days: { slug: string }[] }
    const written = days.filter(day => day.slug).length
    return written === 0 ? HARDWARE_FALLBACK : { written: String(written), planned: String(days.length) }
  } catch {
    return HARDWARE_FALLBACK
  }
}

export async function getCourseFigures(): Promise<CourseFigures> {
  const [database, hardware] = await Promise.all([getPaperLanternFigures(), getHardwareFigures()])
  return { database, hardware }
}
