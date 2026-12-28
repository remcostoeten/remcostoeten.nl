'use client'

import type { ReactNode } from 'react'

import { Check } from 'lucide-react'

import { cn } from '@/core/utils/cn'

type Props = {
    checked: boolean
    onToggle: () => void
    children: ReactNode
    hint?: string
    align?: 'start' | 'end'
}

export function CheckChip({ checked, onToggle, children, hint, align }: Props) {
    return (
        <button
            type='button'
            role='checkbox'
            aria-checked={checked}
            data-tip={hint}
            data-tip-align={align}
            onClick={onToggle}
            className={cn(
                'inline-flex h-8 cursor-pointer items-center gap-2 rounded-sm border px-2.5 font-mono text-[11px] outline-none [transition:color_150ms_ease,background-color_150ms_ease,border-color_150ms_ease,scale_160ms_var(--ease-out-quint)] active:scale-[0.97]',
                checked
                    ? 'border-foreground/25 bg-(--color-button-bg-hover) text-foreground focus-visible:border-foreground/70'
                    : 'border-(--color-border-subtle) bg-(--color-card-bg) text-muted-foreground hover:text-foreground focus-visible:border-foreground/45 focus-visible:text-foreground'
            )}
        >
            <span
                aria-hidden
                className={cn(
                    'grid size-3 place-items-center rounded-[2px] border transition-colors duration-150',
                    checked
                        ? 'border-foreground bg-foreground text-background'
                        : 'border-foreground/30'
                )}
            >
                {checked && (
                    <Check
                        className='size-2.5 transition-[scale,opacity] duration-150 ease-(--ease-out-quint) starting:scale-60 starting:opacity-40'
                        strokeWidth={3}
                    />
                )}
            </span>
            {children}
        </button>
    )
}
