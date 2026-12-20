import { IntentLink } from '@/core/components/ui/intent-link'
import type { BlogPost } from '@/types/semantics'

type Props = {
    posts: readonly BlogPost[]
    showTopic?: boolean
}

type RulerProps = {
    minutes: number
}

const MAX_TICKS = 12

function shortDate(date: string) {
    return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', {
        day: '2-digit',
        month: 'short',
        timeZone: 'UTC'
    })
}

function Ruler({ minutes }: RulerProps) {
    const ticks = Math.min(MAX_TICKS, minutes)
    return (
        <span aria-hidden='true' className='flex h-3 items-end gap-[3px]'>
            {Array.from({ length: ticks }, (_, index) => (
                <span
                    className={`w-px bg-current ${index % 5 === 4 ? 'h-3' : 'h-2'}`}
                    key={index}
                />
            ))}
            {minutes > MAX_TICKS ? <span className='ml-0.5 leading-none'>+</span> : null}
        </span>
    )
}

/**
 * @name PostLedger
 * @description Posts grouped by year as a ledger: date, title with summary, topic and a ruler with one tick per minute of reading.
 * @example <PostLedger posts={getPosts()} />
 */
export function PostLedger({ posts, showTopic = true }: Props) {
    const years = Map.groupBy(posts, (post) => post.publishedAt.slice(0, 4))

    return (
        <div className='grid gap-8'>
            {[...years].map(([year, entries]) => (
                <section
                    aria-label={`Posts from ${year}`}
                    className='grid gap-3 sm:grid-cols-[5.5rem_minmax(0,1fr)]'
                    key={year}
                >
                    <h3 className='font-reckless text-[40px] leading-none font-light tracking-tight text-foreground/20 sm:sticky sm:top-14 sm:self-start'>
                        {year}
                    </h3>
                    <ol className='border-t border-(--color-border-subtle)'>
                        {entries.map((post) => (
                            <li className='border-b border-(--color-border-subtle)' key={post.slug}>
                                <IntentLink
                                    className='group grid grid-cols-[3.25rem_minmax(0,1fr)] gap-x-3 py-4 outline-none sm:grid-cols-[3.25rem_minmax(0,1fr)_auto]'
                                    href={`/blog/${post.slug}`}
                                >
                                    <time
                                        className='pt-1 font-mono text-[11px] text-muted-foreground transition-colors duration-150 group-hover:text-foreground group-focus-visible:text-foreground'
                                        dateTime={post.publishedAt}
                                    >
                                        {shortDate(post.publishedAt)}
                                    </time>
                                    <span className='min-w-0'>
                                        <span className='block font-reckless text-[19px] leading-6 font-light text-foreground/85 transition-colors duration-150 group-hover:text-foreground group-focus-visible:text-foreground'>
                                            {post.title}
                                            <span
                                                aria-hidden='true'
                                                className='ml-1.5 inline-block font-mono text-[13px] text-muted-foreground opacity-0 transition-[opacity,translate] duration-200 group-hover:translate-x-1 group-hover:opacity-100 group-focus-visible:opacity-100'
                                            >
                                                →
                                            </span>
                                        </span>
                                        {post.summary ? (
                                            <span className='mt-1 line-clamp-2 block text-[13px] leading-relaxed text-muted-foreground'>
                                                {post.summary}
                                            </span>
                                        ) : null}
                                    </span>
                                    <span className='col-start-2 mt-2 flex items-center gap-3 font-mono text-[11px] text-muted-foreground sm:col-start-auto sm:mt-0 sm:flex-col sm:items-end sm:gap-1.5 sm:pt-1'>
                                        {showTopic ? <span>{post.topic}</span> : null}
                                        <span
                                            className='flex items-center gap-2'
                                            title={`${post.readMinutes} min read`}
                                        >
                                            <Ruler minutes={post.readMinutes} />
                                            <span>{post.readMinutes}m</span>
                                        </span>
                                    </span>
                                </IntentLink>
                            </li>
                        ))}
                    </ol>
                </section>
            ))}
        </div>
    )
}
