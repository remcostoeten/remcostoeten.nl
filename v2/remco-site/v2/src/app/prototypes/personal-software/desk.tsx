'use client'

import type { CSSProperties, ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'

type Card = {
    id: string
    title: string
    meta: string
    x: number
    y: number
    rotate: number
    body: (tick: number) => ReactNode
}

function curve(temp: number) {
    if (temp < 40) return 50
    if (temp < 70) return 50 + ((temp - 40) / 30) * 30
    return Math.min(100, 80 + (temp - 70) * 2)
}

function Waaier({ tick }: { tick: number }) {
    const temp = 52 + Math.sin(tick / 3) * 14 + Math.sin(tick / 1.3) * 4
    const duty = curve(temp)
    const px = ((temp - 30) / 60) * 140
    const py = 70 - ((duty - 40) / 60) * 60
    return (
        <div className='flex flex-col gap-2'>
            <svg className='h-[84px] w-full' fill='none' stroke='currentColor' viewBox='0 0 150 80'>
                {[20, 40, 60].map((y) => (
                    <path d={`M0 ${y} H150`} key={y} opacity={0.12} />
                ))}
                <path
                    d='M0 70 L23 70 L93 40 L140 10'
                    opacity={0.5}
                    strokeDasharray='3 3'
                    strokeWidth={1}
                />
                <path d='M0 70 L23 70 L93 40' stroke='var(--hot)' strokeWidth={1.4} />
                <circle cx={px} cy={py} fill='var(--hot)' r={3.5} stroke='none' />
                <path d={`M${px} ${py} V80`} opacity={0.3} strokeDasharray='2 2' />
            </svg>
            <div className='flex items-center justify-between font-mono text-[10px] text-muted-foreground tabular-nums'>
                <span>
                    <b className='font-normal text-foreground'>{temp.toFixed(0)}°C</b> gpu
                </span>
                <span>
                    duty <b className='font-normal text-(--hot)'>{duty.toFixed(0)}%</b>
                </span>
                <svg
                    className='size-4 animate-spin text-foreground'
                    fill='none'
                    stroke='currentColor'
                    style={{ animationDuration: `${(140 / duty).toFixed(2)}s` }}
                    viewBox='0 0 16 16'
                >
                    <circle cx={8} cy={8} r={7} opacity={0.4} />
                    <path d='M8 8 C 10 4, 12 4, 12 6 M8 8 C 4 10, 4 12, 6 12 M8 8 C 10 12, 12 12, 11 10 M8 8 C 6 4, 4 4, 5 6' />
                </svg>
            </div>
        </div>
    )
}

function Kiekje() {
    return (
        <div className='flex flex-col gap-2'>
            <div className='relative h-[84px] overflow-hidden rounded-[3px] border border-(--color-border-subtle) bg-(--color-project-card-inner)'>
                <div className='absolute top-2 left-2 h-8 w-16 rounded-[2px] border border-(--color-border-subtle)' />
                <div className='absolute right-3 bottom-2 h-10 w-20 rounded-[2px] border border-(--color-border-subtle)' />
                <div className='absolute inset-0 bg-black/45' />
                <div className='dk-select absolute top-4 left-8 h-12 w-24 border border-(--hot) bg-white/5'>
                    {[
                        '-top-[3px] -left-[3px]',
                        '-top-[3px] -right-[3px]',
                        '-bottom-[3px] -left-[3px]',
                        '-right-[3px] -bottom-[3px]'
                    ].map((spot) => (
                        <span className={`absolute size-[5px] bg-(--hot) ${spot}`} key={spot} />
                    ))}
                    <span className='absolute -bottom-4 left-0 font-mono text-[9px] text-(--hot) tabular-nums'>
                        640 × 300
                    </span>
                </div>
            </div>
            <p className='font-mono text-[10px] text-muted-foreground'>
                print → frozen frame → <span className='text-foreground'>copied</span>
            </p>
        </div>
    )
}

function Phonedrop({ tick }: { tick: number }) {
    return (
        <div className='flex flex-col gap-2'>
            <div className='flex h-[84px] items-center gap-3'>
                <div className='relative h-[78px] w-[40px] shrink-0 rounded-[8px] border border-foreground/40 bg-(--color-project-card-inner)'>
                    <span className='absolute top-1.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-foreground/50' />
                    <span className='absolute inset-x-1.5 top-4 bottom-3 rounded-[2px] bg-[radial-gradient(circle_at_40%_40%,color-mix(in_oklab,var(--hot)_45%,transparent),transparent_70%)]' />
                </div>
                <div className='relative h-px flex-1 border-t border-dashed border-foreground/25'>
                    {[0, 1, 2].map((frame) => (
                        <span
                            className='dk-frame absolute -top-[7px] h-3 w-4 rounded-[2px] border border-foreground/50 bg-(--color-card-bg)'
                            key={frame}
                            style={{ animationDelay: `${frame * -0.5}s` }}
                        />
                    ))}
                </div>
                <div className='flex h-[52px] w-[44px] shrink-0 flex-col items-center justify-center rounded-[3px] border border-foreground/40 font-mono text-[8px] text-muted-foreground'>
                    v4l2
                    <span className='mt-1 flex items-center gap-1 text-(--hot)'>
                        <span className='size-1.5 animate-pulse rounded-full bg-(--hot)' />
                        live
                    </span>
                </div>
            </div>
            <p className='flex justify-between font-mono text-[10px] text-muted-foreground tabular-nums'>
                <span>
                    webrtc <b className='font-normal text-foreground'>{28 + (tick % 3)} fps</b>
                </span>
                <span>26 MB</span>
            </p>
        </div>
    )
}

function Kearn({ tick }: { tick: number }) {
    const pressed = tick % 3 === 0
    return (
        <div className='flex flex-col gap-2'>
            <div className='flex h-[84px] items-center justify-center gap-3 font-mono text-[11px]'>
                <span
                    className={`grid size-12 place-items-center rounded-[6px] border border-foreground/40 shadow-[inset_0_-3px_0_var(--color-border-subtle)] transition-transform duration-100 ease-out ${pressed ? 'translate-y-0.5 shadow-none' : ''}`}
                >
                    meta
                </span>
                <svg
                    className='h-4 w-10 text-(--hot)'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 40 16'
                >
                    <path className='dk-ants' d='M2 8 H34' strokeDasharray='3 3' />
                    <path d='M30 3 L36 8 L30 13' />
                </svg>
                <span
                    className={`grid size-12 place-items-center rounded-[6px] border transition-colors duration-150 ${pressed ? 'border-(--hot) text-(--hot)' : 'border-foreground/40'}`}
                >
                    alt
                </span>
            </div>
            <p className='font-mono text-[10px] text-muted-foreground'>
                zoom65, keyd profile, 1 device
            </p>
        </div>
    )
}

function Epicctl({ tick }: { tick: number }) {
    const wave = tick % 5
    const waves = [2, 3, 2, 3, 1]
    return (
        <div className='flex flex-col gap-2'>
            <div className='flex h-[84px] items-center justify-between px-1'>
                {waves.map((count, column) => (
                    <div className='flex flex-col gap-1.5' key={column}>
                        {Array.from({ length: count }, (_, item) => (
                            <span
                                className={`block size-3 rounded-full border transition-colors duration-200 ${column < wave ? 'border-foreground/50 bg-foreground/50' : column === wave ? 'border-(--hot) bg-(--hot)' : 'border-foreground/30'}`}
                                key={item}
                            />
                        ))}
                    </div>
                ))}
            </div>
            <p className='flex justify-between font-mono text-[10px] text-muted-foreground tabular-nums'>
                <span>
                    wave <b className='font-normal text-foreground'>{wave + 1}/5</b>
                </span>
                <span>{waves[wave]} agents busy</span>
            </p>
        </div>
    )
}

const cards: Card[] = [
    {
        id: 'waaier',
        title: 'waaier',
        meta: 'go, hwmon',
        x: 0.5,
        y: 0.02,
        rotate: -4,
        body: (tick) => <Waaier tick={tick} />
    },
    {
        id: 'kiekje',
        title: 'kiekje',
        meta: 'rust, gtk4',
        x: 1,
        y: 0.05,
        rotate: 3,
        body: () => <Kiekje />
    },
    {
        id: 'phonedrop',
        title: 'phonedrop',
        meta: 'python, webrtc',
        x: 0,
        y: 0.05,
        rotate: 2.5,
        body: (tick) => <Phonedrop tick={tick} />
    },
    {
        id: 'kearn',
        title: 'kearn',
        meta: 'keyd, mcp',
        x: 0.22,
        y: 0.28,
        rotate: -2,
        body: (tick) => <Kearn tick={tick} />
    },
    {
        id: 'epicctl',
        title: 'epicctl',
        meta: 'go, claude code',
        x: 0.78,
        y: 0.3,
        rotate: 5,
        body: (tick) => <Epicctl tick={tick} />
    }
]

type Body = {
    x: number
    y: number
    r: number
    vx: number
    vy: number
    vr: number
    held: boolean
    z: number
}

/**
 * @name Desk
 * @description Hero variant: the post's tools as working cards on a desk that can be picked up and thrown.
 * @example <Desk />
 */
export function Desk() {
    const stage = useRef<HTMLDivElement>(null)
    const nodes = useRef<(HTMLDivElement | null)[]>([])
    const [tick, setTick] = useState(0)

    useEffect(() => {
        const surface = stage.current
        if (!surface) return
        const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
        let width = surface.clientWidth
        let height = surface.clientHeight
        const card = { w: 188, h: nodes.current[0]?.offsetHeight ?? 190 }
        const narrow = width < 640
        const bodies: Body[] = cards.map((item, index) => ({
            x: narrow ? 16 + (index % 2) * (width - card.w - 32) : item.x * (width - card.w),
            y: narrow ? 8 + index * 44 : item.y * height,
            r: item.rotate,
            vx: 0,
            vy: 0,
            vr: 0,
            held: false,
            z: index
        }))
        let top = cards.length
        let frame = 0
        let grab: {
            index: number
            dx: number
            dy: number
            lx: number
            ly: number
            lt: number
        } | null = null

        function place(index: number) {
            const node = nodes.current[index]
            const body = bodies[index]
            if (!node) return
            node.style.transform = `translate3d(${body.x.toFixed(1)}px, ${body.y.toFixed(1)}px, 0) rotate(${body.r.toFixed(2)}deg)`
            node.style.zIndex = String(body.z)
        }

        function step() {
            let moving = false
            bodies.forEach((body, index) => {
                if (body.held) {
                    place(index)
                    moving = true
                    return
                }
                body.x += body.vx
                body.y += body.vy
                body.r += body.vr
                body.vx *= 0.92
                body.vy *= 0.92
                body.vr *= 0.9
                const maxX = width - card.w
                const maxY = height * 0.68 - card.h
                if (body.x < 0 || body.x > maxX) {
                    body.x = Math.max(0, Math.min(maxX, body.x))
                    body.vx *= -0.5
                    body.vr += body.vy * 0.15
                }
                if (body.y < 0 || body.y > maxY) {
                    body.y = Math.max(0, Math.min(maxY, body.y))
                    body.vy *= -0.5
                    body.vr -= body.vx * 0.15
                }
                if (Math.abs(body.vx) + Math.abs(body.vy) + Math.abs(body.vr) > 0.05) moving = true
                place(index)
            })
            frame = moving ? requestAnimationFrame(step) : 0
        }

        function wake() {
            if (!frame) frame = requestAnimationFrame(step)
        }

        function down(event: PointerEvent) {
            const target = (event.target as HTMLElement).closest<HTMLElement>('[data-card]')
            if (!target) return
            const index = Number(target.dataset['card'])
            const body = bodies[index]
            const rect = surface!.getBoundingClientRect()
            const px = event.clientX - rect.left
            const py = event.clientY - rect.top
            grab = {
                index,
                dx: px - body.x,
                dy: py - body.y,
                lx: px,
                ly: py,
                lt: performance.now()
            }
            body.held = true
            body.vx = 0
            body.vy = 0
            top += 1
            body.z = top
            target.dataset['held'] = ''
            target.setPointerCapture(event.pointerId)
            wake()
        }

        function move(event: PointerEvent) {
            if (!grab) return
            const rect = surface!.getBoundingClientRect()
            const px = event.clientX - rect.left
            const py = event.clientY - rect.top
            const body = bodies[grab.index]
            const now = performance.now()
            const dt = Math.max(8, now - grab.lt)
            body.vx = ((px - grab.lx) / dt) * 16
            body.vy = ((py - grab.ly) / dt) * 16
            body.x = px - grab.dx
            body.y = py - grab.dy
            body.r += (body.vx * 0.6 - body.r) * 0.15
            grab.lx = px
            grab.ly = py
            grab.lt = now
        }

        function up() {
            if (!grab) return
            const body = bodies[grab.index]
            body.held = false
            body.vr = body.vx * 0.12
            delete nodes.current[grab.index]?.dataset['held']
            grab = null
            wake()
        }

        function resize() {
            width = surface!.clientWidth
            height = surface!.clientHeight
            wake()
        }

        bodies.forEach((_, index) => place(index))
        surface.addEventListener('pointerdown', down)
        surface.addEventListener('pointermove', move)
        surface.addEventListener('pointerup', up)
        surface.addEventListener('pointercancel', up)
        const sizes = new ResizeObserver(resize)
        sizes.observe(surface)
        let visible = false
        let timer = 0

        function schedule() {
            const run = !calm && visible && !document.hidden
            if (run && !timer) timer = window.setInterval(() => setTick((value) => value + 1), 900)
            if (!run && timer) {
                clearInterval(timer)
                timer = 0
            }
        }

        const views = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting
            schedule()
        })
        views.observe(surface)
        document.addEventListener('visibilitychange', schedule)

        return () => {
            cancelAnimationFrame(frame)
            clearInterval(timer)
            views.disconnect()
            document.removeEventListener('visibilitychange', schedule)
            sizes.disconnect()
            surface.removeEventListener('pointerdown', down)
            surface.removeEventListener('pointermove', move)
            surface.removeEventListener('pointerup', up)
            surface.removeEventListener('pointercancel', up)
        }
    }, [])

    return (
        <div className='psx absolute inset-0 touch-none overflow-hidden select-none' ref={stage}>
            <div
                aria-hidden='true'
                className='absolute inset-0 bg-[radial-gradient(circle,color-mix(in_oklab,currentColor_14%,transparent)_0.7px,transparent_0.8px)] [mask-image:radial-gradient(ellipse_at_60%_30%,black,transparent_75%)] bg-size-[18px_18px] text-foreground'
            />
            {cards.map((item, index) => (
                <div
                    className='dk-card group absolute top-0 left-0 w-[188px] cursor-grab will-change-transform active:cursor-grabbing'
                    data-card={index}
                    key={item.id}
                    ref={(node) => {
                        nodes.current[index] = node
                    }}
                >
                    <div
                        className='dk-inner rounded-[6px] border border-(--color-border-subtle) bg-(--color-card-bg) p-3 shadow-[0_1px_0_var(--color-shadow-inset)_inset,0_10px_30px_-12px_rgb(0_0_0/0.5)] transition-[box-shadow,scale] duration-200 ease-out'
                        style={{ '--d': `${index * 70}ms` } as CSSProperties}
                    >
                        <header className='mb-2 flex items-baseline justify-between font-mono text-[10px]'>
                            <span className='text-[11px] text-foreground'>{item.title}</span>
                            <span className='text-muted-foreground'>{item.meta}</span>
                        </header>
                        {item.body(tick)}
                        <footer className='mt-2 flex items-center justify-between border-t border-(--color-border-subtle) pt-2 font-mono text-[9px] text-muted-foreground'>
                            <span>
                                users <b className='font-normal text-(--hot)'>1</b>
                            </span>
                            <span>no settings page</span>
                        </footer>
                    </div>
                </div>
            ))}
            <p className='pointer-events-none absolute top-1 right-6 font-mono text-[10px] text-muted-foreground max-sm:hidden'>
                pick one up
            </p>
        </div>
    )
}
