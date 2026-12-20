'use client'

import { useEffect, useRef, useState } from 'react'

import { noop } from '@/core/components/tools/shared/noop'
import { cn } from '@/core/utils/cn'

import { HEIGHT, WIDTH } from '../../data/portrait-scene'

import '../../styles/portrait.css'

/**
 * @name PortraitHero
 * @description Header art for the personal software post: an engraved, three-eyed portrait with the author's own tools built into it. Dragging takes a screenshot of the art, and a click or Enter runs the next command.
 * @example <PortraitHero />
 */
export function PortraitHero() {
    const ref = useRef<HTMLCanvasElement>(null)
    const [ready, setReady] = useState(false)

    useEffect(() => {
        const controller = new AbortController()
        const { signal } = controller

        async function start(canvas: HTMLCanvasElement) {
            const font = getComputedStyle(canvas).fontFamily
            const [{ mountPortrait }] = await Promise.all([
                import('../../utils/portrait/engine'),
                document.fonts.load(`700 12px ${font}`).catch(noop)
            ])
            if (signal.aborted) return
            await mountPortrait(canvas, font, signal)
            if (!signal.aborted) setReady(true)
        }

        if (ref.current) void start(ref.current)
        return () => controller.abort()
    }, [])

    return (
        <canvas
            aria-label='A three-eyed portrait with a keyboard in its brain that types commands for Kearn. Kiekje captures its eyes, remcorder replays them on film and Phonedrop streams the face to a row of phones. Press Enter to run the next command, or drag to capture a region.'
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
