import { useEffect, useRef } from 'react'

import {
    CORAL,
    GOLD,
    IVORY,
    JADE,
    PINK,
    WINE,
    WIDTH,
    HEIGHT,
    MAX_DENSITY
} from '@/core/components/blog/data/portrait-scene'
import { clamp, createRandom, TAU } from '@/core/components/blog/utils/portrait/math'
import { createPen, type Pen } from '@/core/components/blog/utils/portrait/pen'

import '@/core/components/blog/styles/portrait.css'

type Frame = (x: number, y: number, action: number, time: number) => void
type Props = { label: string; scene: (pen: Pen, layer: (draw: () => void) => () => void) => Frame }
export type Scene = Props['scene']

const MAX_PIXEL_RATIO = 2
const WIDTH_STEP = 16
const MIN_FRAME_MS = 15

function sharpWidth(canvas: HTMLCanvasElement) {
    const ratio = Math.min(devicePixelRatio, MAX_PIXEL_RATIO)
    const pixels = Math.ceil((canvas.clientWidth * ratio) / WIDTH_STEP) * WIDTH_STEP
    return clamp(pixels, WIDTH / 2, WIDTH * MAX_DENSITY)
}

/**
 * @name parcel
 * @description Draws a ribbon-bound shipping crate around a local origin.
 * @example parcel(pen, 0, 300)
 */
export function parcel(p: Pen, x: number, y: number) {
    const { g, line, segment, glow } = p
    g.save()
    g.translate(x, y)
    glow(0, 0, 85, CORAL, 0.65)
    line('M-42 -19L0 -39L42 -19V24L0 45L-42 24Z', IVORY, 1.6, 1, WINE)
    for (let i = -40; i <= 40; i += 3) {
        const h = Math.abs(i) * 0.49
        segment(i, 3 - h, i, 42 - h, i < 0 ? CORAL : GOLD, 1.5, 0.75)
        segment(i, -37 + h, i, -h, GOLD, 1.5, 0.5)
    }
    line('M-42 -19L0 2L42 -19M0 2V45', IVORY, 1.4)
    p.both(() => line('M-25 -27L17 -6V35L25 31V-10L-17 -31Z', GOLD, 0.9, 1, CORAL))
    g.restore()
}

export function Engraving({ label, scene }: Props) {
    const ref = useRef<HTMLCanvasElement>(null)
    const active = useRef(false)
    useEffect(() => {
        const canvas = ref.current
        if (!canvas) return
        canvas.width = sharpWidth(canvas)
        canvas.height = Math.round((canvas.width / WIDTH) * HEIGHT)
        const p = createPen(canvas, 'monospace')
        function layer(draw: () => void) {
            const sheet = document.createElement('canvas')
            sheet.width = canvas!.width
            sheet.height = canvas!.height
            p.begin(sheet)
            draw()
            p.begin(canvas!)
            return () => p.g.drawImage(sheet, -400, 0, 800, 500)
        }
        const backdrop = layer(() => {
            const rand = createRandom(734)
            p.glow(0, 212, 345, CORAL, 0.23)
            p.both(() => {
                p.glow(184, 210, 198, JADE, 0.15)
                for (let i = 0; i < 34; i++)
                    p.arc(0, 215, 132 + i * 4.8, i % 5 ? PINK : GOLD, 0.5, i % 5 ? 0.1 : 0.26)
                for (let i = 0; i < 150; i++) {
                    const a = (i / 150) * TAU
                    const r = 230 + rand() * 55
                    p.segment(
                        Math.cos(a) * r,
                        215 + Math.sin(a) * r,
                        Math.cos(a) * (r + rand() * 65),
                        215 + Math.sin(a) * (r + rand() * 65),
                        GOLD,
                        0.7,
                        0.25
                    )
                }
            })
            for (let i = 0; i < 4200; i++)
                p.dot(
                    rand() * 800 - 400,
                    rand() * 500,
                    rand() * 0.78,
                    rand() > 0.5 ? JADE : GOLD,
                    rand() * 0.6
                )
            for (let i = 0; i < 85; i++)
                p.star(rand() * 740 - 370, rand() * 430, rand() * 4, IVORY, rand() * 0.8)
        })
        const draw = scene(p, layer)
        const motion = matchMedia('(prefers-reduced-motion: reduce)')
        let visible = false,
            frame = 0,
            last = 0,
            time = 0,
            x = 0,
            y = 0,
            tx = 0,
            ty = 0,
            action = 0
        function tick(now: number) {
            frame = 0
            if (!visible || document.hidden) return
            if (now - last < MIN_FRAME_MS) {
                wake()
                return
            }
            const dt = Math.min(0.05, (now - last) / 1000)
            last = now
            const ease = motion.matches ? 1 : 1 - Math.exp(-dt * 8)
            x += (tx - x) * ease
            y += (ty - y) * ease
            action += (Number(active.current) - action) * ease
            if (!motion.matches) time += dt
            p.g.clearRect(-400, 0, 800, 500)
            backdrop()
            p.g.save()
            draw(x, y, action, time)
            p.g.restore()
            if (!motion.matches) wake()
        }
        function wake() {
            if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick)
        }
        function move(e: PointerEvent) {
            const rect = canvas!.getBoundingClientRect()
            tx = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1)
            ty = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1)
            wake()
        }
        function leave() {
            tx = ty = 0
            wake()
        }
        const observer = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting
            wake()
        })
        observer.observe(canvas)
        const listeners = new AbortController()
        const { signal } = listeners
        document.addEventListener('visibilitychange', wake, { signal })
        motion.addEventListener('change', wake, { signal })
        canvas.addEventListener('pointermove', move, { signal })
        canvas.addEventListener('pointerdown', move, { signal })
        canvas.addEventListener('pointerleave', leave, { signal })
        canvas.parentElement?.addEventListener('click', wake, { signal })
        return () => {
            listeners.abort()
            cancelAnimationFrame(frame)
            observer.disconnect()
        }
    }, [scene])
    return (
        <button
            type='button'
            aria-label={label}
            aria-pressed={false}
            onClick={(e) => {
                active.current = !active.current
                e.currentTarget.setAttribute('aria-pressed', String(active.current))
            }}
            className='absolute top-0 left-1/2 w-full min-w-[530px] -translate-x-1/2 cursor-pointer touch-pan-y focus-visible:brightness-125'
        >
            <canvas ref={ref} className='portrait-art w-full' width={WIDTH} height={HEIGHT} />
        </button>
    )
}
