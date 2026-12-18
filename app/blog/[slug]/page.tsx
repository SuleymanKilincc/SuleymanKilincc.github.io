import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { PostBody } from '@/components/Blog'
import { LanguageProvider } from '@/contexts/LanguageContext'
import { posts, getPost } from '@/content/posts'
import { SOCIAL_IMAGE, SITE_URL, alternatesFor } from '@/lib/seo'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return posts.map(post => ({ slug: post.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug)
  if (!post) return {}
  return {
    title: `${post.en.title} · Süleyman Kılınç`,
    description: post.en.summary,
    alternates: alternatesFor(`/blog/${post.slug}`),
    openGraph: {
      title: post.en.title,
      description: post.en.summary,
      type: 'article',
      publishedTime: post.date,
      url: `/blog/${post.slug}`,
      images: [SOCIAL_IMAGE],
    },
  }
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params
  const post = getPost(slug)
  if (!post) notFound()
  // Tells search engines this is an article, by whom and when
  const article = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.en.title,
    description: post.en.summary,
    datePublished: post.date,
    url: `${SITE_URL}/blog/${post.slug}`,
    author: { '@type': 'Person', name: 'Süleyman Kılınç', url: SITE_URL },
  }

  return (
    <LanguageProvider>
      <main className="relative min-h-screen">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article).replace(/</g, '\\u003c') }} />
        <Navbar />
        <PostBody slug={slug} />
        <Footer />
      </main>
    </LanguageProvider>
  )
}
