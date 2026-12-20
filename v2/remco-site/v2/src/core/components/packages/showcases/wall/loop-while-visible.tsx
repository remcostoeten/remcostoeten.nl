'use client'

import { useEffect, useRef } from 'react'

import { playWhileVisible } from './tile-motion'

type Props = {
    className?: string
    children: React.ReactNode
}

export function LoopWhileVisible({ className, children }: Props) {
    const ref = useRef<HTMLDivElement>(null)

    useEffect(() => playWhileVisible(ref.current), [])

    return (
        <div className={className} ref={ref}>
            {children}
        </div>
    )
}
