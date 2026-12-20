import { IntentLink } from '@/core/components/ui/intent-link'
import type { BlogPost } from '@/types/semantics'

import { formatPostDate } from '../data/posts'

type Props = {
    posts: readonly BlogPost[]
    showTopic?: boolean
}

export function PostList({ posts, showTopic = true }: Props) {
    return (
        <div className='ps-card'>
            <div className='ps-card-in'>
                <ul className='divide-y divide-(--color-border-subtle)'>
                    {posts.map((post) => (
                        <li key={post.slug}>
                            <IntentLink
                                className='group block px-4 py-4 transition-colors outline-none hover:bg-(--color-card-bg) focus-visible:bg-(--color-card-bg)'
                                href={`/blog/${post.slug}`}
                            >
                                <span className='block text-[15px] leading-6 text-foreground underline decoration-transparent underline-offset-3 transition-colors group-hover:decoration-foreground/40'>
                                    {post.title}
                                </span>
                                {post.summary ? (
                                    <span className='mt-1 line-clamp-2 block text-[13px] leading-relaxed text-muted-foreground'>
                                        {post.summary}
                                    </span>
                                ) : null}
                                <span className='mt-2 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11px] text-muted-foreground'>
                                    <time dateTime={post.publishedAt}>
                                        {formatPostDate(post.publishedAt)}
                                    </time>
                                    <span>{post.readMinutes} min read</span>
                                    {showTopic ? <span>{post.topic}</span> : null}
                                </span>
                            </IntentLink>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    )
}
