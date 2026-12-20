'use client'

import { cn } from '@/core/utils/cn'

type SegmentedOption<TValue extends string> = {
    value: TValue
    label: string
    hint: string
}

type Props<TValue extends string> = {
    label: string
    value: TValue
    options: readonly SegmentedOption<TValue>[]
    onChange: (value: TValue) => void
}

export function Segmented<TValue extends string>({
    label,
    value,
    options,
    onChange
}: Props<TValue>) {
    return (
        <div
            role='group'
            aria-label={label}
            className='inline-flex items-center rounded-md border border-(--color-border-subtle) p-0.5'
        >
            {options.map((option) => (
                <button
                    key={option.value}
                    type='button'
                    aria-pressed={option.value === value}
                    title={option.hint}
                    onClick={() => onChange(option.value)}
                    className={cn(
                        'h-7 rounded-[5px] px-2 text-xs transition-colors focus-visible:bg-(--color-button-bg-hover) focus-visible:text-foreground focus-visible:outline-none',
                        option.value === value
                            ? 'bg-(--color-button-bg-hover) text-foreground'
                            : 'text-muted-foreground hover:text-foreground'
                    )}
                >
                    {option.label}
                </button>
            ))}
        </div>
    )
}

type ChipProps = {
    pressed: boolean
    label: string
    hint: string
    onToggle: () => void
}

export function ToggleChip({ pressed, label, hint, onToggle }: ChipProps) {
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
