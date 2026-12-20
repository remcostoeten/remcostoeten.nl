'use client'

import { cn } from '@/core/utils/cn'

import { useCopy } from '../hooks/use-copy'

type Props = {
    command: string
    label: string
    className?: string
    children: React.ReactNode
}

export function CopyCommand({ command, label, className, children }: Props) {
    const { status, copy } = useCopy(command)

    return (
        <button
            aria-label={status ?? label}
            className={cn(
                'grid cursor-pointer font-mono text-[11px] text-muted-foreground transition-[color,scale] duration-150 ease-out outline-none hover:text-foreground focus-visible:text-foreground active:scale-[0.97]',
                className
            )}
            onClick={() => void copy()}
            type='button'
        >
            <span className={cn('col-start-1 row-start-1 truncate', status && 'invisible')}>
                {children}
            </span>
            <span
                aria-live='polite'
                className={cn('col-start-1 row-start-1 text-foreground', !status && 'invisible')}
            >
                {status ?? 'Copied'}
            </span>
        </button>
    )
}
