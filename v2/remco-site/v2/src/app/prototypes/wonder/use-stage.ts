import { useEffect, useRef, type RefObject } from 'react'

import type { Palette, Rgb } from './engine'

export type Frame = {
    ctx: CanvasRenderingContext2D
    width: number
    height: number
    time: number
    step: number
    palette: Palette
    pointer: { x: number; y: number; inside: boolean } | null
}

function readRgb(color: string): Rgb {
    const canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 1
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return [128, 128, 128]
    ctx.fillStyle = color
    ctx.fillRect(0, 0, 1, 1)
    const [red, green, blue] = ctx.getImageData(0, 0, 1, 1).data
    return [red, green, blue]
}

function readPalette(): Palette {
    const style = getComputedStyle(document.documentElement)
    const dark = document.documentElement.classList.contains('dark')
    return {
        bg: readRgb(style.getPropertyValue('--color-page-bg')),
        fg: readRgb(style.getPropertyValue('--foreground')),
        hot: readRgb(dark ? 'oklch(0.74 0.17 52)' : 'oklch(0.64 0.19 45)'),
        dark
    }
}

/**
 * @name useStage
 * @description Runs a canvas loop while the canvas is on screen, with theme colors and the pointer.
 * @example useStage(canvasRef, ({ ctx, time }) => draw(ctx, time));
 */
export function useStage(ref: RefObject<HTMLCanvasElement | null>, draw: (frame: Frame) => void) {
    const latest = useRef(draw)

    useEffect(() => {
        latest.current = draw
    }, [draw])

    useEffect(() => {
        const canvas = ref.current
        const ctx = canvas?.getContext('2d')
        if (!canvas || !ctx) return
        let palette = readPalette()
        let request = 0
        let time = 0
        let before = 0
        let mouse: { x: number; y: number } | null = null

        function paintFrame(now: number) {
            if (!canvas || !ctx) return
            const step = before ? Math.min(0.05, (now - before) / 1000) : 0.016
            before = now
            time += step
            const box = canvas.getBoundingClientRect()
            const ratio = Math.min(2, devicePixelRatio)
            const wide = Math.round(box.width * ratio)
            const high = Math.round(box.height * ratio)
            if (canvas.width !== wide || canvas.height !== high) {
                canvas.width = wide
                canvas.height = high
            }
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
            ctx.clearRect(0, 0, box.width, box.height)
            const x = mouse ? mouse.x - box.left : 0
            const y = mouse ? mouse.y - box.top : 0
            latest.current({
                ctx,
                width: box.width,
                height: box.height,
                time,
                step,
                palette,
                pointer: mouse && {
                    x,
                    y,
                    inside: x >= 0 && y >= 0 && x <= box.width && y <= box.height
                }
            })
            request = requestAnimationFrame(paintFrame)
        }

        const sight = new IntersectionObserver(([entry]) => {
            cancelAnimationFrame(request)
            before = 0
            if (entry.isIntersecting) request = requestAnimationFrame(paintFrame)
        })
        const theme = new MutationObserver(() => {
            palette = readPalette()
        })

        function onMove(event: PointerEvent) {
            if (event.pointerType === 'mouse') mouse = { x: event.clientX, y: event.clientY }
        }

        function onLeave() {
            mouse = null
        }

        sight.observe(canvas)
        theme.observe(document.documentElement, { attributeFilter: ['class'] })
        addEventListener('pointermove', onMove, { passive: true })
        document.documentElement.addEventListener('pointerleave', onLeave)
        return () => {
            cancelAnimationFrame(request)
            sight.disconnect()
            theme.disconnect()
            removeEventListener('pointermove', onMove)
            document.documentElement.removeEventListener('pointerleave', onLeave)
        }
    }, [ref])
}
