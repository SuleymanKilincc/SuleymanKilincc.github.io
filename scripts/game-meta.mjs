// public/game is a copy of another project's build output, so tags added there by hand would be
// lost the next time it is copied over. They are added to the exported page instead.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const file = 'out/game/index.html'
const url = 'https://suleymankilinc.com/game/'

if (existsSync(file)) {
  const html = readFileSync(file, 'utf8')
  if (!html.includes('rel="canonical"')) {
    const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? 'Silicon Stage'
    const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? ''
    const tags = [
      `<link rel="canonical" href="${url}">`,
      '<meta property="og:type" content="website">',
      `<meta property="og:url" content="${url}">`,
      `<meta property="og:title" content="${title}">`,
      `<meta property="og:description" content="${description}">`,
      '<meta property="og:image" content="https://suleymankilinc.com/opengraph-image">',
      '<meta name="twitter:card" content="summary_large_image">',
    ]
    writeFileSync(file, html.replace('</head>', `  ${tags.join('\n  ')}\n</head>`))
  }
}
