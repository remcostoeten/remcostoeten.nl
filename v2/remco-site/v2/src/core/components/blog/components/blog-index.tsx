import { IntentLink } from '@/core/components/ui/intent-link'
import type { BlogPost, BlogTopic } from '@/types/semantics'

import { getPosts, getTopics } from '../data/posts'
import { PostLedger } from './post-ledger'
import { PostStrip } from './post-strip'

import '../styles/blog.css'

type Props = {
    posts: readonly BlogPost[]
    active?: BlogTopic
}

type ChipProps = {
    href: `/${string}`
    label: string
    count: number
    current: boolean
}

function Chip({ href, label, count, current }: ChipProps) {
    return (
        <IntentLink
            aria-current={current ? 'page' : undefined}
            className={`flex items-baseline gap-1.5 rounded-[4px] border px-2.5 py-1 text-[13px] transition-colors duration-150 outline-none ${
                current
                    ? 'border-foreground/30 bg-foreground text-(--color-page-bg)'
                    : 'border-(--color-border-subtle) text-muted-foreground hover:bg-(--color-card-bg) hover:text-foreground focus-visible:bg-(--color-card-bg) focus-visible:text-foreground'
            }`}
            href={href}
        >
            {label}
            <span className='font-mono text-[10px] opacity-70'>{count}</span>
        </IntentLink>
    )
}

/**
 * @name BlogIndex
 * @description The blog archive: a timeline strip of every post, topic filters and the numbered ledger. The topic pages render it with their topic active.
 * @example <BlogIndex posts={getPosts()} />
 */
export function BlogIndex({ posts, active }: Props) {
    const all = getPosts()

    return (
        <div className='grid gap-8'>
            <PostStrip posts={all} />
            <nav aria-label='Topics' className='flex flex-wrap gap-2'>
                <Chip count={all.length} current={!active} href='/blog' label='All' />
                {getTopics().map((topic) => (
                    <Chip
                        count={topic.count}
                        current={active === topic.name}
                        href={`/blog/topics/${topic.slug}`}
                        key={topic.slug}
                        label={topic.name}
                    />
                ))}
            </nav>
            <PostLedger posts={posts} showTopic={!active} />
        </div>
    )
}
