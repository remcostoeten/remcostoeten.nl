'use client'

import type { CSSProperties, ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'

const U = 180
const V = 100
const TX = 318
const GAP = 54
const TOP = 16
const LABEL_X = 516

type Layer = {
    id: string
    name: string
    role: string
    note: (tick: number) => string
    depth: number
    art: ReactNode
}

function iso(ty: number) {
    return `matrix(0.866 0.5 -0.866 0.5 ${TX} ${ty})`
}

function diamond() {
    return `M0 0 H${U} V${V} H0 Z`
}

function Fan({ u, v, r, speed }: { u: number; v: number; r: number; speed: string }) {
    return (
        <g transform={`translate(${u} ${v})`}>
            <circle className='ex-solid' r={r} />
            <circle className='ex-fine' r={r - 4} />
            <g className='ex-spin' style={{ animationDuration: speed } as CSSProperties}>
                {[0, 72, 144, 216, 288].map((angle) => (
                    <path
                        className='ex-solid'
                        d={`M0 -3 C ${r * 0.35} -${r * 0.4}, ${r * 0.55} -${r * 0.75}, ${r * 0.15} -${r - 6} C 0 -${r * 0.6}, -1 -${r * 0.3}, 0 -3`}
                        key={angle}
                        transform={`rotate(${angle})`}
                    />
                ))}
            </g>
            <circle className='ex-solid ex-face' r={3.5} />
        </g>
    )
}

const layers: Layer[] = [
    {
        id: 'waaier',
        name: 'waaier',
        role: 'hardware',
        note: (tick) => `gpu ${61 + (tick % 5)}°C, duty ${52 + ((tick * 3) % 6)}%`,
        depth: 0.4,
        art: (
            <>
                <rect className='ex-fine' height={V - 16} rx={3} width={U - 16} x={8} y={8} />
                <Fan r={22} speed='0.9s' u={48} v={50} />
                <Fan r={22} speed='1.4s' u={112} v={50} />
                <g transform='translate(158 26)'>
                    <circle className='ex-dash' r={10} />
                    <path className='ex-fine' d='M-4 0 H4' />
                </g>
                {[0, 1, 2, 3].map((pin) => (
                    <rect
                        className='ex-fine'
                        height={4}
                        key={pin}
                        width={6}
                        x={146 + (pin % 2) * 9}
                        y={62 + Math.floor(pin / 2) * 8}
                    />
                ))}
                <path className='ex-hot ex-curve' d='M14 88 L60 86 L96 78 L132 62 L170 40' />
            </>
        )
    },
    {
        id: 'kearn',
        name: 'kearn',
        role: 'input',
        note: () => 'zoom65, meta sends alt',
        depth: 0.7,
        art: (
            <>
                <rect className='ex-fine' height={V - 16} rx={4} width={U - 16} x={8} y={8} />
                {Array.from({ length: 36 }, (_, key) => {
                    const column = key % 9
                    const row = Math.floor(key / 9)
                    const hot = key === 29
                    const meta = key === 28
                    return (
                        <rect
                            className={
                                hot ? 'ex-hot ex-press' : meta ? 'ex-solid ex-meta' : 'ex-solid'
                            }
                            height={14}
                            key={key}
                            rx={2}
                            width={14}
                            x={18 + column * 17}
                            y={18 + row * 18}
                        />
                    )
                })}
                <path className='ex-hot ex-remap' d='M146 80 C 150 96, 166 96, 170 84' />
            </>
        )
    },
    {
        id: 'kiekje',
        name: 'kiekje',
        role: 'screen',
        note: () => 'frozen frame, 640 × 300',
        depth: 1,
        art: (
            <>
                <rect className='ex-solid' height={V - 12} rx={3} width={U - 12} x={6} y={6} />
                <rect className='ex-fine' height={36} rx={2} width={64} x={18} y={16} />
                <rect className='ex-fine' height={44} rx={2} width={82} x={70} y={40} />
                <path className='ex-fine' d='M18 22 H82 M70 46 H152' />
                <g className='ex-select'>
                    <rect className='ex-hot ex-ants' height={40} width={70} x={52} y={28} />
                    {[
                        [52, 28],
                        [122, 28],
                        [122, 68],
                        [52, 68]
                    ].map(([x, y]) => (
                        <rect
                            className='ex-hot ex-face'
                            height={4}
                            key={`${x}-${y}`}
                            width={4}
                            x={x - 2}
                            y={y - 2}
                        />
                    ))}
                </g>
            </>
        )
    },
    {
        id: 'phonedrop',
        name: 'phonedrop',
        role: 'camera',
        note: (tick) => `webrtc ${28 + (tick % 3)} fps, 26 MB`,
        depth: 1.3,
        art: (
            <>
                <rect className='ex-solid' height={64} rx={7} width={34} x={18} y={18} />
                <circle className='ex-hot' cx={35} cy={28} r={3} />
                <rect className='ex-fine' height={40} rx={2} width={24} x={23} y={36} />
                <path className='ex-dash' d='M56 50 H128' />
                {[0, 1, 2].map((frame) => (
                    <rect
                        className='ex-frame'
                        height={12}
                        key={frame}
                        rx={1}
                        style={{ animationDelay: `${frame * -0.6}s` } as CSSProperties}
                        width={16}
                        x={56}
                        y={44}
                    />
                ))}
                <rect className='ex-solid' height={44} rx={3} width={36} x={130} y={28} />
                <path className='ex-fine' d='M138 40 H158 M138 48 H152 M138 56 H156' />
            </>
        )
    },
    {
        id: 'epicctl',
        name: 'epicctl',
        role: 'agents',
        note: (tick) => `wave ${(tick % 5) + 1} of 5, 7 agents`,
        depth: 1.7,
        art: (
            <>
                {[
                    [30, 30, 76, 24],
                    [30, 30, 76, 54],
                    [30, 70, 76, 54],
                    [30, 70, 76, 82],
                    [76, 24, 122, 40],
                    [76, 54, 122, 40],
                    [76, 82, 122, 72],
                    [122, 40, 158, 56],
                    [122, 72, 158, 56]
                ].map(([x1, y1, x2, y2]) => (
                    <path
                        className='ex-fine'
                        d={`M${x1} ${y1} L${x2} ${y2}`}
                        key={`${x1}${y1}${x2}${y2}`}
                    />
                ))}
                {[
                    [30, 30, 0],
                    [30, 70, 0],
                    [76, 24, 1],
                    [76, 54, 1],
                    [76, 82, 1],
                    [122, 40, 2],
                    [122, 72, 2],
                    [158, 56, 3]
                ].map(([x, y, wave]) => (
                    <g key={`${x}-${y}`}>
                        <circle className='ex-solid ex-face' cx={x} cy={y} r={6} />
                        <circle
                            className='ex-node'
                            cx={x}
                            cy={y}
                            r={3.2}
                            style={{ animationDelay: `${wave * 0.7}s` } as CSSProperties}
                        />
                    </g>
                ))}
            </>
        )
    }
]

function top(index: number) {
    return TOP + (layers.length - 1 - index) * GAP
}

/**
 * @name Exploded
 * @description Hero variant: one machine pulled apart into the layers the post's tools live on, with parallax and a hover per layer.
 * @example <Exploded />
 */
export function Exploded() {
    const ref = useRef<SVGSVGElement>(null)
    const [hot, setHot] = useState<string | null>(null)
    const [tick, setTick] = useState(0)

    useEffect(() => {
        const svg = ref.current
        if (!svg) return
        const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
        const strokes = svg.querySelectorAll<SVGGeometryElement>(
            '.ex-solid, .ex-fine:not(.ex-dash)'
        )
        strokes.forEach((stroke, index) => {
            stroke.style.setProperty('--len', String(Math.ceil(stroke.getTotalLength()) + 1))
            stroke.style.setProperty('--step', `${Math.min(index * 9, 900)}ms`)
        })
        svg.dataset['draw'] = calm ? 'done' : 'on'

        const groups = [...svg.querySelectorAll<SVGGElement>('[data-depth]')]
        const target = { x: 0, y: 0 }
        const now = { x: 0, y: 0 }
        let pointer = false
        let frame = 0
        let visible = true

        function wake() {
            if (!frame && visible && !calm) frame = requestAnimationFrame(loop)
        }

        function loop(time: number) {
            if (!pointer) {
                target.x = Math.sin(time / 2400) * 0.5
                target.y = Math.cos(time / 3100) * 0.4
            }
            now.x += (target.x - now.x) * 0.06
            now.y += (target.y - now.y) * 0.06
            for (const group of groups) {
                const depth = Number(group.dataset['depth'])
                group.setAttribute(
                    'transform',
                    `translate(${(now.x * depth * 9).toFixed(2)} ${(now.y * depth * 6).toFixed(2)})`
                )
            }
            const settled =
                pointer && Math.abs(target.x - now.x) + Math.abs(target.y - now.y) < 0.001
            frame = settled ? 0 : requestAnimationFrame(loop)
        }

        function move(event: PointerEvent) {
            if (event.pointerType !== 'mouse') return
            const rect = svg!.getBoundingClientRect()
            target.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2
            target.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2
            pointer = true
            wake()
        }

        function leave() {
            pointer = false
            wake()
        }

        const views = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting
            svg.dataset['live'] = String(visible)
            cancelAnimationFrame(frame)
            frame = 0
            wake()
        })
        views.observe(svg)
        const surface = svg.parentElement ?? document.body
        surface.addEventListener('pointermove', move)
        surface.addEventListener('pointerleave', leave)
        const timer = calm
            ? 0
            : window.setInterval(() => visible && setTick((value) => value + 1), 1600)

        return () => {
            cancelAnimationFrame(frame)
            views.disconnect()
            clearInterval(timer)
            surface.removeEventListener('pointermove', move)
            surface.removeEventListener('pointerleave', leave)
        }
    }, [])

    const bottom = top(0)

    return (
        <svg
            aria-hidden='true'
            className='psx ex absolute inset-0 size-full text-foreground'
            data-hot={hot ?? undefined}
            fill='none'
            preserveAspectRatio='xMidYMin meet'
            ref={ref}
            stroke='currentColor'
            strokeLinecap='round'
            strokeLinejoin='round'
            viewBox='0 0 680 520'
        >
            <defs>
                <pattern height={20} id='ex-dots' patternUnits='userSpaceOnUse' width={20}>
                    <circle cx={10} cy={10} fill='currentColor' r={0.7} stroke='none' />
                </pattern>
                <radialGradient id='ex-fade'>
                    <stop offset='0' stopColor='#fff' />
                    <stop offset='1' stopColor='#000' />
                </radialGradient>
                <mask id='ex-mask'>
                    <rect fill='url(#ex-fade)' height={520} width={680} />
                </mask>
                <radialGradient id='ex-glow'>
                    <stop offset='0' stopColor='var(--hot)' stopOpacity={0.12} />
                    <stop offset='1' stopColor='var(--hot)' stopOpacity={0} />
                </radialGradient>
            </defs>
            <rect
                fill='url(#ex-dots)'
                height={520}
                mask='url(#ex-mask)'
                opacity={0.16}
                stroke='none'
                width={680}
            />
            <ellipse cx={TX + 30} cy={190} fill='url(#ex-glow)' rx={260} ry={190} stroke='none' />
            <path
                className='ex-mark'
                d='M14 26 V14 H26 M654 14 H666 V26 M666 494 V506 H654 M26 506 H14 V494'
            />

            <g data-depth='0.25'>
                <path className='ex-dash' d={`M${TX - 86.6} ${bottom + 50 + 40} V${top(4) + 20}`} />
                <path
                    className='ex-dash'
                    d={`M${TX + 155.9} ${bottom + 90 + 40} V${top(4) + 60}`}
                />
                <path
                    className='ex-dash'
                    d={`M${TX + 69.3} ${bottom + 140 + 40} V${top(4) + 120}`}
                />
                <circle className='ex-bead' cx={TX - 86.6} cy={bottom + 50} r={3} />
            </g>

            {layers.map((layer, index) => (
                <g data-depth={layer.depth} key={layer.id}>
                    <g className='ex-layer' data-layer={layer.id}>
                        <g transform={iso(top(index))}>
                            <path className='ex-solid ex-plate' d={diamond()} />
                            {layer.art}
                            <path
                                className='ex-flash'
                                d={diamond()}
                                style={{ animationDelay: `${1.6 + index * 1.2}s` } as CSSProperties}
                            />
                        </g>
                        <path
                            className='ex-fine ex-leader'
                            d={`M${TX + 155.9} ${top(index) + 90} H${LABEL_X - 6}`}
                        />
                        <text
                            className='ex-label font-mono'
                            stroke='none'
                            x={LABEL_X}
                            y={top(index) + 87}
                        >
                            <tspan className='ex-name'>{layer.name}</tspan>
                            <tspan className='ex-role' dx={6}>
                                {layer.role}
                            </tspan>
                        </text>
                        <text
                            className='ex-note font-mono'
                            stroke='none'
                            x={LABEL_X}
                            y={top(index) + 99}
                        >
                            {layer.note(tick)}
                        </text>
                    </g>
                </g>
            ))}

            <g data-depth='2.1'>
                <g className='ex-me'>
                    <path className='ex-dash' d={`M${TX + 40} ${top(4) + 30} V${top(4) - 2}`} />
                    <path
                        d='M0 0 L0 18 L4.5 13.5 L8 21.5 L10.8 20.2 L7.4 12.6 L13.5 12.6 Z'
                        fill='var(--color-page-bg)'
                        stroke='var(--hot)'
                        strokeWidth={1.3}
                        transform={`translate(${TX + 37} ${top(4) - 16})`}
                    />
                    <text
                        className='font-mono'
                        fill='var(--hot)'
                        fontSize={9}
                        stroke='none'
                        x={TX + 56}
                        y={top(4) - 2}
                    >
                        users: 1
                    </text>
                </g>
            </g>

            {layers.map((layer, index) => (
                <g
                    key={layer.id}
                    onPointerEnter={() => setHot(layer.id)}
                    onPointerLeave={() => setHot(null)}
                >
                    <path className='ex-hit' d={diamond()} transform={iso(top(index))} />
                    <rect
                        className='ex-hit'
                        height={30}
                        width={160}
                        x={LABEL_X - 8}
                        y={top(index) + 74}
                    />
                </g>
            ))}
        </svg>
    )
}
