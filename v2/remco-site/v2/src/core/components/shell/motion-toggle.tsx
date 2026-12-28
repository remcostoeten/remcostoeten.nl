'use client'

import { useSyncExternalStore } from 'react'

import { motionPaused, setMotionPaused, stillMotion } from '@/core/utils/still-motion'

function subscribe(onChange: () => void) {
    const still = stillMotion()
    still.addEventListener('change', onChange)
    return () => still.removeEventListener('change', onChange)
}

export function MotionToggle() {
    const paused = useSyncExternalStore(subscribe, motionPaused, () => false)

    return (
        <button
            aria-label='Pause animations'
            aria-pressed={paused}
            className="relative size-5 cursor-pointer text-muted-foreground transition-colors outline-none after:absolute after:-inset-1 after:content-[''] hover:text-foreground focus-visible:text-foreground"
            onClick={() => setMotionPaused(!paused)}
            title={paused ? 'Play animations' : 'Pause animations'}
            type='button'
        >
            <svg
                aria-hidden='true'
                className='size-5'
                fill='none'
                stroke='currentColor'
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth='1.6'
                viewBox='0 0 24 24'
            >
                <path d={paused ? 'M8 5.5v13l11-6.5z' : 'M9 5v14M15 5v14'} />
            </svg>
        </button>
    )
}
