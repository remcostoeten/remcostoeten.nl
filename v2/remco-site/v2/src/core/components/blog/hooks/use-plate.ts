'use client'

import { useEffect, useState, type RefObject } from 'react'

import { noop } from '@/core/utils/noop'

import type { Design } from '../utils/plate/design'

export type PlateLoader = () => Promise<{ createDesign: () => Design }>

/**
 * @name usePlate
 * @description Loads a plate design and engraves it on the canvas, and reports when it is visible. A null loader waits. The loader must keep the same identity between renders.
 * @example const ready = usePlate(ref, near ? plates.spoar : null)
 */
export function usePlate(ref: RefObject<HTMLCanvasElement | null>, load: PlateLoader | null) {
    const [ready, setReady] = useState(false)

    useEffect(() => {
        const controller = new AbortController()
        const { signal } = controller

        async function start(canvas: HTMLCanvasElement, loader: PlateLoader) {
            const font = getComputedStyle(canvas).fontFamily
            const [{ mountPlate }, { createDesign }] = await Promise.all([
                import('../utils/plate/engine'),
                loader(),
                document.fonts.load(`700 12px ${font}`).catch(noop)
            ])
            if (signal.aborted) return
            await mountPlate(canvas, font, createDesign(), signal)
            if (!signal.aborted) setReady(true)
        }

        if (ref.current && load)
            start(ref.current, load).catch(() => {
                if (!signal.aborted) setReady(true)
            })
        return () => controller.abort()
    }, [ref, load])

    return ready
}
