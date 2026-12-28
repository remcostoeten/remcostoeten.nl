import { IntentLink } from '@/core/components/ui/intent-link'
import type { BlogPost } from '@/types/semantics'

import { formatPostDate } from '../data/posts'
import { TipDismiss } from './tip-dismiss'

type Props = {
    posts: readonly BlogPost[]
}

const DAY_MS = 86_400_000

function dayOf(date: string) {
    return Date.parse(`${date}T00:00:00Z`) / DAY_MS
}

/**
 * @name PostStrip
 * @description Timeline of every post as a bar on a date axis, from the first post to the newest. A bar's height is its reading time; hovering one shows its title and date.
 * @example <PostStrip posts={getPosts()} />
 */
export function PostStrip({ posts }: Props) {
    if (posts.length < 2) return null
    const first = dayOf(posts.at(-1)!.publishedAt)
    const span = Math.max(1, dayOf(posts[0].publishedAt) - first)
    const longest = Math.max(...posts.map((post) => post.readMinutes))
    const firstYear = Number(posts.at(-1)!.publishedAt.slice(0, 4))
    const lastYear = Number(posts[0].publishedAt.slice(0, 4))
    const years = Array.from({ length: lastYear - firstYear }, (_, index) => firstYear + index + 1)
    const months = Array.from({ length: (lastYear - firstYear + 1) * 12 }, (_, index) => {
        const year = firstYear + Math.floor(index / 12)
        const month = String((index % 12) + 1).padStart(2, '0')
        return ((dayOf(`${year}-${month}-01`) - first) / span) * 100
    }).filter((left) => left > 0 && left < 100)

    return (
        <figure className='post-strip relative pt-6' aria-label='Posts on a timeline'>
            <TipDismiss />
            <div className='relative h-20 border-b border-(--color-border-subtle)'>
                {years.map((year) => {
                    const left = ((dayOf(`${year}-01-01`) - first) / span) * 100
                    return (
                        <span
                            aria-hidden='true'
                            className='absolute bottom-0 h-full border-l border-dashed border-(--color-border-subtle)'
                            key={year}
                            style={{ left: `${left}%` }}
                        >
                            <span className='absolute -top-4 left-1.5 font-mono text-[10px] text-muted-foreground'>
                                {year}
                            </span>
                        </span>
                    )
                })}
                {months.map((left) => (
                    <span
                        aria-hidden='true'
                        className='absolute bottom-0 h-1.5 w-px bg-(--color-border-subtle)'
                        key={left}
                        style={{ left: `${left}%` }}
                    />
                ))}
                {posts.map((post) => {
                    const left = ((dayOf(post.publishedAt) - first) / span) * 100
                    const height = 18 + (post.readMinutes / longest) * 82
                    const anchor =
                        left > 70 ? 'right-0' : left < 30 ? 'left-0' : 'left-1/2 -translate-x-1/2'
                    return (
                        <IntentLink
                            className='post-strip-bar group absolute bottom-0 flex w-3 -translate-x-1/2 justify-center outline-none'
                            href={`/blog/${post.slug}`}
                            key={post.slug}
                            style={{ left: `${left}%`, height: `${height}%` }}
                        >
                            <span className='block h-full w-[3px] rounded-t-[1px] bg-muted-foreground/45 transition-colors duration-150 group-hover:bg-foreground group-focus-visible:bg-foreground' />
                            <span
                                className={`post-strip-tip pointer-events-none absolute bottom-full mb-2 w-max ${anchor} max-w-56 rounded-[4px] border border-(--color-border-subtle) bg-(--color-card-bg) px-2 py-1.5 text-left`}
                            >
                                <span className='block font-mono text-[10px] text-muted-foreground'>
                                    {formatPostDate(post.publishedAt)}
                                </span>
                                <span className='mt-0.5 block text-[12px] leading-4 text-foreground'>
                                    {post.title}
                                </span>
                            </span>
                        </IntentLink>
                    )
                })}
            </div>
            <figcaption className='mt-2 flex justify-between font-mono text-[10px] text-muted-foreground'>
                <span>{formatPostDate(posts.at(-1)!.publishedAt)}</span>
                <span>bar height = minutes to read</span>
                <span>{formatPostDate(posts[0].publishedAt)}</span>
            </figcaption>
        </figure>
    )
}
