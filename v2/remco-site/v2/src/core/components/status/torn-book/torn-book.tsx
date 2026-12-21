'use client'

import { useEffect, useRef, useState } from 'react'

import { useReducedMotion } from '@/core/hooks/use-reduced-motion'
import { cn } from '@/core/utils/cn'

import { BOOK_HEIGHT, BOOK_WIDTH, createBook } from './book-scene'

const idleFrameMs = 66
const openingDelay = 0.35
const turnSpeed = 8
const hoverLift = 0.06
const gustEvery = 6
const gustSeconds = 2.4

function gust(time: number) {
    const moment = (time % gustEvery) - (gustEvery - gustSeconds)
    if (moment < 0) return 0
    const strength = Math.sin((moment / gustSeconds) * Math.PI) ** 2
    return strength * (0.04 + 0.012 * Math.sin(moment * 11))
}

export function TornBook() {
    const ref = useRef<HTMLCanvasElement>(null)
    const pose = useRef({ turned: false, hovered: false })
    const refresh = useRef<(() => void) | null>(null)
    const [turned, setTurned] = useState(false)
    const still = useReducedMotion()

    function toggle() {
        pose.current.turned = !turned
        setTurned(!turned)
        refresh.current?.()
    }

    function hover(hovered: boolean) {
        pose.current.hovered = hovered
        refresh.current?.()
    }

    useEffect(() => {
        const canvas = ref.current
        const context = canvas?.getContext('2d', { willReadFrequently: true })
        if (!canvas || !context) return

        const font = getComputedStyle(canvas).fontFamily
        let paint: ReturnType<typeof createBook> | null = null
        let frame = 0
        let timer: ReturnType<typeof setTimeout> | undefined
        let last = 0
        let time = 0
        let velocity = 0
        let position = still ? Number(pose.current.turned) : 1
        let visible = true
        let active = true

        function draw() {
            if (still) position = Number(pose.current.turned)
            const wind = still ? 0 : gust(time)
            const progress = position + wind * (1 - 2 * position)
            paint?.({ progress, sway: still ? 0 : Math.sin(time * 1.1) * 1.6 + wind * 70 })
        }

        function goal() {
            const { turned: isTurned, hovered } = pose.current
            if (time < openingDelay) return 1
            const lift = hovered ? hoverLift : 0
            return isTurned ? 1 - lift : lift
        }

        function step(now: number) {
            frame = 0
            const elapsed = Math.min(0.1, (now - last) / 1000)
            const dt = Math.min(0.033, elapsed)
            last = now
            time += elapsed
            const distance = goal() - position
            velocity += (distance * turnSpeed - 2 * velocity) * turnSpeed * dt
            position = Math.min(1, Math.max(0, position + velocity * dt))
            draw()
            const moving = Math.abs(goal() - position) > 0.002 || Math.abs(velocity) > 0.01
            if (moving) frame = requestAnimationFrame(step)
            else timer = setTimeout(() => step(performance.now()), idleFrameMs)
        }

        function halt() {
            cancelAnimationFrame(frame)
            clearTimeout(timer)
            frame = 0
        }

        function play() {
            halt()
            if (!visible || document.hidden || still) return
            last = performance.now()
            frame = requestAnimationFrame(step)
        }

        function build() {
            if (!context) return
            const dark = document.documentElement.classList.contains('dark')
            paint = createBook({ context, dark, font })
            draw()
        }

        build()
        play()
        refresh.current = () => {
            if (still) draw()
            else if (!frame) play()
        }
        document.fonts.load(`62px ${font}`, '404').then(
            () => {
                if (active) build()
            },
            () => undefined
        )

        const theme = new MutationObserver(build)
        const view = new IntersectionObserver((entries) => {
            visible = entries.at(-1)?.isIntersecting ?? true
            play()
        })
        theme.observe(document.documentElement, { attributeFilter: ['class'] })
        view.observe(canvas)
        document.addEventListener('visibilitychange', play)

        return () => {
            active = false
            halt()
            refresh.current = null
            theme.disconnect()
            view.disconnect()
            document.removeEventListener('visibilitychange', play)
        }
    }, [still])

    return (
        <button
            aria-label='Turn the torn page'
            aria-pressed={turned}
            className='group relative mx-auto block w-full max-w-[552px] cursor-pointer text-muted-foreground outline-none hover:text-foreground focus-visible:text-foreground'
            onBlur={() => hover(false)}
            onClick={toggle}
            onFocus={(event) => hover(event.currentTarget.matches(':focus-visible'))}
            onPointerEnter={(event) => hover(event.pointerType !== 'touch')}
            onPointerLeave={() => hover(false)}
            type='button'
        >
            <canvas
                aria-hidden='true'
                className='pointer-events-none -mt-[6.73%] block h-auto w-full font-reckless [image-rendering:pixelated]'
                height={BOOK_HEIGHT}
                ref={ref}
                width={BOOK_WIDTH}
            />
            <svg
                aria-hidden='true'
                className={cn(
                    'absolute top-[70%] size-4 fill-none stroke-current opacity-70 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100',
                    turned ? 'left-[5%] -scale-x-100' : 'right-[5%]'
                )}
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth='1.5'
                viewBox='0 0 20 20'
            >
                <path d='M17 3q0 12-14 12m5-5-5 5 5 4' />
            </svg>
        </button>
    )
}
