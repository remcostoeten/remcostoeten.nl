'use client'

import { useLayoutEffect, useRef } from 'react'

import Rail from './rail'
import type { Props } from './shared'

export function Panorama(props: Props) {
    const end = useRef<HTMLDivElement>(null)
    useLayoutEffect(() => {
        end.current?.scrollIntoView({ block: 'end', behavior: 'instant' })
    }, [])
    return (
        <div ref={end}>
            <Rail {...props} scene='panorama' />
        </div>
    )
}
