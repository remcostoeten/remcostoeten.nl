'use client'

import { useEffect, useRef } from 'react'

import { useReducedMotion } from '@/core/hooks/use-reduced-motion'

import { createLighthouse, SCENE_HEIGHT } from './lighthouse-scene'

const frameMs = 66
const fadeSeconds = 0.5
const sputterSeconds = 7

type Props = {
    label: string
    lit: boolean
    storm: boolean
}

function sputter(time: number) {
    const moment = time % sputterSeconds
    if (moment > 3 && moment < 3.15) return 0.45
    if (moment > 3.35 && moment < 3.75) return 0.7
    return 0
}

export function Lighthouse({ label, lit, storm }: Props) {
    const ref = useRef<HTMLCanvasElement>(null)
    const litRef = useRef(lit)
    const repaint = useRef<(() => void) | null>(null)
    const still = useReducedMotion()

    useEffect(() => {
        litRef.current = lit
        repaint.current?.()
    }, [lit])

    useEffect(() => {
        const canvas = ref.current
        const context = canvas?.getContext('2d')
        if (!canvas || !context) return

        let paint: ReturnType<typeof createLighthouse> | null = null
        let timer: ReturnType<typeof setTimeout> | undefined
        let last = 0
        let time = 0
        let glow = litRef.current ? 1 : 0
        let visible = true

        function draw() {
            if (!context) return
            if (still) glow = litRef.current ? 1 : 0
            const flicker = storm && !still && !litRef.current ? sputter(time) : 0
            paint?.(context, { time, glow: Math.max(glow, flicker) })
        }

        function step() {
            const now = performance.now()
            const elapsed = Math.min(0.1, (now - last) / 1000)
            const change = elapsed / fadeSeconds
            last = now
            time += elapsed
            glow = litRef.current ? Math.min(1, glow + change) : Math.max(0, glow - change)
            draw()
            timer = setTimeout(step, frameMs)
        }

        function play() {
            clearTimeout(timer)
            if (!visible || document.hidden || still) return
            last = performance.now()
            timer = setTimeout(step, frameMs)
        }

        function build() {
            if (!canvas) return
            const width = Math.max(1, Math.floor(canvas.clientWidth))
            const dark = document.documentElement.classList.contains('dark')
            canvas.width = width
            canvas.height = SCENE_HEIGHT
            paint = createLighthouse({ width, dark, storm })
            draw()
        }

        build()
        play()
        repaint.current = draw

        const resize = new ResizeObserver(() => {
            if (Math.floor(canvas.clientWidth) !== canvas.width) build()
        })
        const theme = new MutationObserver(build)
        const view = new IntersectionObserver((entries) => {
            visible = entries.at(-1)?.isIntersecting ?? true
            play()
        })
        resize.observe(canvas)
        theme.observe(document.documentElement, { attributeFilter: ['class'] })
        view.observe(canvas)
        document.addEventListener('visibilitychange', play)

        return () => {
            clearTimeout(timer)
            repaint.current = null
            resize.disconnect()
            theme.disconnect()
            view.disconnect()
            document.removeEventListener('visibilitychange', play)
        }
    }, [still, storm])

    return (
        <canvas
            aria-label={label}
            className='block h-[264px] w-full [image-rendering:pixelated]'
            ref={ref}
            role='img'
        />
    )
}
