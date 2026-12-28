'use client'

import { useEffect, useId, useRef, useState } from 'react'

import { HighlightedCommand } from '@/core/components/packages/code/highlight'
import { useCopy } from '@/core/components/packages/hooks/use-copy'
import { cn } from '@/core/utils/cn'

import { CopyMark } from './copy-mark'

type Props = {
    command: string
    explanation: string
}

export function InstallCommand({ command, explanation }: Props) {
    const tooltipId = useId()
    const { status, copy } = useCopy(command)
    const ref = useRef<HTMLButtonElement>(null)
    const [dismissed, setDismissed] = useState(false)

    useEffect(() => {
        if (dismissed) return
        function dismiss(event: KeyboardEvent) {
            if (event.key !== 'Escape' || !ref.current?.matches(':hover, :focus-visible')) return
            event.stopPropagation()
            setDismissed(true)
        }
        addEventListener('keydown', dismiss, { capture: true })
        return () => removeEventListener('keydown', dismiss, { capture: true })
    }, [dismissed])

    return (
        <button
            aria-describedby={tooltipId}
            aria-label={status ?? `Copy the install command: ${command}`}
            className='group relative flex h-11 min-w-0 flex-[1_1_22rem] cursor-copy items-center gap-3 px-6 text-left font-mono text-[11px] text-muted-foreground transition-colors duration-150 ease-out outline-none hover:bg-foreground/3 hover:text-foreground focus-visible:bg-foreground/5 focus-visible:text-foreground active:bg-foreground/5'
            data-dismissed={dismissed ? '' : undefined}
            onBlur={() => setDismissed(false)}
            onClick={() => void copy()}
            onPointerLeave={() => setDismissed(false)}
            ref={ref}
            type='button'
        >
            <span aria-hidden='true' className='opacity-50 select-none'>
                $
            </span>
            <span className='min-w-0 flex-1 truncate'>
                <HighlightedCommand command={command} />
            </span>
            <span
                aria-live='polite'
                className={cn(
                    'text-foreground transition-opacity duration-150 ease-out',
                    !status && 'opacity-0'
                )}
            >
                {status}
            </span>
            <CopyMark done={status === 'Copied'} />
            <span
                className='pointer-events-none absolute bottom-full left-6 z-20 mb-0.5 translate-y-1 rounded-md border border-(--color-border-subtle) bg-(--color-card-bg) px-2 py-0.5 text-[10px] leading-3.5 whitespace-nowrap text-foreground opacity-0 shadow-lg blur-[2px] transition-[opacity,translate,filter] duration-200 ease-out group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 group-hover:blur-none group-hover:delay-200 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:blur-none group-data-dismissed:hidden after:absolute after:inset-x-0 after:top-full after:h-1 max-sm:hidden'
                id={tooltipId}
                role='tooltip'
            >
                {explanation}
            </span>
        </button>
    )
}
