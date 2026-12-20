'use client'

import { useCopy } from '@/core/components/packages/hooks/use-copy'

import { CopyMark } from './copy-mark'

export function SetupButton({ prompt }: { prompt: string }) {
    const { status, copy } = useCopy(prompt)
    return (
        <button
            type='button'
            className='inline-flex h-11 min-w-40 cursor-copy items-center justify-center gap-2 font-mono text-[11px] text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:bg-foreground/5 focus-visible:text-foreground'
            onClick={() => void copy()}
        >
            <CopyMark done={status === 'Copied'} />
            <span aria-live='polite'>{status ?? 'Copy setup prompt'}</span>
        </button>
    )
}
