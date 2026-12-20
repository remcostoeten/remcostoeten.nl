'use client'

import type { MouseEvent } from 'react'

import { useReducedMotion } from '@/core/hooks/use-reduced-motion'
import { easeOutQuint } from '@/core/utils/easing'

type Props = {
    targetId: string
    text: string
}

export function LinkChip({ targetId, text }: Props) {
    const still = useReducedMotion()

    function mark(on: boolean) {
        document.getElementById(targetId)?.toggleAttribute('data-linked', on)
    }

    function onClick(event: MouseEvent<HTMLAnchorElement>) {
        const target = document.getElementById(targetId)
        if (!target) return
        event.preventDefault()
        target.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' })
        if (!still)
            target.animate([{ opacity: 0.4 }, { opacity: 1 }], {
                duration: 700,
                easing: easeOutQuint
            })
    }

    return (
        <a
            href={`#${targetId}`}
            onPointerEnter={() => mark(true)}
            onPointerLeave={() => mark(false)}
            onFocus={() => mark(true)}
            onBlur={() => mark(false)}
            onClick={onClick}
            className='group/link mt-2 inline-flex items-center gap-1.5 rounded-md border border-dashed border-(--color-border-subtle) px-2 py-1 font-jetbrains_mono text-[10px] text-muted-foreground transition-colors duration-150 hover:border-foreground/30 hover:text-foreground focus-visible:border-foreground/30 focus-visible:text-foreground'
        >
            <svg
                className='size-3 shrink-0 transition-transform duration-300 ease-out group-hover/link:-translate-y-0.5'
                viewBox='0 0 12 12'
                fill='none'
                stroke='currentColor'
                strokeWidth='1.25'
                strokeLinecap='round'
                strokeLinejoin='round'
                aria-hidden='true'
            >
                <path d='M2 10h3a4 4 0 0 0 4-4V2' />
                <path d='M6.5 4.5 9 2l2.5 2.5' />
            </svg>
            {text}
        </a>
    )
}
