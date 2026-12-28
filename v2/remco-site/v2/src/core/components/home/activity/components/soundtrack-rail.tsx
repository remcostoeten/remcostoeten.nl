'use client'

import { useState, type KeyboardEvent } from 'react'

import type { LivePlayback } from '@/core/hooks/use-now-playing'
import { useReducedMotion } from '@/core/hooks/use-reduced-motion'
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

function PauseGlyph({ paused }: { paused: boolean }) {
    return (
        <svg aria-hidden='true' className='size-2.5 fill-current' viewBox='0 0 10 10'>
            {paused ? <path d='M2.5 1.5v7l6-3.5z' /> : <path d='M2 1.5h2v7H2zm4 0h2v7H6z' />}
        </svg>
    )
}

export function SoundtrackRail({ count, index, live, running, onPick }: Props) {
    const [paused, setPaused] = useState(false)
    const still = useReducedMotion()
    const rotating = !still && !live

    function onKeyDown(event: KeyboardEvent<HTMLElement>) {
        const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
        if (!direction) return
        const next = (index + direction + count) % count
        event.preventDefault()
        onPick(next)
        event.currentTarget.querySelectorAll('button')[next]?.focus()
    }

    return (
        <div className='mx-4 mb-1 flex h-6 gap-3'>
            <div
                aria-label='Recent commits'
                className='flex min-w-0 flex-1 gap-2'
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
                                onEnd={rotating ? () => onPick((index + 1) % count) : undefined}
                                running={running && rotating && !paused}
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
            {rotating ? (
                <button
                    aria-label={paused ? 'Resume rotation' : 'Pause rotation'}
                    className='flex shrink-0 cursor-pointer items-center text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:text-foreground'
                    onClick={() => setPaused(!paused)}
                    type='button'
                >
                    <PauseGlyph paused={paused} />
                </button>
            ) : null}
        </div>
    )
}
