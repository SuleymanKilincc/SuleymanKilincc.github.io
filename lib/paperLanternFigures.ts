// The Paper Lantern roadmap lists every planned day as a table row and marks the
// written ones with ✅. Counting them at build time keeps the course card from
// quoting a day count that has gone stale.

export type PaperLanternFigures = {
  written: string
  planned: string
}

const ROADMAP_URL = 'https://raw.githubusercontent.com/SuleymanKilincc/paper-lantern-studio-db/main/ROADMAP.md'

// Values as of December 2026, used only if the roadmap can't be fetched at build time.
const FALLBACK: PaperLanternFigures = {
  written: '21',
  planned: '31',
}

export async function getPaperLanternFigures(): Promise<PaperLanternFigures> {
  try {
    // A new address on every build, so a roadmap saved by an earlier build is never reused.
    // (`cache: 'no-store'` would make the page dynamic, which a static export can't build.)
    const response = await fetch(`${ROADMAP_URL}?build=${Date.now()}`, { next: { revalidate: 86400 } })
    if (!response.ok) return FALLBACK
    const roadmap = await response.text()
    const days = roadmap.split('\n').filter(line => /^\|\s*\d+\s*\|/.test(line))
    const written = days.filter(line => line.includes('✅')).length
    // A roadmap that no longer lists its days in this shape would read as 0 of 0.
    if (days.length === 0 || written === 0) return FALLBACK
    return { written: String(written), planned: String(days.length) }
  } catch {
    return FALLBACK
  }
}
