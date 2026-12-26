import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { PostBody } from '@/core/components/blog/components/post-body'
import { postHero } from '@/core/components/blog/components/post-hero'
import { PostWord } from '@/core/components/blog/components/post-word'
import {
    formatPostDate,
    getAdjacentPosts,
    getPost,
    getPosts,
    topicSlug
} from '@/core/components/blog/data/posts'
import { blogPostingJsonLd, postImagePath } from '@/core/components/blog/utils/structured-data'
import { IntentLink } from '@/core/components/ui/intent-link'
import { PageHeader } from '@/core/components/ui/page-header'
import { SectionBand } from '@/core/components/ui/section-band'
import { notFoundMetadata, pageSEO } from '@/core/seo/metadata'
import { breadcrumbJsonLd } from '@/core/seo/tool-structured-data'
import type { BlogPost } from '@/types/semantics'

type Props = {
    params: Promise<{ slug: string[] }>
}

type NeighbourProps = {
    post: BlogPost
    label: string
    align?: 'end'
}

export function generateStaticParams() {
    return getPosts().map((post) => ({ slug: post.slug.split('/') }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params
    const post = getPost(slug.join('/'))
    if (!post) return notFoundMetadata('Post not found')

    return pageSEO({
        title: post.title,
        description: post.summary,
        path: `/blog/${post.slug}`,
        image: { url: postImagePath(post.slug), alt: post.title },
        article: {
            publishedTime: post.publishedAt,
            modifiedTime: post.updatedAt,
            section: post.topic,
            tags: post.tags
        }
    })
}

function Neighbour({ post, label, align }: NeighbourProps) {
    return (
        <IntentLink
            className={`ps-card group block outline-none focus-visible:border-foreground/40 ${align === 'end' ? 'sm:text-right' : ''}`}
            href={`/blog/${post.slug}`}
        >
            <span className='ps-card-in flex h-full flex-col gap-3 px-4 py-3'>
                <span
                    className={`flex items-center gap-2 font-mono text-[11px] text-muted-foreground ${align === 'end' ? 'sm:flex-row-reverse' : ''}`}
                >
                    <span
                        aria-hidden='true'
                        className={`transition-transform duration-200 ${align === 'end' ? 'group-hover:translate-x-1' : 'group-hover:-translate-x-1'}`}
                    >
                        {align === 'end' ? '→' : '←'}
                    </span>
                    {label}
                </span>
                <span className='font-reckless text-[17px] leading-6 font-light text-foreground'>
                    {post.title}
                </span>
                <span className='mt-auto font-mono text-[11px] text-muted-foreground'>
                    {post.readMinutes} min read
                </span>
            </span>
        </IntentLink>
    )
}

export default async function BlogPostPage({ params }: Props) {
    const { slug } = await params
    const post = getPost(slug.join('/'))
    if (!post) notFound()

    const { older, newer } = getAdjacentPosts(post.slug)

    return (
        <>
            <script
                type='application/ld+json'
                dangerouslySetInnerHTML={{ __html: blogPostingJsonLd(post) }}
            />
            <script
                type='application/ld+json'
                dangerouslySetInnerHTML={{
                    __html: breadcrumbJsonLd([
                        { name: 'Home', path: '/' },
                        { name: 'Blog', path: '/blog' },
                        { name: post.topic, path: `/blog/topics/${topicSlug(post.topic)}` },
                        { name: post.title, path: `/blog/${post.slug}` }
                    ])
                }}
            />
            <PageHeader
                art={postHero(post.slug)}
                entry={post.word ? <PostWord entry={post.word} /> : undefined}
                lead={post.summary || undefined}
                meta={
                    <>
                        <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time>
                        {` · ${post.readMinutes} min read`}
                    </>
                }
                title={post.title}
                trail={[
                    { href: '/blog', label: 'Blog' },
                    { href: `/blog/topics/${topicSlug(post.topic)}`, label: post.topic },
                    { href: `/blog/${post.slug}`, label: post.title }
                ]}
            />
            <SectionBand />
            <article className='ps-sec' data-shown=''>
                <div className='ps-body pt-0'>
                    <PostBody slug={post.slug} />
                    <footer className='mt-10 flex flex-wrap items-center gap-2 border-t border-(--color-border-subtle) pt-5'>
                        {post.tags.map((tag) => (
                            <span className='tag' key={tag}>
                                {tag}
                            </span>
                        ))}
                    </footer>
                </div>
            </article>
            {older || newer ? (
                <>
                    <SectionBand />
                    <nav aria-label='More posts' className='ps-sec' data-shown=''>
                        <header className='ps-head'>
                            <h2>Keep reading</h2>
                            <Link className='ps-meta ps-crumb' href='/blog'>
                                all posts
                            </Link>
                        </header>
                        <div className='ps-body grid gap-3 sm:grid-cols-2'>
                            {older ? (
                                <Neighbour label='Older' post={older} />
                            ) : (
                                <span aria-hidden='true' />
                            )}
                            {newer ? <Neighbour align='end' label='Newer' post={newer} /> : null}
                        </div>
                    </nav>
                </>
            ) : null}
        </>
    )
}
