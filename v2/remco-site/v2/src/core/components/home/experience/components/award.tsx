'use client'

import { type ReactNode, useEffect, useRef, useState } from 'react'

import { useInView } from '@/core/hooks/use-in-view'
import { cn } from '@/core/utils/cn'

type Props = {
    label: string
    children?: ReactNode
}

export function Award({ label, children }: Props) {
    const ref = useRef<HTMLSpanElement>(null)
    const seen = useInView(ref, { threshold: 1, rootMargin: '0px 0px -35% 0px', once: true })
    const [peek, setPeek] = useState(false)
    const [dismissed, setDismissed] = useState(false)

    useEffect(() => {
        function dismiss(event: KeyboardEvent) {
            if (event.key !== 'Escape') return
            setDismissed(true)
            setPeek(false)
        }
        function restore() {
            setDismissed(false)
        }
        addEventListener('keydown', dismiss)
        addEventListener('focusin', restore)
        return () => {
            removeEventListener('keydown', dismiss)
            removeEventListener('focusin', restore)
        }
    }, [])

    useEffect(() => {
        if (!seen) return
        const show = setTimeout(() => setPeek(true), 350)
        const hide = setTimeout(() => setPeek(false), 350 + 2800)
        return () => {
            clearTimeout(show)
            clearTimeout(hide)
        }
    }, [seen])

    return (
        <span
            ref={ref}
            tabIndex={children ? undefined : 0}
            role='img'
            aria-label={label}
            data-peek={peek ? '' : undefined}
            onPointerEnter={() => setDismissed(false)}
            onPointerLeave={() => setDismissed(false)}
            className='aw group/award group-[]/link:cursor-pointer relative flex size-5 cursor-default items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 outline-none group-focus-visible/link:text-foreground hover:text-foreground focus-visible:text-foreground'
        >
            <i className='aw-spark' aria-hidden='true'>
                <b />
                <b />
                <b />
                <b />
                <b />
            </i>
            {children ?? (
                <svg
                    className='aw-cup size-3.5'
                    viewBox='0 0 24 24'
                    fill='none'
                    stroke='currentColor'
                    strokeWidth='1.8'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    aria-hidden='true'
                >
                    <path d='M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0Z' />
                    <path d='M17 6h2a2 2 0 0 1 0 4h-2M7 6H5a2 2 0 0 0 0 4h2' />
                </svg>
            )}
            <span
                role='tooltip'
                className={cn(
                    "pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 translate-y-1 rounded-md border border-(--color-border-subtle) bg-(--color-card-bg) px-2 py-1 font-jetbrains_mono text-[10px] whitespace-nowrap text-foreground opacity-0 shadow-lg blur-[2px] transition-[opacity,translate,filter] duration-200 ease-out group-hover/award:pointer-events-auto group-hover/award:translate-y-0 group-hover/award:opacity-100 group-hover/award:blur-none group-focus-visible/award:translate-y-0 group-focus-visible/award:opacity-100 group-focus-visible/award:blur-none group-focus-visible/link:translate-y-0 group-focus-visible/link:opacity-100 group-focus-visible/link:blur-none after:absolute after:inset-x-0 after:top-full after:h-2 after:content-[''] max-sm:w-max max-sm:max-w-40 max-sm:text-center max-sm:whitespace-normal",
                    dismissed && 'hidden'
                )}
            >
                {label}
            </span>
        </span>
    )
}
