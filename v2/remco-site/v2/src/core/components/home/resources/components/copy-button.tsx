'use client'

import { useEffect, useRef, useState } from 'react'

type Props = {
    command: string
    label: string
}

type Status = 'idle' | 'done' | 'failed'

const announcements: Record<Status, string> = {
    idle: '',
    done: 'Copied',
    failed: 'Copy failed'
}

export function CopyButton({ command, label }: Props) {
    const [status, setStatus] = useState<Status>('idle')
    const resetRef = useRef(0)

    useEffect(() => () => clearTimeout(resetRef.current), [])

    async function copy() {
        try {
            await navigator.clipboard.writeText(command)
            setStatus('done')
        } catch {
            setStatus('failed')
        }
        clearTimeout(resetRef.current)
        resetRef.current = window.setTimeout(() => setStatus('idle'), 1400)
    }

    return (
        <>
            <button
                type='button'
                className='rs-copy'
                data-done={status === 'done' ? '' : undefined}
                aria-label={announcements[status] || label}
                onClick={() => void copy()}
            >
                <svg
                    viewBox='0 0 24 24'
                    fill='none'
                    stroke='currentColor'
                    strokeWidth='1.75'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    aria-hidden='true'
                >
                    <g className='rs-copy-idle'>
                        <rect x='8' y='8' width='13' height='13' rx='2' />
                        <path d='M4 16V5a2 2 0 0 1 2-2h11' />
                    </g>
                    <path className='rs-copy-check' d='m5 12.5 4.5 4.5L19 7.5' pathLength='1' />
                </svg>
            </button>
            <span className='sr-only' aria-live='polite'>
                {announcements[status]}
            </span>
        </>
    )
}
