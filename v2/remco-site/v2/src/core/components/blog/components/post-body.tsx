import { cacheLife } from 'next/cache'

import { loadPostContent } from '../data/post-content'
import { getPost } from '../data/posts'
import { mdxComponents } from './mdx-components'

import '../styles/blog.css'

type Props = {
    slug: string
}

export async function PostBody({ slug }: Props) {
    'use cache'
    cacheLife('max')

    const post = getPost(slug)
    if (!post) return null

    const Content = await loadPostContent(post)

    return (
        <div className='ps-prose blog-prose'>
            <Content components={mdxComponents} />
        </div>
    )
}
