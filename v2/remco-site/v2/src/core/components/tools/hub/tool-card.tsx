import { IntentLink } from '@/core/components/ui/intent-link'

import type { ToolDefinition } from '../types'
import { ToolCategoryBadge } from './tool-category-badge'

type Props = {
    tool: ToolDefinition
}

export function ToolCard({ tool }: Props) {
    const Icon = tool.icon
    return (
        <IntentLink
            className='group ai-trigger ps-card block h-full outline-none focus-visible:border-foreground/40'
            href={`/tools/${tool.slug}`}
        >
            <i aria-hidden='true' className='ps-marks' />
            <span className='ps-card-in flex h-full flex-col gap-3 p-4'>
                <span className='flex items-center justify-between gap-2'>
                    <span className='flex size-8 items-center justify-center rounded-sm border border-(--color-border-subtle) bg-(--color-tag-bg) text-muted-foreground transition-colors group-hover:text-foreground'>
                        <Icon aria-hidden='true' className='size-4' />
                    </span>
                    <ToolCategoryBadge category={tool.category} />
                </span>
                <span className='flex grow flex-col gap-1'>
                    <span className='text-sm font-medium text-foreground'>{tool.name}</span>
                    <span className='text-[13px] leading-relaxed text-muted-foreground'>
                        {tool.description}
                    </span>
                </span>
                <span className='font-mono text-[11px] text-muted-foreground transition-colors group-hover:text-foreground group-focus-visible:text-foreground'>
                    Open tool →
                </span>
            </span>
        </IntentLink>
    )
}
