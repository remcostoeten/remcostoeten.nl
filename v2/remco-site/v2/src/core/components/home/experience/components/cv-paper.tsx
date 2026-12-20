'use client'

import { useRef, type PointerEvent, type ReactNode } from 'react'

type Props = {
    children: ReactNode
}

function keyOf(target: EventTarget | null) {
    return target instanceof Element
        ? (target.closest<HTMLElement>('[data-key]')?.dataset.key ?? null)
        : null
}

export function CvPaper({ children }: Props) {
    const ref = useRef<HTMLElement>(null)
    const hot = useRef<string | null>(null)

    function heat(key: string | null) {
        const root = ref.current
        if (!root || key === hot.current) return
        for (const node of root.querySelectorAll<HTMLElement>('[data-key]'))
            node.toggleAttribute('data-hot', key !== null && node.dataset.key === key)
        hot.current = key
    }

    function onPointerOver(event: PointerEvent<HTMLElement>) {
        heat(keyOf(event.target))
    }

    function onPointerOut(event: PointerEvent<HTMLElement>) {
        heat(keyOf(event.relatedTarget))
    }

    return (
        <article
            ref={ref}
            className='cv'
            aria-label='Resume'
            onPointerOver={onPointerOver}
            onPointerOut={onPointerOut}
        >
            {children}
        </article>
    )
}
