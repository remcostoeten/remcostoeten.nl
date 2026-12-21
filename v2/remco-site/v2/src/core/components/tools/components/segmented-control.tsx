'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'

import { cn } from '@/core/utils/cn'

type Segment<T extends string> = {
    value: T
    label: string
    hint?: string
}

type Props<T extends string> = {
    label: string
    value: T
    segments: readonly Segment<T>[]
    onChange: (value: T) => void
    mode?: 'radio' | 'tab'
    idPrefix?: string
    disabled?: boolean
    className?: string
}

type Indicator = { x: number; width: number; animate: boolean }

function measureActive(group: HTMLElement, animate: boolean): Indicator | null {
    const active = group.querySelector<HTMLElement>('[data-active="true"]')
    if (!active) return null
    return { x: active.offsetLeft, width: active.offsetWidth, animate }
}

const PRESS_CLASSES =
    '[transition:color_150ms_ease,background-color_150ms_ease,scale_160ms_var(--ease-out-quint)] active:scale-[0.97]'

export function SegmentedControl<T extends string>({
    label,
    value,
    segments,
    onChange,
    mode = 'radio',
    idPrefix,
    disabled,
    className
}: Props<T>) {
    const tabs = mode === 'tab'
    const groupRef = useRef<HTMLDivElement>(null)
    const measuredRef = useRef(false)
    const [indicator, setIndicator] = useState<Indicator | null>(null)

    useLayoutEffect(() => {
        const group = groupRef.current
        if (!group) return
        setIndicator(measureActive(group, measuredRef.current))
        measuredRef.current = true
    }, [value])

    useLayoutEffect(() => {
        const group = groupRef.current
        if (!group) return
        const observer = new ResizeObserver(() => setIndicator(measureActive(group, false)))
        observer.observe(group)
        return () => observer.disconnect()
    }, [])

    const indicatorStyle: CSSProperties | undefined = indicator
        ? { transform: `translateX(${indicator.x}px)`, width: indicator.width }
        : undefined

    return (
        <div
            ref={groupRef}
            role={tabs ? 'tablist' : 'radiogroup'}
            aria-label={label}
            className={cn(
                'relative inline-flex h-8 items-center gap-0.5 rounded-sm border border-(--color-border-subtle) bg-(--color-card-bg) p-0.5',
                disabled && 'opacity-60',
                className
            )}
        >
            {indicator && (
                <span
                    aria-hidden
                    style={indicatorStyle}
                    className={cn(
                        'absolute inset-y-0.5 left-0 rounded-[3px] bg-(--color-button-bg-hover)',
                        indicator.animate &&
                            '[transition:transform_150ms_var(--ease-out-quint),width_150ms_var(--ease-out-quint)]'
                    )}
                />
            )}
            {segments.map((segment, index) => {
                const active = segment.value === value
                return (
                    <button
                        key={segment.value}
                        type='button'
                        role={tabs ? 'tab' : 'radio'}
                        aria-checked={tabs ? undefined : active}
                        aria-selected={tabs ? active : undefined}
                        aria-controls={
                            tabs && idPrefix ? `${idPrefix}-${segment.value}` : undefined
                        }
                        id={tabs && idPrefix ? `${idPrefix}-tab-${segment.value}` : undefined}
                        data-active={active}
                        data-tip={segment.hint}
                        data-tip-align={
                            index === 0
                                ? 'start'
                                : index === segments.length - 1
                                  ? 'end'
                                  : undefined
                        }
                        disabled={disabled}
                        onClick={() => onChange(segment.value)}
                        className={cn(
                            'relative inline-flex h-full cursor-pointer items-center rounded-[3px] px-2.5 font-mono text-[11px] outline-none disabled:cursor-not-allowed',
                            PRESS_CLASSES,
                            active
                                ? 'text-foreground'
                                : 'text-muted-foreground hover:text-foreground focus-visible:bg-(--color-button-bg-hover) focus-visible:text-foreground',
                            active && !indicator && 'bg-(--color-button-bg-hover)'
                        )}
                    >
                        {segment.label}
                    </button>
                )
            })}
        </div>
    )
}
