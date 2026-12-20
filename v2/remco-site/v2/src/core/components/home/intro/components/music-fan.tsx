'use client'

import { lazy, Suspense, useState } from 'react'

import type { Track } from '@/types/semantics'

const MusicFanCards = lazy(() =>
    import('./music-fan-cards').then((module) => ({ default: module.MusicFanCards }))
)

type Props = {
    tracks: readonly Track[]
    children: React.ReactNode
}

export function MusicFan({ tracks, children }: Props) {
    const [armed, setArmed] = useState(false)

    function arm() {
        setArmed(true)
    }

    return (
        <span
            className='fan-trigger relative inline-flex cursor-default outline-none'
            onFocus={arm}
            onPointerEnter={arm}
            tabIndex={0}
        >
            {children}
            <span
                aria-hidden='true'
                className='pointer-events-none absolute bottom-full left-1/2 mb-3 -translate-x-1/2'
            >
                {armed ? (
                    <Suspense fallback={null}>
                        <MusicFanCards tracks={tracks} />
                    </Suspense>
                ) : null}
            </span>
        </span>
    )
}
