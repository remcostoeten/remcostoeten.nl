'use client'

import { useEffect, useRef } from 'react'

import { X } from 'lucide-react'

import { Button } from '@/core/components/tools/ui/button'
import { cn } from '@/core/utils/cn'

import type { MediaStatus } from '../types/media'

type Props = {
    busy: boolean
    progress: number
    status: MediaStatus
    progressLabel: string
    onCancel: () => void
}

export function MediaJobStatus({ busy, progress, status, progressLabel, onCancel }: Props) {
    const statusRef = useRef<HTMLParagraphElement>(null)
    const wasBusy = useRef(busy)

    useEffect(() => {
        const ended = wasBusy.current && !busy
        wasBusy.current = busy
        if (ended && document.activeElement === document.body)
            statusRef.current?.focus({ preventScroll: true })
    }, [busy])

    return (
        <>
            {busy ? (
                <div className='flex items-center gap-2'>
                    <div
                        role='progressbar'
                        aria-label={progressLabel}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={Math.round(progress)}
                        className='h-1 flex-1 overflow-hidden rounded-sm bg-muted/60'
                    >
                        <div
                            className='h-full origin-left bg-foreground transition-transform duration-200'
                            style={{ transform: `scaleX(${progress / 100})` }}
                        />
                    </div>
                    <Button
                        variant='ghost'
                        size='sm'
                        className='h-7 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground'
                        onClick={onCancel}
                    >
                        <X aria-hidden className='size-3.5' />
                        Cancel
                    </Button>
                </div>
            ) : null}

            <p
                ref={statusRef}
                tabIndex={-1}
                aria-live='polite'
                role={status.mode === 'error' ? 'alert' : undefined}
                className={cn(
                    'text-xs outline-none',
                    status.mode === 'error'
                        ? 'text-red-400'
                        : status.mode === 'success'
                          ? 'text-foreground'
                          : 'text-muted-foreground'
                )}
            >
                {status.message}
            </p>
        </>
    )
}
