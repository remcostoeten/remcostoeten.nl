'use client'

import type { MouseEvent } from 'react'

import { useReducedMotion } from '@/core/hooks/use-reduced-motion'
import { easeOutQuint } from '@/core/utils/easing'

import { Award } from './award'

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
        target.tabIndex = -1
        target.style.outline = 'none'
        target.focus({ preventScroll: true })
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
            aria-label={text}
            className='job-link group/link rounded-md outline-none'
        >
            <Award label={text}>
                <svg
                    className='aw-cup size-4 shrink-0'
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
            </Award>
        </a>
    )
}
