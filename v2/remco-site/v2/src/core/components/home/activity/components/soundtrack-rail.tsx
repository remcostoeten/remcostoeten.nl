'use client'

import type { KeyboardEvent } from 'react'

import type { LivePlayback } from '@/core/hooks/use-now-playing'
import { cn } from '@/core/utils/cn'

import { Dots, Tape } from './soundtrack-tape'

const slideMs = 6000

type Props = {
    count: number
    index: number
    live: LivePlayback | null
    running: boolean
    onPick: (index: number) => void
}

export function SoundtrackRail({ count, index, live, running, onPick }: Props) {
    function onKeyDown(event: KeyboardEvent<HTMLElement>) {
        const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
        if (!direction) return
        const next = (index + direction + count) % count
        event.preventDefault()
        onPick(next)
        event.currentTarget.querySelectorAll('button')[next]?.focus()
    }

    return (
        <div
            aria-label='Recent commits'
            className='mx-4 mb-1 flex h-6 gap-2'
            onKeyDown={onKeyDown}
            role='group'
        >
            {Array.from({ length: count }, (_, position) => (
                <button
                    aria-current={position === index}
                    aria-label={`Commit ${position + 1} of ${count}`}
                    className={cn(
                        'ac-segment flex min-w-0 flex-1 cursor-pointer items-center outline-none',
                        live && position === index && 'flex-[8]'
                    )}
                    key={position}
                    onClick={() => onPick(position)}
                    type='button'
                >
                    {position === index && live ? (
                        <Tape key={live.receivedAt} live={live} />
                    ) : position === index ? (
                        <Dots
                            className='flex-1'
                            durationMs={slideMs}
                            onEnd={() => onPick((index + 1) % count)}
                            running={running}
                        />
                    ) : (
                        <span
                            aria-hidden='true'
                            className='ac-dots flex-1'
                            data-done={position < index ? '' : undefined}
                        />
                    )}
                </button>
            ))}
        </div>
    )
}
