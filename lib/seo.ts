// Pages that set their own openGraph replace the root one entirely in Next.js,
// so they have to list the preview image again (app/opengraph-image.tsx).
export const SOCIAL_IMAGE = {
  url: '/opengraph-image',
  width: 1200,
  height: 630,
  alt: 'Süleyman Kılınç, software engineering student, open to internships in 2027',
}

// The share picture of the stadium pages
export const STADIUM_POSTER = {
  url: '/showcase/bernabeu/share.jpg',
  width: 1200,
  height: 630,
  alt: 'View over the pitch of the Santiago Bernabéu from a corner seat',
}

export const SITE_URL = 'https://suleymankilinc.com'

// A page that sets `alternates` replaces the root layout's, so the blog feed link is listed
// again here along with the page's own address, which tells search engines which URL is the
// real one for it.
export function alternatesFor(path: string) {
  return {
    canonical: path,
    types: { 'application/rss+xml': [{ url: '/blog/rss.xml', title: 'Süleyman Kılınç · Blog' }] },
  }
}
