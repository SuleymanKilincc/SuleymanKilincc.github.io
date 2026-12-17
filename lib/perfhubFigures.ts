// PerfHub's README marks every data-derived figure as <!--v:key-->value<!--/v-->
// and its CI keeps them in sync with the recorded data. Reading them from there
// keeps this page from quoting numbers that have gone stale.

export type PerfHubFigures = {
  games: string
  measurements: string
  fittedError: string
  derivedError: string
  within10: string
  gameplayError: string
}

const README_URL = 'https://raw.githubusercontent.com/SuleymanKilincc/perfhub-ai/main/README.md'

// Values as of December 2026, used only if the README can't be fetched at build time.
const FALLBACK: PerfHubFigures = {
  games: '176',
  measurements: '948',
  fittedError: '6.8',
  derivedError: '50',
  within10: '78',
  gameplayError: '20.4',
}

function readMarker(readme: string, key: string): string | undefined {
  const match = readme.match(new RegExp(`<!--v:${key}-->([^<]+)<!--/v-->`))
  return match?.[1].trim()
}

export async function getPerfHubFigures(): Promise<PerfHubFigures> {
  try {
    const response = await fetch(README_URL, { next: { revalidate: 86400 } })
    if (!response.ok) return FALLBACK
    const readme = await response.text()
    const figures = {
      games: readMarker(readme, 'games'),
      measurements: readMarker(readme, 'measurements'),
      fittedError: readMarker(readme, 'fitted_err'),
      derivedError: readMarker(readme, 'derived_err'),
      within10: readMarker(readme, 'within10'),
      gameplayError: readMarker(readme, 'gameplay_logo_err'),
    }
    // All or nothing: a half-parsed README would mix fresh and stale numbers.
    if (Object.values(figures).some(value => !value)) return FALLBACK
    return figures as PerfHubFigures
  } catch {
    return FALLBACK
  }
}
