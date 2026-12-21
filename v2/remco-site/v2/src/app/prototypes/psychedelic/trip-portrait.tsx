'use client'

import { useEffect, useRef, useState } from 'react'

import { HEIGHT, WIDTH } from '@/core/components/blog/data/portrait-scene'
import { cn } from '@/core/utils/cn'
import { noop } from '@/core/utils/noop'

import { mountTrip } from './engine'
import type { Dose } from './trip'

import '@/core/components/blog/styles/portrait.css'

type Props = { dose: Dose }

export function TripPortrait({ dose }: Props) {
    const ref = useRef<HTMLCanvasElement>(null)
    const [ready, setReady] = useState(false)

    useEffect(() => {
        const controller = new AbortController()
        const { signal } = controller

        async function start(canvas: HTMLCanvasElement) {
            const font = getComputedStyle(canvas).fontFamily
            await document.fonts.load(`700 12px ${font}`).catch(noop)
            if (signal.aborted) return
            await mountTrip(canvas, font, signal, dose)
            if (!signal.aborted) setReady(true)
        }

        if (ref.current) void start(ref.current)
        return () => controller.abort()
    }, [dose])

    return (
        <canvas
            aria-label='A three-eyed portrait that dissolves into psychedelic patterns.'
            className={cn(
                'portrait-art absolute top-0 left-1/2 block h-auto w-full max-w-none min-w-[536px] -translate-x-1/2 cursor-crosshair touch-pan-y touch-pinch-zoom font-mono outline-none select-none',
                'transition-opacity duration-700 ease-out',
                ready ? 'opacity-100' : 'opacity-0'
            )}
            height={HEIGHT}
            ref={ref}
            role='button'
            tabIndex={0}
            width={WIDTH}
        />
    )
}
