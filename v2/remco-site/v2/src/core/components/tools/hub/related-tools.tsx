import { IntentLink } from '@/core/components/ui/intent-link'

import { RELATED_TOOLS } from '../constants/related-tools'
import { getToolBySlug } from '../constants/tools'
import type { ToolSlug } from '../constants/tools'

type Props = {
    slug: ToolSlug
}

export function RelatedTools({ slug }: Props) {
    const tools = RELATED_TOOLS[slug].flatMap((related) => getToolBySlug(related) ?? [])
    if (tools.length === 0) return null

    return (
        <ul className='grid grid-cols-1 gap-2 @xl:grid-cols-3'>
            {tools.map((tool) => {
                const Icon = tool.icon
                return (
                    <li key={tool.slug} className='flex'>
                        <IntentLink
                            className='ai-trigger group/related flex w-full flex-col gap-1.5 rounded-sm border border-(--color-border-subtle) bg-(--color-card-bg) p-3 transition-colors duration-150 outline-none hover:border-foreground/25 focus-visible:border-foreground/45'
                            href={`/tools/${tool.slug}`}
                        >
                            <span className='flex items-center gap-2 text-sm font-medium text-foreground'>
                                <Icon
                                    aria-hidden='true'
                                    className='size-3.5 text-muted-foreground transition-colors duration-150 group-hover/related:text-foreground'
                                />
                                {tool.name}
                            </span>
                            <span className='line-clamp-2 text-[13px] text-muted-foreground'>
                                {tool.description}
                            </span>
                        </IntentLink>
                    </li>
                )
            })}
        </ul>
    )
}
