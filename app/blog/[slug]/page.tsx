import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { PostBody } from '@/components/Blog'
import { LanguageProvider } from '@/contexts/LanguageContext'
import { posts, getPost } from '@/content/posts'
import { SOCIAL_IMAGE } from '@/lib/seo'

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
  if (!getPost(slug)) notFound()

  return (
    <LanguageProvider>
      <main className="relative min-h-screen">
        <Navbar />
        <PostBody slug={slug} />
        <Footer />
      </main>
    </LanguageProvider>
  )
}
