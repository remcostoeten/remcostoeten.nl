'use client'

import type { ReactNode } from 'react'

import { cn } from '@/core/utils/cn'

type Props = {
    pressed: boolean
    hint: string
    onToggle: () => void
    children: ReactNode
    align?: 'start' | 'end'
    disabled?: boolean
}

export function OptionToggle({
    pressed,
    hint,
    onToggle,
    children,
    align,
    disabled = false
}: Props) {
    return (
        <button
            type='button'
            aria-pressed={pressed}
            aria-label={typeof children === 'string' ? `${children} ${hint}` : hint}
            data-tip={hint}
            data-tip-align={align}
            disabled={disabled}
            onClick={onToggle}
            className={cn(
                'inline-flex h-6 min-w-6 cursor-pointer items-center justify-center rounded-[3px] px-1 font-mono text-[11px] transition-colors duration-150 outline-none disabled:cursor-default disabled:opacity-35',
                pressed
                    ? 'bg-(--color-button-bg-hover) text-foreground focus-visible:bg-foreground/20'
                    : 'text-muted-foreground hover:text-foreground focus-visible:bg-(--color-button-bg-hover) focus-visible:text-foreground'
            )}
        >
            {children}
        </button>
    )
}
