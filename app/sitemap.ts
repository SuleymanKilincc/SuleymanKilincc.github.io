import type { MetadataRoute } from 'next'
import { posts } from '@/content/posts'
import { SITE_URL } from '@/lib/seo'

// Every public page, with the date a post was written so a search engine knows what is new.
export default function sitemap(): MetadataRoute.Sitemap {
  const newest = posts[0]?.date
  return [
    { url: SITE_URL, lastModified: newest, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/blog`, lastModified: newest, changeFrequency: 'weekly', priority: 0.8 },
    ...posts.map(post => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: post.date,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    { url: `${SITE_URL}/courses`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/showcase`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/showcase/santiago-bernabeu`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/tools`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/tools/leak-check`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/game/`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/explore/perfhub`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/explore/halcyon`, changeFrequency: 'monthly', priority: 0.6 },
  ]
}

export const dynamic = 'force-static'
