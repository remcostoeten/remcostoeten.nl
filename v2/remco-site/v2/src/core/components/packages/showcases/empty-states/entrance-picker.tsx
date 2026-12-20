'use client'

import { useState } from 'react'

import {
    EmptyState,
    type EmptyStateEntrance
} from '@/core/components/packages/empty-state/empty-state'
import { CalendarIllustration } from '@/core/components/packages/empty-state/illustrations'
import { cn } from '@/core/utils/cn'

const entrances: readonly EmptyStateEntrance[] = ['rise', 'fade', 'blur']

export function EntrancePicker() {
    const [plays, setPlays] = useState(0)
    const [entrance, setEntrance] = useState<EmptyStateEntrance>('rise')

    function play(next: EmptyStateEntrance) {
        setEntrance(next)
        setPlays((count) => count + 1)
    }

    return (
        <div className='flex items-center gap-4'>
            <EmptyState
                animated={plays > 0 && entrance}
                className='flex-1 [--font-geist:var(--font-figtree)]'
                headingLevel='p'
                illustration={<CalendarIllustration className='-my-3' />}
                key={plays}
                style={{ minHeight: 0, padding: 0 }}
                title='Nothing scheduled'
            />
            <div aria-label='Entrance' className='flex flex-col items-start gap-0.5' role='group'>
                {entrances.map((name) => (
                    <button
                        aria-pressed={name === entrance}
                        className={cn(
                            'cursor-pointer rounded-sm px-2 py-1 font-mono text-[11px] leading-4.5 transition-colors duration-150 ease-out outline-none hover:text-foreground focus-visible:text-foreground',
                            name === entrance
                                ? 'bg-foreground/9 text-foreground'
                                : 'text-muted-foreground'
                        )}
                        key={name}
                        onClick={() => play(name)}
                        type='button'
                    >
                        &quot;{name}&quot;
                    </button>
                ))}
            </div>
        </div>
    )
}
