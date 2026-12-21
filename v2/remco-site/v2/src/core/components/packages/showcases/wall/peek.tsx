'use client'

import { useEffect, useRef, useState } from 'react'

import { cn } from '@/core/utils/cn'

const focusable = 'a[href], button, input, select, textarea, [tabindex]'
const maskedHeight = 40

type Props = {
    more: string
    className?: string
    children: React.ReactNode
}

/**
 * @name Peek
 * @description Shows the start of a long block, fades out the rest and opens it with a button. The content stays in the HTML.
 * @example
 * <Peek more="View all 9 questions">{questions}</Peek>
 */
export function Peek({ more, className, children }: Props) {
    const ref = useRef<HTMLDivElement>(null)
    const clipRef = useRef<HTMLDivElement>(null)
    const [open, setOpen] = useState(false)

    useEffect(() => {
        const clip = clipRef.current
        if (open || !clip) return
        const cut = clip.getBoundingClientRect().bottom - maskedHeight
        const hidden = [...clip.querySelectorAll<HTMLElement>(focusable)].filter(
            (element) => element.getBoundingClientRect().top >= cut
        )
        for (const element of hidden) element.inert = true
        return () => {
            for (const element of hidden) element.inert = false
        }
    }, [open])

    function toggle() {
        if (open) ref.current?.scrollIntoView({ block: 'nearest' })
        setOpen(!open)
    }

    return (
        <div className={cn('scroll-mt-24', className)} ref={ref}>
            <div
                className={cn(
                    'overflow-clip transition-[height] duration-400 ease-(--ease-out-quint) [interpolate-size:allow-keywords]',
                    open
                        ? 'h-auto'
                        : 'h-100 mask-b-from-[calc(100%-11rem)] mask-b-to-[calc(100%-2.5rem)]'
                )}
                data-cut={open ? undefined : ''}
                ref={clipRef}
            >
                {children}
            </div>
            <button
                aria-expanded={open}
                className={cn(
                    'relative flex h-11 w-full cursor-pointer items-center justify-between px-6 font-mono text-[11px] text-muted-foreground transition-colors duration-150 ease-out outline-none hover:text-foreground focus-visible:text-foreground',
                    open ? 'border-t border-(--color-border-subtle)' : '-mt-11'
                )}
                onClick={toggle}
                type='button'
            >
                {open ? 'Show less' : more}
                <span aria-hidden='true'>{open ? '−' : '+'}</span>
            </button>
        </div>
    )
}
