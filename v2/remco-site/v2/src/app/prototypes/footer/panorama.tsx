'use client'

import { useLayoutEffect, useRef } from 'react'

import Rail from './rail'
import type { Props } from './shared'

export function Panorama({
    scene = 'panorama',
    ...props
}: Props & { scene?: 'panorama' | 'linocut' }) {
    const end = useRef<HTMLDivElement>(null)
    useLayoutEffect(() => {
        end.current?.scrollIntoView({ block: 'end', behavior: 'instant' })
    }, [])
    return (
        <div ref={end}>
            <Rail {...props} scene={scene} />
        </div>
    )
}
