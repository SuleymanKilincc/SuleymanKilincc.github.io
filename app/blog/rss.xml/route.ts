import { posts } from '@/content/posts'

export const dynamic = 'force-static'

const SITE = 'https://suleymankilinc.com'

function escape(text: string) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

// English feed; each item links to the post, which also has a Turkish version
export function GET() {
  const items = posts
    .map(post => {
      const url = `${SITE}/blog/${post.slug}`
      return `    <item>
      <title>${escape(post.en.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(`${post.date}T12:00:00Z`).toUTCString()}</pubDate>
      <description>${escape(post.en.summary)}</description>
    </item>`
    })
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Süleyman Kılınç · Blog</title>
    <link>${SITE}/blog</link>
    <description>Notes on building and measuring software.</description>
    <language>en</language>
    <atom:link href="${SITE}/blog/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`

  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
