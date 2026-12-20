import { PostList } from '@/core/components/blog/components/post-list'
import { getPosts } from '@/core/components/blog/data/posts'
import { IntentLink } from '@/core/components/ui/intent-link'
import { PageHeader } from '@/core/components/ui/page-header'
import { SectionBand } from '@/core/components/ui/section-band'
import { notFoundMetadata } from '@/core/seo/metadata'

export const metadata = notFoundMetadata('Post not found')

export default function BlogNotFound() {
    const posts = getPosts().slice(0, 5)

    return (
        <>
            <PageHeader
                lead="This post or topic doesn't exist, or it is no longer published."
                meta='404'
                title='Post not found'
                trail={[
                    { href: '/blog', label: 'Blog' },
                    { href: '/blog/404', label: 'Not found' }
                ]}
            />
            <SectionBand />
            <section aria-labelledby='latest-posts' className='ps-sec' data-shown=''>
                <header className='ps-head'>
                    <h2 id='latest-posts'>Latest posts</h2>
                    <IntentLink className='ps-meta ps-crumb' href='/blog'>
                        all posts
                    </IntentLink>
                </header>
                <div className='ps-body'>
                    <PostList posts={posts} />
                </div>
            </section>
        </>
    )
}
