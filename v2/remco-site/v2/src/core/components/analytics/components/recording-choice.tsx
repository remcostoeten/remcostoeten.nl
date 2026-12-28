'use client'

import { useState, useSyncExternalStore } from 'react'

import { analytics } from '../utils/client'
import { declineRecording, recordingState, subscribeRecording } from '../utils/recording-consent'

type Props = {
    label: string
    done: string
}

export function RecordingChoice({ label, done }: Props) {
    const state = useSyncExternalStore(
        subscribeRecording,
        () => (analytics ? recordingState(analytics) : 'off'),
        () => 'off'
    )
    const [stopped, setStopped] = useState(false)

    if (stopped) return <p role='status'>{done}</p>
    if (state !== 'on') return null

    return (
        <button
            className='cursor-pointer rounded-sm border border-(--color-border-subtle) px-3 py-1.5 text-sm text-foreground transition-colors outline-none hover:bg-(--color-button-bg) focus-visible:bg-(--color-button-bg-hover)'
            onClick={() => {
                declineRecording()
                setStopped(true)
            }}
            type='button'
        >
            {label}
        </button>
    )
}
