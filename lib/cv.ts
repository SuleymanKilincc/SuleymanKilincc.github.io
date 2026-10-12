import { existsSync } from 'fs'
import path from 'path'

// Drop the PDFs into public/cv/ and the download buttons appear on the next build.
// The Turkish file is optional; Turkish visitors get the English CV without it.
const FILES = {
  en: 'Suleyman-Kilinc-CV.pdf',
  tr: 'Suleyman-Kilinc-CV-TR.pdf',
}

export type CvLinks = { en?: string; tr?: string }

export function getCvLinks(): CvLinks {
  const links: CvLinks = {}
  for (const [language, file] of Object.entries(FILES) as [keyof CvLinks, string][]) {
    if (existsSync(path.join(process.cwd(), 'public', 'cv', file))) {
      links[language] = `/cv/${file}`
    }
  }
  return links
}
