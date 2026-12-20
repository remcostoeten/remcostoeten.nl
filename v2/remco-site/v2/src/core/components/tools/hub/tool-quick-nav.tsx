import { IntentLink } from '@/core/components/ui/intent-link'

import { getToolsGroupedByCategory, TOOL_CATEGORY_LABELS } from '../constants/tools'

type Props = {
    currentSlug: string
}

export function ToolQuickNav({ currentSlug }: Props) {
    return (
        <nav aria-label='Other tools' className='flex flex-col gap-4'>
            {getToolsGroupedByCategory().map((group) => (
                <div className='flex flex-col gap-2' key={group.category}>
                    <h3 className='font-mono text-[11px] text-muted-foreground'>
                        {TOOL_CATEGORY_LABELS[group.category]}
                    </h3>
                    <ul className='flex flex-wrap gap-2'>
                        {group.tools.map((tool) => {
                            const Icon = tool.icon
                            const current = tool.slug === currentSlug
                            return (
                                <li key={tool.slug}>
                                    <IntentLink
                                        aria-current={current ? 'page' : undefined}
                                        className='ai-trigger tag py-1 font-normal text-muted-foreground outline-none hover:text-foreground focus-visible:border-foreground/40 focus-visible:text-foreground aria-[current=page]:border-foreground/40 aria-[current=page]:text-foreground'
                                        href={`/tools/${tool.slug}`}
                                    >
                                        <Icon aria-hidden='true' className='size-3.5' />
                                        {tool.name}
                                    </IntentLink>
                                </li>
                            )
                        })}
                    </ul>
                </div>
            ))}
        </nav>
    )
}
