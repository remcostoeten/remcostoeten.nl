import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { BlogIndex } from '@/core/components/blog/components/blog-index'
import { getTopic, getTopics, topicSlug } from '@/core/components/blog/data/posts'
import { PageHeader } from '@/core/components/ui/page-header'
import { SectionBand } from '@/core/components/ui/section-band'
import { notFoundMetadata, pageSEO } from '@/core/seo/metadata'
import type { BlogTopic } from '@/types/semantics'

type Props = {
    params: Promise<{ topic: string }>
}

const TOPIC_LEADS: Record<BlogTopic, string> = {
    Engineering:
        'Write-ups on how I build things: types, databases, performance and open source tools.',
    Guides: 'Step-by-step guides for setups that took me too long to get right the first time.',
    Personal: 'Release notes, build logs and the occasional opinion.'
}

export function generateStaticParams() {
    return getTopics().map((topic) => ({ topic: topic.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { topic } = await params
    const archive = getTopic(topic)
    if (!archive) return notFoundMetadata('Topic not found')

    return pageSEO({
        title: `${archive.name} posts`,
        description: `${archive.posts.length} ${archive.name.toLowerCase()} posts by Remco Stoeten. ${TOPIC_LEADS[archive.name]}`,
        path: `/blog/topics/${topicSlug(archive.name)}`
    })
}

export default async function TopicPage({ params }: Props) {
    const { topic } = await params
    const archive = getTopic(topic)
    if (!archive) notFound()

    return (
        <>
            <PageHeader
                lead={TOPIC_LEADS[archive.name]}
                meta={`${archive.posts.length} ${archive.posts.length === 1 ? 'post' : 'posts'}`}
                title={archive.name}
                trail={[
                    { href: '/blog', label: 'Blog' },
                    { href: `/blog/topics/${topicSlug(archive.name)}`, label: archive.name }
                ]}
            />
            <SectionBand />
            <section className='ps-sec' data-shown=''>
                <header className='ps-head'>
                    <h2>The logbook</h2>
                    <span className='ps-meta'>{archive.name.toLowerCase()} only</span>
                </header>
                <div className='ps-body'>
                    <BlogIndex active={archive.name} posts={archive.posts} />
                </div>
            </section>
        </>
    )
}
