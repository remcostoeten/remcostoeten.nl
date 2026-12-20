import { BlogIndex } from '@/core/components/blog/components/blog-index'
import { BLOG_DESCRIPTION, getPosts } from '@/core/components/blog/data/posts'
import { PageHeader } from '@/core/components/ui/page-header'
import { SectionBand } from '@/core/components/ui/section-band'
import { pageSEO } from '@/core/seo/metadata'

export const metadata = pageSEO({
    title: 'Blog',
    description:
        'Posts by Remco Stoeten on TypeScript, React, Next.js, Postgres, Docker, CLI tools and the things he builds and ships.',
    path: '/blog'
})

export default function Blog() {
    const posts = getPosts()

    return (
        <>
            <PageHeader
                lead={BLOG_DESCRIPTION}
                meta={`${posts.length} posts`}
                title='Blog'
                trail={[{ href: '/blog', label: 'Blog' }]}
            />
            <SectionBand />
            <section className='ps-sec' data-shown=''>
                <header className='ps-head'>
                    <h2>The logbook</h2>
                    <span className='ps-meta'>newest first</span>
                </header>
                <div className='ps-body'>
                    <BlogIndex posts={posts} />
                </div>
            </section>
        </>
    )
}
