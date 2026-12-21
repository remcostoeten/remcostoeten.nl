import { PostList } from '@/core/components/blog/components/post-list'
import { getPosts } from '@/core/components/blog/data/posts'
import { BackLink } from '@/core/components/status/back-link'
import { StatusPage } from '@/core/components/status/status-page'
import { TornBook } from '@/core/components/status/torn-book/torn-book'
import { IntentLink } from '@/core/components/ui/intent-link'
import { notFoundMetadata } from '@/core/seo/metadata'

export const metadata = notFoundMetadata('Post not found')

export default function BlogNotFound() {
    const posts = getPosts().slice(0, 5)

    return (
        <StatusPage
            action={<BackLink href='/blog' label='Back to blog' />}
            art={<TornBook />}
            crumb='Not found'
            lead="This post or topic doesn't exist, or it is no longer published."
            parents={[{ href: '/blog', label: 'Blog' }]}
            title='Post not found'
        >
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
        </StatusPage>
    )
}
