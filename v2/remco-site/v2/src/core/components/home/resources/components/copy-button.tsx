'use client'

import { useCopy } from '@/core/components/packages/hooks/use-copy'

type Props = {
    command: string
    label: string
}

export function CopyButton({ command, label }: Props) {
    const { status, copy } = useCopy(command)

    return (
        <>
            <button
                type='button'
                className='rs-copy'
                data-done={status === 'Copied' ? '' : undefined}
                aria-label={status ?? label}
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
                {status}
            </span>
        </>
    )
}
