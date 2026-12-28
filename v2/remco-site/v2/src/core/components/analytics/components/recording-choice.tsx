'use client'

import { useState, useSyncExternalStore } from 'react'

import { analytics } from '../utils/client'

type Props = {
    label: string
    done: string
}

function subscribe() {
    return () => undefined
}

export function RecordingChoice({ label, done }: Props) {
    const granted = useSyncExternalStore(
        subscribe,
        () => analytics?.consent.status() === 'granted',
        () => false
    )
    const [stopped, setStopped] = useState(false)

    if (stopped) return <p role='status'>{done}</p>
    if (!granted) return null

    return (
        <button
            className='cursor-pointer rounded-sm border border-(--color-border-subtle) px-3 py-1.5 text-sm text-foreground transition-colors outline-none hover:bg-(--color-button-bg) focus-visible:bg-(--color-button-bg-hover)'
            onClick={() => {
                analytics?.consent.revoke()
                setStopped(true)
            }}
            type='button'
        >
            {label}
        </button>
    )
}
