'use client'

import { useRef, type ReactNode } from 'react'

import { useInView } from '@/core/hooks/use-in-view'

type Props = {
    children: ReactNode
}

export function ChromaText({ children }: Props) {
    const ref = useRef<HTMLSpanElement>(null)
    const live = useInView(ref)

    return (
        <span className='chroma-text' data-live={live ? '' : undefined} ref={ref}>
            {children}
        </span>
    )
}
