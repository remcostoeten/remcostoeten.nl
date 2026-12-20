import { useEffect, useRef, useState } from 'react'

import { HEIGHT, WIDTH } from '@/core/components/blog/data/portrait-scene'
import { noop } from '@/core/components/tools/shared/noop'
import { cn } from '@/core/utils/cn'

import './angler.css'

export function Angler() {
    const ref = useRef<HTMLCanvasElement>(null)
    const [ready, setReady] = useState(false)

    useEffect(() => {
        let active = true
        let unmount = noop

        async function start(canvas: HTMLCanvasElement) {
            const font = getComputedStyle(canvas).fontFamily
            const [{ mountAngler }] = await Promise.all([
                import('./motion'),
                document.fonts.load(`700 12px ${font}`).catch(noop)
            ])
            if (!active) return
            const stop = await mountAngler(canvas, font)
            if (!active) return stop()
            unmount = stop
            setReady(true)
        }

        if (ref.current) void start(ref.current)
        return () => {
            active = false
            unmount()
        }
    }, [])

    return (
        <canvas
            aria-label='A deep-sea anglerfish with the missing page dangling from its lure and 404 glowing in its throat. Press Enter to make it bite.'
            className={cn(
                'angler-art absolute top-0 left-1/2 block h-auto w-full max-w-none min-w-[536px] -translate-x-1/2 cursor-pointer touch-pan-y touch-pinch-zoom font-mono outline-none select-none',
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
