import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { PostBody } from '@/core/components/blog/components/post-body'
import { formatPostDate, getPost, topicSlug } from '@/core/components/blog/data/posts'
import { SectionBand } from '@/core/components/ui/section-band'

import { Harness } from './harness'

export const metadata: Metadata = {
    title: 'Personal software hero prototypes',
    robots: { index: false, follow: false }
}

const SLUG = 'personal-software-is-so-back'

type Props = {
    searchParams: Promise<{ v?: string }>
}

async function Picked({ searchParams }: Props) {
    const { v } = await searchParams
    const post = getPost(SLUG)
    if (!post) notFound()
    return (
        <Harness
            lead={post.summary}
            meta={
                <>
                    <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time>
                    {` · ${post.readMinutes} min read`}
                </>
            }
            requested={Number(v)}
            title={post.title}
            trail={[
                { href: '/blog', label: 'Blog' },
                { href: `/blog/topics/${topicSlug(post.topic)}`, label: post.topic },
                { href: `/blog/${post.slug}`, label: post.title }
            ]}
        />
    )
}

export default function Page({ searchParams }: Props) {
    return (
        <>
            <Suspense>
                <Picked searchParams={searchParams} />
            </Suspense>
            <SectionBand />
            <article className='ps-sec' data-shown=''>
                <div className='ps-body pt-0'>
                    <PostBody slug={SLUG} />
                </div>
            </article>
        </>
    )
}
