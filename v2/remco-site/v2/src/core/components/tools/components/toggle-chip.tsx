'use client'

import { cn } from '@/core/utils/cn'

type Props = {
    pressed: boolean
    label: string
    hint: string
    onToggle: () => void
}

export function ToggleChip({ pressed, label, hint, onToggle }: Props) {
    return (
        <button
            type='button'
            aria-pressed={pressed}
            title={hint}
            onClick={onToggle}
            className={cn(
                'inline-flex h-7 items-center rounded-md border px-2 text-xs transition-colors focus-visible:border-foreground/45 focus-visible:outline-none',
                pressed
                    ? 'border-(--color-border-subtle) bg-(--color-button-bg-hover) text-foreground'
                    : 'border-(--color-border-subtle) text-muted-foreground hover:text-foreground'
            )}
        >
            {label}
        </button>
    )
}
