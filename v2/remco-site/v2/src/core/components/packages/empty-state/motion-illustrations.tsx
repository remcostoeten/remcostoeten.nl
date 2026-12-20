'use client'

import { Fragment, useId, type ComponentPropsWithoutRef } from 'react'

import {
    all,
    easeInOut,
    easeOut,
    loop,
    one,
    pivot,
    sequence,
    useIllustrationMotion,
    type IllustrationMotion
} from './illustration-motion'
import type { IllustrationProps } from './illustrations'

type MotionFrameProps = IllustrationProps &
    Pick<ComponentPropsWithoutRef<'svg'>, 'viewBox' | 'stroke'> & {
        motion: IllustrationMotion
        size: string
    }

type DefsProps = {
    id: string
}

const tokens =
    '[--esi-accent:var(--es-accent,rgb(255_140_60))] [--esi-line:color-mix(in_srgb,var(--es-foreground)_24%,var(--es-background))] [--esi-panel:color-mix(in_srgb,var(--es-foreground)_4%,var(--es-background))] [--esi-raised:color-mix(in_srgb,var(--es-foreground)_7%,var(--es-background))]'

function MotionFrame({
    motion,
    size,
    viewBox,
    stroke,
    loop: looping = false,
    className = '',
    children,
    ...props
}: MotionFrameProps) {
    const ref = useIllustrationMotion(motion)

    return (
        <div
            {...props}
            ref={ref}
            className={`text-current ${tokens} ${size} ${className}`}
            data-loop={looping === true ? 'float' : looping || undefined}
            aria-hidden='true'
        >
            <svg
                viewBox={viewBox}
                fill='none'
                stroke={stroke}
                strokeLinecap='round'
                strokeLinejoin='round'
                className='block size-full overflow-visible [&_text]:font-mono'
            >
                {children}
            </svg>
        </div>
    )
}

function IsometricDefs({ id }: DefsProps) {
    return (
        <defs>
            <linearGradient id={`${id}g`} x1='0' y1='0' x2='0' y2='1'>
                <stop className='[stop-color:var(--esi-raised)]' offset='0' />
                <stop className='[stop-color:var(--es-background)]' offset='1' />
            </linearGradient>
            <filter id={`${id}b`} x='-50%' y='-50%' width='200%' height='200%'>
                <feGaussianBlur stdDeviation='3' />
            </filter>
            <filter id={`${id}c`} x='-50%' y='-50%' width='200%' height='200%'>
                <feGaussianBlur stdDeviation='1.4' />
            </filter>
        </defs>
    )
}

function SurfaceGradient({ id }: DefsProps) {
    return (
        <defs>
            <linearGradient id={id} x1='0' y1='0' x2='0' y2='1'>
                <stop className='[stop-color:var(--esi-raised)]' offset='0' />
                <stop className='[stop-color:var(--es-background)]' offset='1' />
            </linearGradient>
        </defs>
    )
}

function animateTray(node: HTMLElement) {
    const duration = 4400
    const flap = one(node, 'flap')
    pivot(flap, 'fill-box', '50% 0%')
    loop(
        flap,
        [
            { transform: 'scaleY(1)', offset: 0 },
            { transform: 'scaleY(1)', offset: 0.3 },
            { transform: 'scaleY(-0.72)', offset: 0.5 },
            { transform: 'scaleY(-0.72)', offset: 0.64 },
            { transform: 'scaleY(1)', offset: 0.82 },
            { transform: 'scaleY(1)', offset: 1 }
        ],
        { duration, easing: easeInOut }
    )
    loop(
        one(node, 'envelope'),
        [
            { transform: 'translateY(0)' },
            { transform: 'translateY(-3px)' },
            { transform: 'translateY(0)' }
        ],
        { duration }
    )
    const shadow = one(node, 'shadow')
    pivot(shadow, 'fill-box', 'center')
    loop(
        shadow,
        [
            { transform: 'scale(1)', opacity: 1 },
            { transform: 'scale(0.82)', opacity: 0.55 },
            { transform: 'scale(1)', opacity: 1 }
        ],
        { duration }
    )
    all(node, 'ping').forEach((ping, index) => {
        pivot(ping, 'fill-box', 'center')
        loop(
            ping,
            [
                { transform: 'scale(0.3)', opacity: 0 },
                { opacity: 0.9, offset: 0.18 },
                { transform: 'scale(1.4)', opacity: 0 }
            ],
            { duration: 2700, delay: index * 900, easing: easeOut }
        )
    })
}

export function TrayIllustration(props: IllustrationProps) {
    const id = useId()
    const surface = `url(#${id}g)`
    return (
        <MotionFrame {...props} motion={animateTray} size='h-[106px] w-30' viewBox='0 0 120 106'>
            <IsometricDefs id={id} />
            <ellipse
                cx='60'
                cy='96'
                rx='44'
                ry='7'
                fill='currentColor'
                fillOpacity='.07'
                filter={`url(#${id}b)`}
            />
            <g stroke='currentColor' strokeLinejoin='round' strokeLinecap='round'>
                <path d='M60 50 100 70 60 90 20 70Z' fill={surface} strokeOpacity='.35' />
                <path
                    d='M28 74 60 58 92 74 60 90Z'
                    fill='currentColor'
                    fillOpacity='.025'
                    stroke='none'
                />
                <path d='M20 70 28 74 60 58 92 74 100 70M60 50v8' strokeOpacity='.18' />
                <ellipse
                    data-a='ping'
                    cx='60'
                    cy='75'
                    rx='16'
                    ry='8'
                    strokeOpacity='.4'
                    opacity='.5'
                />
                <ellipse
                    data-a='ping'
                    cx='60'
                    cy='75'
                    rx='16'
                    ry='8'
                    strokeOpacity='.4'
                    opacity='0'
                />
                <ellipse
                    data-a='ping'
                    cx='60'
                    cy='75'
                    rx='16'
                    ry='8'
                    strokeOpacity='.4'
                    opacity='0'
                />
                <ellipse
                    data-a='shadow'
                    cx='60'
                    cy='74'
                    rx='13'
                    ry='5.5'
                    fill='currentColor'
                    fillOpacity='.12'
                    stroke='none'
                    filter={`url(#${id}c)`}
                />
                <path d='M20 70 60 90v8L20 78Z' fill={surface} strokeOpacity='.35' />
                <path d='M60 90 100 70v8L60 98Z' fill={surface} strokeOpacity='.35' />
            </g>
            <g data-a='envelope'>
                <g
                    transform='matrix(.866 .5 0 1 46 9)'
                    stroke='currentColor'
                    strokeLinejoin='round'
                    strokeLinecap='round'
                >
                    <rect width='32' height='21' rx='1.5' fill={surface} strokeOpacity='.45' />
                    <path d='M.8 20.4 12.5 11M31.2 20.4 19.5 11' strokeOpacity='.22' />
                    <path
                        data-a='flap'
                        d='M.6 .6 16 11.5 31.4 .6Z'
                        fill={surface}
                        strokeOpacity='.45'
                    />
                </g>
            </g>
        </MotionFrame>
    )
}

const scanStops = [
    [0, 0, 0],
    [0.14, 0, 0],
    [0.3, 26, 13],
    [0.42, 26, 13],
    [0.58, 52, 26],
    [0.8, 52, 26],
    [1, 0, 0]
] as const

const tileWindows = [
    [0.02, 0.13],
    [0.31, 0.41],
    [0.59, 0.66]
] as const

type TileProps = {
    cx: number
    cy: number
    surface: string
}

function Tile({ cx, cy, surface }: TileProps) {
    function point(s: number, t: number) {
        return `${(cx + s * 18 - t * 18).toFixed(2)} ${(cy - 9 + s * 9 + t * 9).toFixed(2)}`
    }

    return (
        <g
            data-a='tile'
            stroke='currentColor'
            strokeOpacity='.3'
            strokeLinejoin='round'
            strokeLinecap='round'
        >
            <path d={`M${cx - 18} ${cy} ${cx} ${cy + 9}v3L${cx - 18} ${cy + 3}Z`} fill={surface} />
            <path d={`M${cx} ${cy + 9} ${cx + 18} ${cy}v3L${cx} ${cy + 12}Z`} fill={surface} />
            <path
                d={`M${cx} ${cy - 9} ${cx + 18} ${cy} ${cx} ${cy + 9} ${cx - 18} ${cy}Z`}
                fill={surface}
            />
            <path
                d={`M${point(0.15, 0.32)} ${point(0.75, 0.32)}M${point(0.15, 0.58)} ${point(0.5, 0.58)}`}
                strokeWidth='1.3'
            />
        </g>
    )
}

function animateTiles(node: HTMLElement) {
    const duration = 5200
    loop(
        one(node, 'scan'),
        scanStops.map(([offset, x, y]) => ({ offset, transform: `translate(${x}px, ${y}px)` })),
        { duration, easing: easeInOut }
    )
    const lens = one(node, 'lens')
    pivot(lens, 'fill-box', 'center')
    loop(
        lens,
        [
            { transform: 'rotate(0deg)', offset: 0 },
            { transform: 'rotate(0deg)', offset: 0.6 },
            { transform: 'rotate(-9deg)', offset: 0.64 },
            { transform: 'rotate(7deg)', offset: 0.68 },
            { transform: 'rotate(-4deg)', offset: 0.72 },
            { transform: 'rotate(0deg)', offset: 0.76 },
            { transform: 'rotate(0deg)', offset: 1 }
        ],
        { duration }
    )
    loop(
        one(node, 'spot'),
        [
            { opacity: 1, offset: 0 },
            { opacity: 1, offset: 0.62 },
            { opacity: 0.25, offset: 0.7 },
            { opacity: 0.25, offset: 0.8 },
            { opacity: 1, offset: 0.92 },
            { opacity: 1, offset: 1 }
        ],
        { duration }
    )
    all(node, 'tile').forEach((tileNode, index) => {
        const [start, end] = tileWindows[index] ?? tileWindows[0]
        loop(
            tileNode,
            [
                { strokeOpacity: 0.3, offset: 0 },
                { strokeOpacity: 0.3, offset: start },
                { strokeOpacity: 0.85, offset: start + 0.03 },
                { strokeOpacity: 0.85, offset: end },
                { strokeOpacity: 0.3, offset: end + 0.05 },
                { strokeOpacity: 0.3, offset: 1 }
            ],
            { duration }
        )
    })
}

export function TilesIllustration(props: IllustrationProps) {
    const id = useId()
    const surface = `url(#${id}g)`
    return (
        <MotionFrame {...props} motion={animateTiles} size='h-[106px] w-30' viewBox='0 0 120 106'>
            <IsometricDefs id={id} />
            <ellipse
                cx='62'
                cy='98'
                rx='48'
                ry='6'
                fill='currentColor'
                fillOpacity='.07'
                filter={`url(#${id}b)`}
            />
            <Tile cx={36} cy={60} surface={surface} />
            <Tile cx={62} cy={73} surface={surface} />
            <Tile cx={88} cy={86} surface={surface} />
            <g data-a='scan' stroke='currentColor' strokeLinecap='round'>
                <ellipse
                    data-a='spot'
                    cx='36'
                    cy='60'
                    rx='12'
                    ry='6'
                    fill='currentColor'
                    fillOpacity='.07'
                    strokeOpacity='.35'
                    strokeDasharray='2 2.5'
                />
                <path
                    d='M28 39 24.5 59M44 39 47.5 59'
                    strokeOpacity='.14'
                    strokeDasharray='1.5 2.5'
                />
                <g data-a='lens'>
                    <path d='M43.2 25.8 49.5 19.5' strokeWidth='2.4' strokeOpacity='.5' />
                    <circle
                        cx='36'
                        cy='33'
                        r='10'
                        fill={surface}
                        fillOpacity='.9'
                        strokeOpacity='.5'
                    />
                    <circle cx='36' cy='33' r='7' strokeOpacity='.12' />
                    <path d='M30.6 30.2A6.2 6.2 0 0 1 35 27' strokeOpacity='.4' />
                </g>
            </g>
        </MotionFrame>
    )
}

const drawWindows = [
    [0, 0.22],
    [0.12, 0.34],
    [0.3, 0.48]
] as const

function animateKeyCard(node: HTMLElement) {
    const duration = 3800
    all(node, 'draw').forEach((path, index) => {
        const [start, end] = drawWindows[index] ?? drawWindows[0]
        loop(
            path,
            [
                { strokeDashoffset: 1, offset: 0 },
                { strokeDashoffset: 1, offset: start },
                { strokeDashoffset: 0, offset: end },
                { strokeDashoffset: 0, offset: 0.84 },
                { strokeDashoffset: -1, offset: 0.98 },
                { strokeDashoffset: -1, offset: 1 }
            ],
            { duration, easing: easeOut }
        )
    })
    all(node, 'dot').forEach((dot, index) => {
        const start = 0.46 + index * 0.04
        loop(
            dot,
            [
                { fillOpacity: 0.2, offset: 0 },
                { fillOpacity: 0.2, offset: start },
                { fillOpacity: 0.85, offset: start + 0.04 },
                { fillOpacity: 0.85, offset: 0.84 },
                { fillOpacity: 0.2, offset: 0.96 },
                { fillOpacity: 0.2, offset: 1 }
            ],
            { duration, easing: easeOut }
        )
    })
    loop(one(node, 'ghost'), [{ strokeDashoffset: 0 }, { strokeDashoffset: -12 }], {
        duration: 1800,
        easing: 'linear'
    })
}

export function KeyCardIllustration(props: IllustrationProps) {
    const id = useId()
    const surface = `url(#${id}g)`
    return (
        <MotionFrame {...props} motion={animateKeyCard} size='h-[106px] w-30' viewBox='0 0 120 106'>
            <IsometricDefs id={id} />
            <ellipse
                cx='54'
                cy='99'
                rx='40'
                ry='6'
                fill='currentColor'
                fillOpacity='.07'
                filter={`url(#${id}b)`}
            />
            <g transform='matrix(.9 -.44 0 1 40 52)' stroke='currentColor'>
                <rect
                    data-a='ghost'
                    width='64'
                    height='38'
                    rx='3'
                    strokeOpacity='.22'
                    strokeDasharray='3 3'
                />
            </g>
            <g stroke='currentColor' strokeOpacity='.3' strokeLinejoin='round'>
                <path d='M24 62 21 63.5v38l3-1.5Z' fill={surface} />
                <path d='M24 100 81.6 71.8 78.6 73.3 21 101.5Z' fill={surface} />
            </g>
            <g
                transform='matrix(.9 -.44 0 1 24 62)'
                stroke='currentColor'
                strokeLinecap='round'
                strokeLinejoin='round'
            >
                <rect width='64' height='38' rx='3' fill={surface} strokeOpacity='.4' />
                <circle
                    data-a='draw'
                    cx='13'
                    cy='14'
                    r='6.5'
                    pathLength='1'
                    strokeDasharray='1'
                    strokeOpacity='.6'
                    transform='rotate(-90 13 14)'
                />
                <circle cx='13' cy='14' r='2' strokeOpacity='.3' />
                <path
                    data-a='draw'
                    d='M19.5 14H50'
                    pathLength='1'
                    strokeDasharray='1'
                    strokeOpacity='.6'
                />
                <path
                    data-a='draw'
                    d='M37 14v4.5h3V16h3v3.5h3V14'
                    pathLength='1'
                    strokeDasharray='1'
                    strokeOpacity='.6'
                />
                <path d='M54 6h4' strokeOpacity='.2' />
                <rect
                    x='8'
                    y='25'
                    width='48'
                    height='8'
                    rx='4'
                    fill='currentColor'
                    fillOpacity='.03'
                    strokeOpacity='.25'
                />
                {Array.from({ length: 8 }, (_, index) => (
                    <circle
                        key={index}
                        data-a='dot'
                        cx={(13 + index * 5.4).toFixed(1)}
                        cy='29'
                        r='1.2'
                        fill='currentColor'
                        fillOpacity='.2'
                        stroke='none'
                    />
                ))}
            </g>
        </MotionFrame>
    )
}

const logWidths = [36, 22, 42, 18]

function animateTerminal(node: HTMLElement) {
    const duration = 4200
    const chevrons = all(node, 'chevron')
    all(node, 'bar').forEach((bar, index) => {
        const start = 0.04 + index * 0.13
        loop(
            bar,
            [
                { strokeDashoffset: 1, offset: 0 },
                { strokeDashoffset: 1, offset: start },
                { strokeDashoffset: 0, offset: start + 0.1 },
                { strokeDashoffset: 0, offset: 1 }
            ],
            { duration, easing: easeOut }
        )
        loop(
            chevrons[index] ?? null,
            [
                { opacity: 0, offset: 0 },
                { opacity: 0, offset: start },
                { opacity: 1, offset: start + 0.02 },
                { opacity: 1, offset: 1 }
            ],
            { duration, easing: 'linear' }
        )
    })
    loop(
        one(node, 'log'),
        [
            { opacity: 1, offset: 0 },
            { opacity: 1, offset: 0.8 },
            { opacity: 0, offset: 0.94 },
            { opacity: 0, offset: 1 }
        ],
        { duration, easing: 'linear' }
    )
    loop(
        one(node, 'caret'),
        [
            { opacity: 1, offset: 0 },
            { opacity: 1, offset: 0.5 },
            { opacity: 0, offset: 0.5 },
            { opacity: 0, offset: 1 }
        ],
        { duration: 1000, easing: 'linear' }
    )
    loop(one(node, 'status'), [{ opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }], {
        duration: 1600
    })
}

export function TerminalIllustration(props: IllustrationProps) {
    const id = useId()
    const surface = `url(#${id}g)`
    return (
        <MotionFrame
            {...props}
            motion={animateTerminal}
            size='h-[106px] w-30'
            viewBox='0 0 120 106'
        >
            <IsometricDefs id={id} />
            <ellipse
                cx='56'
                cy='101'
                rx='40'
                ry='5'
                fill='currentColor'
                fillOpacity='.07'
                filter={`url(#${id}b)`}
            />
            <path
                d='M20 68 84.8 99.7v2.6L20 70.6Z'
                fill={surface}
                stroke='currentColor'
                strokeOpacity='.3'
                strokeLinejoin='round'
            />
            <g
                transform='matrix(.9 .44 0 1 20 16)'
                stroke='currentColor'
                strokeLinecap='round'
                strokeLinejoin='round'
            >
                <rect width='72' height='52' rx='3' fill={surface} strokeOpacity='.4' />
                <path d='M0 10h72' strokeOpacity='.2' />
                <circle cx='6' cy='5' r='1.3' fill='currentColor' fillOpacity='.3' stroke='none' />
                <circle
                    cx='10.5'
                    cy='5'
                    r='1.3'
                    fill='currentColor'
                    fillOpacity='.3'
                    stroke='none'
                />
                <circle cx='15' cy='5' r='1.3' fill='currentColor' fillOpacity='.3' stroke='none' />
                <rect x='47' y='2.5' width='21' height='5' rx='2.5' strokeOpacity='.22' />
                <circle
                    className='fill-(color:--esi-accent)'
                    data-a='status'
                    cx='50.5'
                    cy='5'
                    r='1.2'
                    stroke='none'
                />
                <path d='M53.5 5H64' strokeOpacity='.25' strokeWidth='1.2' />
                <g data-a='log'>
                    {logWidths.map((width, index) => {
                        const y = 18 + index * 7
                        return (
                            <Fragment key={width}>
                                <path
                                    data-a='chevron'
                                    d={`M5 ${y - 2}l2 2-2 2`}
                                    strokeOpacity='.4'
                                />
                                <path
                                    data-a='bar'
                                    d={`M11 ${y}h${width}`}
                                    pathLength='1'
                                    strokeDasharray='1'
                                    strokeWidth='1.6'
                                    strokeOpacity={index === 3 ? 0.22 : 0.35}
                                />
                            </Fragment>
                        )
                    })}
                </g>
                <path d='M5 44l2 2-2 2' strokeOpacity='.4' />
                <rect
                    data-a='caret'
                    x='10.5'
                    y='44'
                    width='3'
                    height='4'
                    rx='.5'
                    fill='currentColor'
                    fillOpacity='.6'
                    stroke='none'
                />
            </g>
        </MotionFrame>
    )
}

const easeIn = 'cubic-bezier(0.55, 0, 1, 0.45)'
const easeOutSoft = 'cubic-bezier(0, 0.55, 0.45, 1)'

function animateEnvelope(node: HTMLElement) {
    const duration = 5600
    sequence(
        one(node, 'flap-closed'),
        [
            { transform: 'scaleY(1)', offset: 0 },
            { transform: 'scaleY(1)', offset: 0.06, easing: easeIn },
            { transform: 'scaleY(0)', offset: 0.14 },
            { transform: 'scaleY(0)', offset: 0.84, easing: easeOutSoft },
            { transform: 'scaleY(1)', offset: 0.92 },
            { transform: 'scaleY(1)', offset: 1 }
        ],
        duration
    )
    sequence(
        one(node, 'flap-open'),
        [
            { transform: 'scaleY(0)', offset: 0 },
            { transform: 'scaleY(0)', offset: 0.14, easing: easeOutSoft },
            { transform: 'scaleY(1)', offset: 0.22 },
            { transform: 'scaleY(1)', offset: 0.76, easing: easeIn },
            { transform: 'scaleY(0)', offset: 0.84 },
            { transform: 'scaleY(0)', offset: 1 }
        ],
        duration
    )
    sequence(
        one(node, 'sheet'),
        [
            { transform: 'translateY(0)', offset: 0 },
            { transform: 'translateY(0)', offset: 0.2, easing: easeOut },
            { transform: 'translateY(-30px)', offset: 0.4 },
            { transform: 'translateY(-30px)', offset: 0.64 },
            { transform: 'translateY(0)', offset: 0.76 },
            { transform: 'translateY(0)', offset: 1 }
        ],
        duration
    )
    sequence(
        one(node, 'check'),
        [
            { strokeDashoffset: 1, offset: 0 },
            { strokeDashoffset: 1, offset: 0.36, easing: easeOut },
            { strokeDashoffset: 0, offset: 0.48 },
            { strokeDashoffset: 0, offset: 0.6 },
            { strokeDashoffset: -1, offset: 0.66 },
            { strokeDashoffset: -1, offset: 1 }
        ],
        duration
    )
    all(node, 'spark').forEach((spark, index) => {
        pivot(spark, 'fill-box', 'center')
        loop(
            spark,
            [
                { opacity: 0.25, scale: '0.7' },
                { opacity: 1, scale: '1.15' },
                { opacity: 0.25, scale: '0.7' }
            ],
            { duration: 2400, delay: index * 700, fill: 'backwards' }
        )
    })
}

export function EnvelopeIllustration(props: IllustrationProps) {
    const id = useId()
    const gradient = `${id}g`
    return (
        <MotionFrame {...props} motion={animateEnvelope} size='h-28 w-45' viewBox='0 0 200 124'>
            <SurfaceGradient id={gradient} />
            <ellipse
                cx='100'
                cy='117'
                rx='50'
                ry='5'
                fill='currentColor'
                fillOpacity='0.06'
                style={{ filter: 'blur(3px)' }}
            />
            <g stroke='currentColor' strokeWidth='0.8' strokeOpacity='0.45'>
                <path data-a='spark' d='M34 38v7M30.5 41.5h7' />
                <path data-a='spark' d='M168 25v6M165 28h6' />
                <path data-a='spark' d='M173 85v5M170.5 87.5h5' />
            </g>
            <rect
                className='fill-(color:--esi-panel) stroke-(color:--es-border)'
                x='52'
                y='49.5'
                width='96'
                height='60.5'
                rx='5'
            />
            <path
                className='fill-(color:--esi-panel) stroke-(color:--es-border)'
                data-a='flap-open'
                d='M53 49.5 L96.5 18 a6 6 0 0 1 7 0 L147 49.5'
                style={{ transformBox: 'view-box', transformOrigin: '100px 49.5px' }}
            />
            <g data-a='sheet' style={{ transform: 'translateY(-30px)' }}>
                <rect
                    className='fill-(color:--esi-raised) stroke-(color:--esi-line)'
                    x='62'
                    y='60'
                    width='76'
                    height='48'
                    rx='3'
                />
                <path
                    data-a='check'
                    pathLength='1'
                    strokeDasharray='1'
                    d='M91.5 74.5l6 6 11.5-12.5'
                    stroke='currentColor'
                    strokeOpacity='0.9'
                    strokeWidth='1.4'
                />
                <path d='M86 90h28M92 96h16' stroke='currentColor' strokeOpacity='0.18' />
            </g>
            <path
                className='stroke-(color:--es-border)'
                d='M52 51.5 L97 81.5 a5.5 5.5 0 0 0 6 0 L148 51.5 V105 a5 5 0 0 1 -5 5 H57 a5 5 0 0 1 -5 -5 Z'
                fill={`url(#${gradient})`}
            />
            <path
                className='stroke-(color:--es-border)'
                d='M54.5 108 L88 76.5 M145.5 108 L112 76.5'
                strokeOpacity='0.7'
            />
            <path
                className='fill-(color:--esi-panel) stroke-(color:--es-border)'
                data-a='flap-closed'
                d='M52.5 49.5 L96.6 83.5 a5.5 5.5 0 0 0 6.8 0 L147.5 49.5 Z'
                style={{
                    transformBox: 'view-box',
                    transformOrigin: '100px 49.5px',
                    transform: 'scaleY(0)'
                }}
            />
        </MotionFrame>
    )
}

const queryStops = [
    [90, 52],
    [150, 58],
    [98, 80],
    [148, 98]
] as const

type QueryRowProps = {
    y: number
    first: number
    second: number
}

function QueryRow({ y, first, second }: QueryRowProps) {
    return (
        <g data-a='row'>
            <rect
                className='stroke-(color:--esi-line)'
                x='44'
                y={y}
                width='18'
                height='18'
                rx='4.5'
                strokeDasharray='2 2.6'
            />
            <rect
                className='fill-(color:--es-border)'
                x='70'
                y={y + 3}
                width={first}
                height='4.5'
                rx='2.25'
            />
            <rect
                className='fill-(color:--es-border)'
                x='70'
                y={y + 11}
                width={second}
                height='3.5'
                rx='1.75'
                fillOpacity='0.55'
            />
        </g>
    )
}

function queryStopAt(index: number) {
    const [x, y] = queryStops[index] ?? queryStops[0]
    return `translate(${x}px, ${y}px)`
}

function animateQuery(node: HTMLElement) {
    const duration = 7200
    const caret = one(node, 'caret')
    sequence(
        one(node, 'query'),
        [
            { transform: 'scaleX(0)', offset: 0, easing: 'steps(7, end)' },
            { transform: 'scaleX(1)', offset: 0.16 },
            { transform: 'scaleX(1)', offset: 0.92, easing: easeOut },
            { transform: 'scaleX(0)', offset: 0.97 },
            { transform: 'scaleX(0)', offset: 1 }
        ],
        duration
    )
    sequence(
        caret,
        [
            { transform: 'translateX(-47px)', offset: 0, easing: 'steps(7, end)' },
            { transform: 'translateX(0)', offset: 0.16 },
            { transform: 'translateX(0)', offset: 0.92, easing: easeOut },
            { transform: 'translateX(-47px)', offset: 0.97 },
            { transform: 'translateX(-47px)', offset: 1 }
        ],
        duration
    )
    loop(caret, [{ opacity: 1 }, { opacity: 0.15 }, { opacity: 1 }], { duration: 1000 })
    all(node, 'row').forEach((rowNode, index) =>
        loop(rowNode, [{ opacity: 0.45 }, { opacity: 1 }, { opacity: 0.45 }], {
            duration: 2000,
            delay: index * 260,
            fill: 'backwards'
        })
    )
    sequence(
        one(node, 'lens'),
        [
            { transform: queryStopAt(0), offset: 0 },
            { transform: queryStopAt(0), offset: 0.12 },
            { transform: queryStopAt(1), offset: 0.25 },
            { transform: queryStopAt(1), offset: 0.37 },
            { transform: queryStopAt(2), offset: 0.5 },
            { transform: queryStopAt(2), offset: 0.62 },
            { transform: queryStopAt(3), offset: 0.75 },
            { transform: queryStopAt(3), offset: 0.87 },
            { transform: queryStopAt(0), offset: 1 }
        ],
        duration
    )
}

export function QueryIllustration(props: IllustrationProps) {
    const id = useId()
    const gradient = `${id}g`
    return (
        <MotionFrame
            {...props}
            motion={animateQuery}
            size='h-[107px] w-[189px]'
            viewBox='0 0 220 124'
        >
            <SurfaceGradient id={gradient} />
            <rect
                className='stroke-(color:--es-border)'
                x='44'
                y='5.5'
                width='132'
                height='25'
                rx='12.5'
                fill={`url(#${gradient})`}
            />
            <circle
                cx='58'
                cy='17'
                r='3.6'
                stroke='currentColor'
                strokeOpacity='0.45'
                strokeWidth='1.1'
            />
            <path
                d='M60.7 19.7l2.6 2.6'
                stroke='currentColor'
                strokeOpacity='0.45'
                strokeWidth='1.1'
            />
            <rect
                data-a='query'
                x='70'
                y='15.5'
                width='46'
                height='5'
                rx='2.5'
                fill='currentColor'
                fillOpacity='0.3'
                style={{ transformBox: 'fill-box', transformOrigin: 'left center' }}
            />
            <rect
                data-a='caret'
                x='119'
                y='12'
                width='1.3'
                height='12'
                rx='0.65'
                fill='currentColor'
                fillOpacity='0.8'
            />
            <path d='M160 15.5l5 5m0-5l-5 5' stroke='currentColor' strokeOpacity='0.25' />
            <QueryRow y={42} first={86} second={52} />
            <QueryRow y={66} first={70} second={60} />
            <QueryRow y={90} first={78} second={40} />
            <g data-a='lens' style={{ transform: 'translate(128px, 76px)' }}>
                <circle
                    className='fill-(color:--es-background)'
                    r='19'
                    fillOpacity='0.96'
                    stroke='currentColor'
                    strokeOpacity='0.6'
                    strokeWidth='1.15'
                />
                <path
                    d='M-13 -5.5A14 14 0 0 1 -5 -13.2'
                    stroke='currentColor'
                    strokeOpacity='0.3'
                />
                <path
                    d='M-8 0h16'
                    stroke='currentColor'
                    strokeOpacity='0.32'
                    strokeWidth='1.3'
                    strokeDasharray='0.1 3.2'
                />
                <path
                    d='M13.9 13.9l10.6 10.6'
                    stroke='currentColor'
                    strokeOpacity='0.6'
                    strokeWidth='2.2'
                />
            </g>
        </MotionFrame>
    )
}

function animateToken(node: HTMLElement) {
    const duration = 5200
    all(node, 'draw').forEach((path, index) =>
        sequence(
            path,
            [
                { strokeDashoffset: 1, offset: 0, easing: easeOut },
                { strokeDashoffset: 0, offset: 0.3 },
                { strokeDashoffset: 0, offset: 0.88 },
                { strokeDashoffset: -1, offset: 1 }
            ],
            duration,
            index * 110
        )
    )
    sequence(
        one(node, 'key'),
        [
            { transform: 'translateX(0)', offset: 0 },
            { transform: 'translateX(0)', offset: 0.38 },
            { transform: 'translateX(5px)', offset: 0.48 },
            { transform: 'translateX(5px)', offset: 0.86 },
            { transform: 'translateX(0)', offset: 0.96 },
            { transform: 'translateX(0)', offset: 1 }
        ],
        duration
    )
    all(node, 'dot').forEach((dot, index) => {
        const on = 0.44 + index * 0.03
        loop(
            dot,
            [
                { opacity: 0.15, offset: 0 },
                { opacity: 0.15, offset: on },
                { opacity: 1, offset: on + 0.015 },
                { opacity: 1, offset: 0.9 },
                { opacity: 0.15, offset: 0.96 },
                { opacity: 0.15, offset: 1 }
            ],
            { duration, easing: 'linear' }
        )
    })
    loop(one(node, 'tether'), [{ strokeDashoffset: 0 }, { strokeDashoffset: -10 }], {
        duration: 1600,
        easing: 'linear'
    })
}

export function TokenIllustration(props: IllustrationProps) {
    const id = useId()
    const gradient = `${id}g`
    return (
        <MotionFrame
            {...props}
            motion={animateToken}
            size='h-[107px] w-[189px]'
            viewBox='0 0 220 124'
        >
            <SurfaceGradient id={gradient} />
            <ellipse
                cx='110'
                cy='116'
                rx='70'
                ry='4.5'
                fill='currentColor'
                fillOpacity='0.05'
                style={{ filter: 'blur(3px)' }}
            />
            <path
                data-a='tether'
                d='M132 19C158 17 174 40 170 71'
                stroke='currentColor'
                strokeOpacity='0.28'
                strokeWidth='0.9'
                strokeDasharray='2 3'
            />
            <g transform='translate(72 41) rotate(-20)'>
                <g data-a='key' stroke='currentColor' strokeWidth='1.15'>
                    <circle
                        data-a='draw'
                        pathLength='1'
                        strokeDasharray='1'
                        r='12'
                        strokeOpacity='0.75'
                    />
                    <circle
                        data-a='draw'
                        pathLength='1'
                        strokeDasharray='1'
                        cx='-3.5'
                        r='3.2'
                        strokeOpacity='0.5'
                    />
                    <path
                        data-a='draw'
                        pathLength='1'
                        strokeDasharray='1'
                        d='M11.7 -2.8H57a2.8 2.8 0 0 1 0 5.6H11.7'
                        strokeOpacity='0.75'
                    />
                    <path
                        data-a='draw'
                        pathLength='1'
                        strokeDasharray='1'
                        d='M33 2.8v6.2h5.5V2.8'
                        strokeOpacity='0.75'
                    />
                    <path
                        data-a='draw'
                        pathLength='1'
                        strokeDasharray='1'
                        d='M43 2.8v4.2h5.5V2.8'
                        strokeOpacity='0.75'
                    />
                    <path d='M17 0h34' strokeOpacity='0.2' strokeDasharray='1 3' />
                </g>
            </g>
            <rect
                className='stroke-(color:--es-border)'
                x='26'
                y='74'
                width='168'
                height='32'
                rx='8'
                fill={`url(#${gradient})`}
            />
            <circle
                className='fill-(color:--es-background)'
                cx='170'
                cy='74'
                r='1.7'
                stroke='currentColor'
                strokeOpacity='0.45'
                strokeWidth='0.9'
            />
            <text x='38' y='93' fontSize='8.5' fill='currentColor' fillOpacity='0.45'>
                sk_live_
            </text>
            {Array.from({ length: 12 }, (_, index) => (
                <circle
                    key={index}
                    data-a='dot'
                    cx={(88 + index * 7.4).toFixed(1)}
                    cy='90'
                    r='1.9'
                    fill='currentColor'
                    fillOpacity='0.8'
                />
            ))}
            <g stroke='currentColor' strokeOpacity='0.35'>
                <rect x='176.5' y='87' width='7.5' height='8.5' rx='1.8' />
                <path d='M179.5 87v-1.2a1.8 1.8 0 0 1 1.8-1.8h3.9a1.8 1.8 0 0 1 1.8 1.8v4.9a1.8 1.8 0 0 1-1.8 1.8H184' />
            </g>
        </MotionFrame>
    )
}

const pulseStart = 0.06
const pulseEnd = 0.66

type CommitProps = {
    x: number
    y: number
    along: number
    opacity: number
    radius?: number
}

function Commit({ x, y, along, opacity, radius = 3.4 }: CommitProps) {
    return (
        <circle
            className='fill-(color:--es-background)'
            data-a='commit'
            data-along={along}
            cx={x}
            cy={y}
            r={radius}
            stroke='currentColor'
            strokeOpacity={opacity}
            strokeWidth='1.1'
        />
    )
}

function animatePipeline(root: HTMLElement) {
    const duration = 5200
    const pulse = root.querySelector<SVGPathElement>('[data-a="pulse"]')
    if (!pulse) return
    loop(
        pulse,
        [
            { strokeDashoffset: 0.09, offset: 0 },
            { strokeDashoffset: 0.09, offset: pulseStart },
            { strokeDashoffset: -1.02, offset: pulseEnd },
            { strokeDashoffset: -1.02, offset: 1 }
        ],
        { duration, easing: 'linear' }
    )
    all(root, 'commit').forEach((circle) => {
        pivot(circle, 'fill-box', 'center')
        const base = Number(circle.getAttribute('stroke-opacity'))
        const hit = pulseStart + Number(circle.dataset.along) * (pulseEnd - pulseStart)
        loop(
            circle,
            [
                { strokeOpacity: base, scale: '1', offset: 0 },
                { strokeOpacity: base, scale: '1', offset: Math.max(0, hit - 0.02) },
                { strokeOpacity: 1, scale: '1.5', offset: hit + 0.02, easing: easeOut },
                { strokeOpacity: base, scale: '1', offset: Math.min(0.98, hit + 0.2) },
                { strokeOpacity: base, scale: '1', offset: 1 }
            ],
            { duration, easing: 'linear' }
        )
    })
    const ring = one(root, 'ring')
    pivot(ring, 'fill-box', 'center')
    loop(ring, [{ strokeDashoffset: 0 }, { strokeDashoffset: -4.54 }], {
        duration: 2400,
        easing: 'linear'
    })
    sequence(
        ring,
        [
            { scale: '1', offset: 0 },
            { scale: '1', offset: 0.64, easing: easeOut },
            { scale: '1.3', offset: 0.7 },
            { scale: '1', offset: 0.84 },
            { scale: '1', offset: 1 }
        ],
        duration
    )
    sequence(
        one(root, 'slot'),
        [
            { opacity: 0.55, transform: 'translateY(0)', offset: 0 },
            { opacity: 0.55, transform: 'translateY(0)', offset: 0.66, easing: easeOut },
            { opacity: 1, transform: 'translateY(-2px)', offset: 0.74 },
            { opacity: 0.55, transform: 'translateY(0)', offset: 0.95 },
            { opacity: 0.55, transform: 'translateY(0)', offset: 1 }
        ],
        duration
    )
    loop(one(root, 'live'), [{ opacity: 0.35 }, { opacity: 1 }, { opacity: 0.35 }], {
        duration: 1600
    })
}

export function PipelineIllustration(props: IllustrationProps) {
    return (
        <MotionFrame {...props} motion={animatePipeline} size='h-25 w-55' viewBox='0 20 220 100'>
            <path className='stroke-(color:--esi-line)' d='M20 88H170' strokeWidth='1.1' />
            <path
                d='M170 88h19.5'
                stroke='currentColor'
                strokeOpacity='0.3'
                strokeDasharray='1.5 3'
            />
            <path
                className='stroke-(color:--esi-line)'
                d='M56 88C76 88 74 48 94 48H132C152 48 150 88 170 88'
                strokeWidth='1.1'
            />
            <path
                data-a='pulse'
                pathLength='1'
                d='M20 88H56C76 88 74 48 94 48H132C152 48 150 88 170 88H189.5'
                stroke='currentColor'
                strokeOpacity='0.95'
                strokeWidth='1.5'
                strokeDasharray='0.07 2'
                strokeDashoffset='0.09'
            />
            <Commit x={34} y={88} along={0.067} opacity={0.4} />
            <Commit x={56} y={88} along={0.171} opacity={0.5} />
            <Commit x={104} y={48} along={0.496} opacity={0.55} />
            <Commit x={124} y={48} along={0.592} opacity={0.55} />
            <Commit x={170} y={88} along={0.908} radius={4} opacity={0.6} />
            <g data-a='slot'>
                <rect
                    x='174'
                    y='44'
                    width='42'
                    height='24'
                    rx='5'
                    stroke='currentColor'
                    strokeOpacity='0.35'
                    strokeDasharray='2 2.6'
                />
                <rect
                    x='180'
                    y='51'
                    width='18'
                    height='3.5'
                    rx='1.75'
                    fill='currentColor'
                    fillOpacity='0.2'
                />
                <rect
                    x='180'
                    y='58'
                    width='28'
                    height='3'
                    rx='1.5'
                    fill='currentColor'
                    fillOpacity='0.12'
                />
            </g>
            <path
                d='M196 72v8'
                stroke='currentColor'
                strokeOpacity='0.3'
                strokeWidth='1.1'
                strokeDasharray='0.1 2.6'
            />
            <circle
                data-a='ring'
                cx='196'
                cy='88'
                r='6.5'
                stroke='currentColor'
                strokeOpacity='0.45'
                strokeDasharray='2 2.54'
            />
            <circle className='fill-(color:--esi-accent)' data-a='live' cx='196' cy='88' r='1.7' />
            <text x='20' y='104' fontSize='6.5' fill='currentColor' fillOpacity='0.4'>
                main
            </text>
            <text
                x='113'
                y='38'
                fontSize='6.5'
                textAnchor='middle'
                fill='currentColor'
                fillOpacity='0.4'
            >
                feat/first-deploy
            </text>
            <text
                x='216'
                y='104'
                fontSize='6.5'
                textAnchor='end'
                fill='currentColor'
                fillOpacity='0.4'
            >
                production
            </text>
        </MotionFrame>
    )
}

const resultRows = [
    { y: 8, width: 74, opacity: 0.45 },
    { y: 29, width: 92, opacity: 0.7 },
    { y: 50, width: 60, opacity: 0.85 },
    { y: 71, width: 84, opacity: 0.7 },
    { y: 92, width: 68, opacity: 0.45 }
]
const lensAxis = [-18, -10.8, -3.6, 3.6, 10.8, 18]
const lensDots = lensAxis
    .flatMap((x) => lensAxis.map((y) => ({ x, y, distance: Math.hypot(x, y) })))
    .filter(({ distance }) => distance < 24)
const lensStops = [
    [66, 36],
    [146, 32],
    [136, 66],
    [80, 68]
] as const
const lensWindows = [
    [0, 0.13],
    [0.25, 0.38],
    [0.5, 0.63],
    [0.75, 0.88]
] as const

function animateLens(node: HTMLElement) {
    const path: Keyframe[] = []
    const zero: Keyframe[] = [{ opacity: 0, transform: 'scale(0.9)', offset: 0 }]
    lensStops.forEach(([x, y], index) => {
        const transform = `translate(${x}px,${y}px)`
        const [from, to] = lensWindows[index] ?? lensWindows[0]
        path.push(
            { transform, offset: from, easing: 'linear' },
            { transform, offset: to, easing: easeInOut }
        )
        if (index > 0) zero.push({ opacity: 0, transform: 'scale(0.9)', offset: from - 0.02 })
        zero.push(
            { opacity: 1, transform: 'scale(1)', offset: from + 0.03 },
            { opacity: 1, transform: 'scale(1)', offset: to - 0.01 },
            { opacity: 0, transform: 'scale(0.9)', offset: to + 0.03 }
        )
    })
    path.push({ transform: 'translate(66px,36px)', offset: 1 })
    zero.push({ opacity: 0, transform: 'scale(0.9)', offset: 1 })
    loop(one(node, 'lens'), path, { duration: 7600, easing: 'linear' })
    loop(one(node, 'zero'), zero, { duration: 7600, easing: 'linear' })
}

export function LensIllustration(props: IllustrationProps) {
    const id = useId()
    return (
        <MotionFrame
            {...props}
            motion={animateLens}
            size='h-28 w-55'
            viewBox='0 0 220 112'
            stroke='currentColor'
        >
            <defs>
                <linearGradient id={`${id}-fade`} x1='0' y1='0' x2='0' y2='1'>
                    <stop
                        className='[stop-color:var(--es-background)]'
                        offset='0'
                        stopOpacity='0'
                    />
                    <stop className='[stop-color:var(--es-background)]' offset='1' />
                </linearGradient>
                <radialGradient id={`${id}-glass`} cx='0.35' cy='0.28' r='0.8'>
                    <stop offset='0' stopColor='currentColor' stopOpacity='0.1' />
                    <stop offset='0.6' stopColor='currentColor' stopOpacity='0.015' />
                    <stop offset='1' stopColor='currentColor' stopOpacity='0.04' />
                </radialGradient>
            </defs>
            {resultRows.map(({ y, width, opacity }) => (
                <g key={y} opacity={opacity}>
                    <rect
                        x='22.5'
                        y={y + 0.5}
                        width='175'
                        height='16'
                        rx='4'
                        strokeOpacity='0.14'
                        strokeWidth='1'
                        fill='currentColor'
                        fillOpacity='0.015'
                    />
                    <rect
                        x='28'
                        y={y + 4.5}
                        width='8'
                        height='8'
                        rx='2'
                        strokeOpacity='0.4'
                        strokeWidth='0.75'
                    />
                    <path d={`M44 ${y + 8.5}h${width}`} strokeOpacity='0.26' strokeWidth='3' />
                    <path d={`M168 ${y + 8.5}h20`} strokeOpacity='0.12' strokeWidth='3' />
                </g>
            ))}
            <rect
                x='14'
                y='76'
                width='192'
                height='36'
                fill={`url(#${id}-fade)`}
                stroke='none'
                opacity='0.85'
            />
            <g data-a='lens' style={{ transform: 'translate(110px,50px)' }}>
                <g transform='rotate(45)'>
                    <rect
                        className='fill-(color:--esi-raised)'
                        x='29'
                        y='-3'
                        width='7'
                        height='6'
                        strokeOpacity='0.5'
                        strokeWidth='1'
                    />
                    <rect
                        className='fill-(color:--esi-raised)'
                        x='36'
                        y='-5'
                        width='27'
                        height='10'
                        rx='5'
                        strokeOpacity='0.55'
                        strokeWidth='1'
                    />
                    <path d='M43 -5v10M47 -5v10M51 -5v10' strokeOpacity='0.22' strokeWidth='0.75' />
                </g>
                <circle className='fill-(color:--es-background)' r='30' stroke='none' />
                {lensDots.map(({ x, y, distance }) => (
                    <circle
                        key={`${x}-${y}`}
                        cx={x.toFixed(1)}
                        cy={y.toFixed(1)}
                        r='0.65'
                        fill='currentColor'
                        fillOpacity={(0.34 - distance * 0.01).toFixed(2)}
                        stroke='none'
                    />
                ))}
                <circle r='30' fill={`url(#${id}-glass)`} strokeOpacity='0.75' strokeWidth='1.25' />
                <circle r='26.5' strokeOpacity='0.2' strokeWidth='0.75' />
                <circle
                    r='33.5'
                    strokeOpacity='0.3'
                    strokeWidth='2'
                    strokeLinecap='butt'
                    strokeDasharray='0.6 4.66'
                />
                <path d='M-21 -9A23 23 0 0 1 -9 -21' strokeOpacity='0.55' strokeWidth='1.25' />
                <g data-a='zero'>
                    <rect
                        className='fill-(color:--es-background)'
                        x='-11'
                        y='-12'
                        width='22'
                        height='24'
                        rx='5'
                        strokeOpacity='0.3'
                        strokeWidth='0.75'
                        strokeDasharray='2.5 2.5'
                    />
                    <text y='5' textAnchor='middle' fill='currentColor' stroke='none' fontSize='14'>
                        0
                    </text>
                </g>
            </g>
        </MotionFrame>
    )
}

const tubeTop = 34
const tubeSwings = [1.6, -2, 2.6, -2.2, 3, -2.6]

type TubeProps = DefsProps & {
    x: number
    hang: number
    length: number
    opacity?: number
}

function Tube({ id, x, hang, length, opacity = 1 }: TubeProps) {
    return (
        <g data-a='tube' data-x={x} data-y={hang} opacity={opacity}>
            <path d={`M${x} ${hang}V${tubeTop}`} strokeOpacity='0.4' strokeWidth='0.6' />
            <path
                d={`M${x - 4} ${tubeTop}v${length}a4 1.8 0 0 0 8 0v-${length}`}
                fill={`url(#${id}-metal)`}
                strokeOpacity='0.55'
                strokeWidth='1'
            />
            <ellipse
                className='fill-(color:--esi-raised)'
                cx={x}
                cy={tubeTop}
                rx='4'
                ry='1.8'
                strokeOpacity='0.6'
                strokeWidth='0.75'
            />
            <path
                d={`M${x - 1.8} ${tubeTop + 6}v${length - 12}`}
                strokeOpacity='0.18'
                strokeWidth='0.75'
            />
        </g>
    )
}

function animateChimes(node: HTMLElement) {
    all(node, 'tube').forEach((tubeNode, index) => {
        pivot(tubeNode, 'view-box', `${tubeNode.dataset.x}px ${tubeNode.dataset.y}px`)
        const angle = tubeSwings[index] ?? 2
        loop(
            tubeNode,
            [{ transform: `rotate(${angle}deg)` }, { transform: `rotate(${-angle}deg)` }],
            {
                duration: 2100 + index * 130,
                direction: 'alternate',
                delay: -index * 420
            }
        )
    })
    const clapper = one(node, 'clapper')
    pivot(clapper, 'view-box', '110px 22px')
    loop(clapper, [{ transform: 'rotate(-4.5deg)' }, { transform: 'rotate(4.5deg)' }], {
        duration: 2600,
        direction: 'alternate'
    })
    const sail = one(node, 'sail')
    pivot(sail, 'view-box', '110px 88px')
    loop(
        sail,
        [{ transform: 'scaleX(1) rotate(3deg)' }, { transform: 'scaleX(0.45) rotate(-5deg)' }],
        {
            duration: 1900,
            direction: 'alternate'
        }
    )
    all(node, 'wave').forEach((wave, index) => {
        const right = index > 1
        const outer = index % 2
        const drift = right ? 3 : -3
        loop(
            wave,
            [
                { opacity: 0, transform: 'translateX(0)', offset: 0 },
                { opacity: outer ? 0.4 : 0.8, offset: 0.12 },
                { opacity: 0, transform: `translateX(${drift}px)`, offset: 0.42 },
                { opacity: 0, transform: `translateX(${drift}px)`, offset: 1 }
            ],
            {
                duration: 5200,
                delay: (right ? 2600 : 0) + outer * 180,
                easing: 'ease-out',
                fill: 'backwards'
            }
        )
    })
}

export function ChimesIllustration(props: IllustrationProps) {
    const id = useId()
    return (
        <MotionFrame
            {...props}
            motion={animateChimes}
            size='h-28 w-55'
            viewBox='0 0 220 112'
            stroke='currentColor'
        >
            <defs>
                <linearGradient id={`${id}-metal`} x1='0' y1='0' x2='0' y2='1'>
                    <stop className='[stop-color:var(--esi-raised)]' offset='0' />
                    <stop className='[stop-color:var(--es-background)]' offset='1' />
                </linearGradient>
            </defs>
            <ellipse
                cx='110'
                cy='109'
                rx='44'
                ry='4'
                fill='currentColor'
                fillOpacity='0.04'
                stroke='none'
            />
            <circle cx='110' cy='2.5' r='2.5' strokeOpacity='0.5' strokeWidth='1' />
            <path d='M110 5L74 18M110 5L146 18M110 5V12' strokeOpacity='0.3' strokeWidth='0.6' />
            <Tube id={id} x={94} hang={14} length={44} opacity={0.45} />
            <Tube id={id} x={126} hang={14} length={56} opacity={0.45} />
            <path
                className='fill-(color:--es-background)'
                d='M70 18v4c0 4.4 17.9 8 40 8s40-3.6 40-8v-4'
                strokeOpacity='0.45'
                strokeWidth='1'
            />
            <ellipse
                className='fill-(color:--esi-raised)'
                cx='110'
                cy='18'
                rx='40'
                ry='8'
                strokeOpacity='0.6'
                strokeWidth='1'
            />
            <ellipse
                cx='110'
                cy='18'
                rx='29'
                ry='5'
                strokeOpacity='0.2'
                strokeWidth='0.75'
                strokeDasharray='2 3'
            />
            <Tube id={id} x={77} hang={24} length={40} />
            <Tube id={id} x={143} hang={24} length={48} />
            <g data-a='clapper'>
                <path d='M110 28V64M110 68V88' strokeOpacity='0.45' strokeWidth='0.6' />
                <ellipse
                    className='fill-(color:--es-background)'
                    cx='110'
                    cy='67.5'
                    rx='12'
                    ry='3.5'
                    strokeOpacity='0.45'
                    strokeWidth='0.75'
                />
                <ellipse
                    className='fill-(color:--esi-raised)'
                    cx='110'
                    cy='65'
                    rx='12'
                    ry='3.5'
                    strokeOpacity='0.7'
                    strokeWidth='1'
                />
                <g data-a='sail'>
                    <path
                        className='fill-(color:--esi-raised)'
                        d='M110 86L119 95L110 106L101 95Z'
                        strokeOpacity='0.65'
                        strokeWidth='1'
                    />
                    <path d='M110 86V106' strokeOpacity='0.25' strokeWidth='0.75' />
                </g>
            </g>
            <Tube id={id} x={93} hang={25.5} length={50} />
            <Tube id={id} x={127} hang={25.5} length={34} />
            <g strokeWidth='1' strokeOpacity='0.45'>
                <path data-a='wave' pathLength='1' d='M60 44Q54 53 60 62' opacity='0.5' />
                <path data-a='wave' pathLength='1' d='M49 38Q39 53 49 68' opacity='0.25' />
                <path data-a='wave' pathLength='1' d='M160 44Q166 53 160 62' opacity='0.5' />
                <path data-a='wave' pathLength='1' d='M171 38Q181 53 171 68' opacity='0.25' />
            </g>
        </MotionFrame>
    )
}

const pinColumns = [74, 96, 118, 140, 162]
const pinCuts = [66, 74, 62, 78, 70]
const keySamples = 150
const keyProfile = [
    [52, 60],
    [66, 60],
    [71, 66],
    [77, 66],
    [93, 74],
    [99, 74],
    [115, 62],
    [121, 62],
    [137, 78],
    [143, 78],
    [159, 70],
    [165, 70],
    [178, 81],
    [184, 88]
] as const

function keySurfaceAt(u: number) {
    for (let index = 1; index < keyProfile.length; index += 1) {
        const [x1, y1] = keyProfile[index - 1] ?? keyProfile[0]
        const [x2, y2] = keyProfile[index] ?? keyProfile[0]
        if (u <= x2) return y1 + ((y2 - y1) * Math.max(0, u - x1)) / (x2 - x1)
    }
    return 88
}

function pinCutAt(index: number) {
    return pinCuts[index] ?? 88
}

function smooth(t: number) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function keyOffsetAt(t: number) {
    if (t < 0.08) return -112
    if (t < 0.48) return -112 + 112 * smooth((t - 0.08) / 0.4)
    if (t < 0.76) return 0
    if (t < 0.94) return -112 * smooth((t - 0.76) / 0.18)
    return -112
}

type PinProps = {
    x: number
    cut: number
}

function Pin({ x, cut }: PinProps) {
    const keyTop = 88 - (cut - 48)
    const driverTop = keyTop - 18
    const height = driverTop - 10
    const coils = Array.from(
        { length: 8 },
        (_, index) => `L${x + (index % 2 ? -4 : 4)} ${(10 + (height * (index + 1)) / 9).toFixed(2)}`
    ).join('')
    const spring = `M${x} 10${coils}L${x} ${driverTop}`

    return (
        <>
            <path
                data-a='spring'
                d={spring}
                strokeOpacity='0.38'
                strokeWidth='0.75'
                vectorEffect='non-scaling-stroke'
                style={{
                    transformBox: 'view-box',
                    transformOrigin: `${x}px 10px`,
                    transform: `scaleY(${((height + (cut - 88)) / height).toFixed(4)})`
                }}
            />
            <g data-a='stack' style={{ transform: `translateY(${cut - 88}px)` }}>
                <rect
                    className='fill-(color:--es-background)'
                    x={x - 5.5}
                    y={driverTop}
                    width='11'
                    height='17.5'
                    rx='1.5'
                    strokeOpacity='0.5'
                    strokeWidth='1'
                />
                <path
                    className='fill-(color:--esi-raised)'
                    d={`M${x - 5.5} ${keyTop + 0.5}h11V84L${x} 88L${x - 5.5} 84Z`}
                    strokeOpacity='0.75'
                    strokeWidth='1'
                />
            </g>
        </>
    )
}

function animateLock(node: HTMLElement) {
    const keyFrames: Keyframe[] = []
    const stackFrames: Keyframe[][] = pinColumns.map(() => [])
    const springFrames: Keyframe[][] = pinColumns.map(() => [])
    for (let step = 0; step <= keySamples; step += 1) {
        const dx = keyOffsetAt(step / keySamples)
        keyFrames.push({ transform: `translateX(${dx.toFixed(2)}px)` })
        pinColumns.forEach((x, index) => {
            const lift = keySurfaceAt(x - dx) - 88
            const springHeight = 70 - (pinCutAt(index) - 48) - 10
            stackFrames[index]?.push({ transform: `translateY(${lift.toFixed(2)}px)` })
            springFrames[index]?.push({
                transform: `scaleY(${((springHeight + lift) / springHeight).toFixed(4)})`
            })
        })
    }
    const options = { duration: 6200, easing: 'linear' }
    loop(one(node, 'key'), keyFrames, options)
    all(node, 'stack').forEach((stack, index) => loop(stack, stackFrames[index] ?? [], options))
    all(node, 'spring').forEach((spring, index) => loop(spring, springFrames[index] ?? [], options))
    loop(
        one(node, 'shear'),
        [
            { opacity: 0, transform: 'scaleX(0)', offset: 0 },
            { opacity: 0, transform: 'scaleX(0)', offset: 0.47 },
            { opacity: 0.9, transform: 'scaleX(1)', offset: 0.56 },
            { opacity: 0.9, transform: 'scaleX(1)', offset: 0.73 },
            { opacity: 0, transform: 'scaleX(1)', offset: 0.79 },
            { opacity: 0, transform: 'scaleX(0)', offset: 1 }
        ],
        options
    )
}

export function LockIllustration(props: IllustrationProps) {
    const id = useId()
    return (
        <MotionFrame
            {...props}
            motion={animateLock}
            size='h-28 w-55'
            viewBox='-4 0 220 106'
            stroke='currentColor'
        >
            <defs>
                <linearGradient id={`${id}-key`} x1='0' y1='0' x2='0' y2='1'>
                    <stop className='[stop-color:var(--esi-raised)]' offset='0' />
                    <stop className='[stop-color:var(--es-background)]' offset='1' />
                </linearGradient>
                <linearGradient
                    id={`${id}-fade`}
                    gradientUnits='userSpaceOnUse'
                    x1='-30'
                    y1='0'
                    x2='22'
                    y2='0'
                >
                    <stop offset='0' stopColor='#000' />
                    <stop offset='1' stopColor='#fff' />
                </linearGradient>
                <mask
                    id={`${id}-mask`}
                    maskUnits='userSpaceOnUse'
                    x='-30'
                    y='30'
                    width='250'
                    height='80'
                >
                    <rect
                        x='-30'
                        y='30'
                        width='250'
                        height='80'
                        fill={`url(#${id}-fade)`}
                        stroke='none'
                    />
                </mask>
            </defs>
            <path
                d='M64 48V12a5 5 0 0 1 5-5h104a5 5 0 0 1 5 5V48'
                strokeOpacity='0.45'
                strokeWidth='1'
                fill='currentColor'
                fillOpacity='0.02'
            />
            <path
                d='M178 12l6 4V48M69 7l6-4h104a5 5 0 0 1 5 5v8'
                strokeOpacity='0.18'
                strokeWidth='0.75'
            />
            <path
                d='M52 48H188a6 6 0 0 1 6 6V90a6 6 0 0 1-6 6H52'
                strokeOpacity='0.45'
                strokeWidth='1'
                fill='currentColor'
                fillOpacity='0.025'
            />
            <ellipse cx='52' cy='72' rx='6' ry='24' strokeOpacity='0.45' strokeWidth='1' />
            <path d='M54 56H188M54 89.5H188' strokeOpacity='0.18' strokeWidth='0.75' />
            {pinColumns.map((x) => (
                <path
                    key={x}
                    d={`M${x - 7} 9V56M${x + 7} 9V56`}
                    strokeOpacity='0.2'
                    strokeWidth='0.75'
                />
            ))}
            <g mask={`url(#${id}-mask)`}>
                <g data-a='key' strokeWidth='1'>
                    <path
                        d='M46 66H40L33 56H17L6 66V82L17 92H33L40 82H46Z'
                        strokeOpacity='0.75'
                        fill={`url(#${id}-key)`}
                    />
                    <circle
                        className='fill-(color:--es-background)'
                        cx='20'
                        cy='74'
                        r='6.5'
                        strokeOpacity='0.55'
                    />
                    <path
                        d='M46 54H52V60H66L71 66H77L93 74H99L115 62H121L137 78H143L159 70H165L178 81L170 89H52V94H46Z'
                        strokeOpacity='0.8'
                        fill={`url(#${id}-key)`}
                    />
                    <path d='M58 84H166' strokeOpacity='0.28' strokeWidth='0.75' />
                </g>
            </g>
            {pinColumns.map((x, index) => (
                <Pin key={x} x={x} cut={pinCutAt(index)} />
            ))}
            <path d='M44 48H202' strokeOpacity='0.3' strokeWidth='0.75' strokeDasharray='2 3' />
            <path
                className='stroke-(color:--esi-accent)'
                data-a='shear'
                d='M52 48H188'
                strokeWidth='1'
                opacity='0.85'
                style={{ transformBox: 'view-box', transformOrigin: '52px 48px' }}
            />
        </MotionFrame>
    )
}

const boardWords = ['AWAITING', 'GIT PUSH']
const boardGlyphs = 'ABCDEFGHKMNPRSTUVWXZ0123456789#/'

function flip(cell: SVGElement, char: string) {
    const text = cell.querySelector('text')
    if (text) text.textContent = char
    cell.querySelector('[data-a="leaf"]')?.animate(
        [
            { opacity: 0.9, transform: 'scaleY(1)' },
            { opacity: 0.2, transform: 'scaleY(0)' }
        ],
        { duration: 75, easing: 'ease-in-out' }
    )
}

function animateFlipBoard(node: HTMLElement) {
    const timers = new Set<number>()
    const cells = all(node, 'cell').map((cell) => {
        const col = Number(cell.dataset.col)
        const row = Number(cell.dataset.row)
        return { cell, col, row, char: boardWords[row]?.[col] ?? ' ' }
    })

    function after(delay: number, run: () => void) {
        const timer = window.setTimeout(() => {
            timers.delete(timer)
            run()
        }, delay)
        timers.add(timer)
    }

    function roll(cell: SVGElement, target: string, remaining: number) {
        if (remaining === 0) {
            flip(cell, target)
            return
        }
        flip(cell, boardGlyphs[Math.floor(Math.random() * boardGlyphs.length)] ?? '#')
        after(85, () => roll(cell, target, remaining - 1))
    }

    function turn(showWords: boolean) {
        for (const { cell, col, row, char } of cells) {
            const target = showWords || char === ' ' ? char : '-'
            after(col * 55 + row * 140, () => roll(cell, target, 3 + (col % 3)))
        }
        after(showWords ? 3600 : 1900, () => turn(!showWords))
    }

    loop(one(node, 'lamp'), [{ opacity: 0.2 }, { opacity: 0.9 }, { opacity: 0.2 }], {
        duration: 2200
    })
    loop(one(node, 'wait'), [{ transform: 'translateX(0)' }, { transform: 'translateX(27px)' }], {
        duration: 1600,
        direction: 'alternate'
    })
    after(900, () => turn(false))

    return () => {
        timers.forEach((timer) => clearTimeout(timer))
        for (const { cell, char } of cells) {
            const text = cell.querySelector('text')
            if (text) text.textContent = char
        }
    }
}

export function FlipBoardIllustration(props: IllustrationProps) {
    const id = useId()
    return (
        <MotionFrame
            {...props}
            motion={animateFlipBoard}
            size='h-28 w-55'
            viewBox='0 0 220 112'
            stroke='currentColor'
        >
            <defs>
                <linearGradient id={`${id}-cell`} x1='0' y1='0' x2='0' y2='1'>
                    <stop className='[stop-color:var(--esi-raised)]' offset='0' />
                    <stop className='[stop-color:var(--esi-raised)]' offset='0.5' />
                    <stop className='[stop-color:var(--es-background)]' offset='1' />
                </linearGradient>
                <linearGradient
                    id={`${id}-rope`}
                    gradientUnits='userSpaceOnUse'
                    x1='0'
                    y1='0'
                    x2='0'
                    y2='18'
                >
                    <stop offset='0' stopColor='currentColor' stopOpacity='0' />
                    <stop offset='1' stopColor='currentColor' stopOpacity='0.45' />
                </linearGradient>
            </defs>
            <path d='M56 0V18M164 0V18' stroke={`url(#${id}-rope)`} strokeWidth='1' />
            <path d='M28 106h172a5 5 0 0 0 5-5V26l-5-5' strokeOpacity='0.16' strokeWidth='0.75' />
            <rect
                x='22'
                y='18'
                width='176'
                height='84'
                rx='6'
                strokeOpacity='0.45'
                strokeWidth='1'
                fill='currentColor'
                fillOpacity='0.015'
            />
            <g fill='currentColor' stroke='none' fontSize='5.5' letterSpacing='1.2'>
                <text x='31' y='28' fillOpacity='0.45'>
                    DEPLOYMENTS
                </text>
                <text x='189' y='28' textAnchor='end' fillOpacity='0.45'>
                    PRODUCTION
                </text>
                <text x='39' y='94' fillOpacity='0.45'>
                    0 BUILDS
                </text>
            </g>
            <circle
                data-a='lamp'
                cx='33'
                cy='92'
                r='2'
                fill='currentColor'
                stroke='none'
                opacity='0.7'
            />
            <path d='M150 92h39' strokeOpacity='0.14' strokeWidth='2.5' />
            <path data-a='wait' d='M150 92h12' strokeOpacity='0.55' strokeWidth='2.5' />
            <circle
                className='fill-(color:--esi-raised)'
                cx='56'
                cy='18'
                r='1.75'
                strokeOpacity='0.6'
                strokeWidth='0.75'
            />
            <circle
                className='fill-(color:--esi-raised)'
                cx='164'
                cy='18'
                r='1.75'
                strokeOpacity='0.6'
                strokeWidth='0.75'
            />
            {boardWords.map((word, row) =>
                [...word].map((char, index) => {
                    const x = 31 + index * 20
                    const y = 33 + row * 27
                    return (
                        <g key={`${row}-${index}`} data-a='cell' data-row={row} data-col={index}>
                            <rect
                                x={x}
                                y={y}
                                width='18'
                                height='24'
                                rx='2.5'
                                fill={`url(#${id}-cell)`}
                                strokeOpacity='0.3'
                                strokeWidth='0.75'
                            />
                            <text
                                x={x + 9}
                                y={y + 16.5}
                                textAnchor='middle'
                                fill='currentColor'
                                fillOpacity={row === 0 ? 0.7 : 1}
                                stroke='none'
                                fontSize='12.5'
                                fontWeight='500'
                            >
                                {char}
                            </text>
                            <path
                                className='stroke-(color:--es-background)'
                                d={`M${x} ${y + 12}h18`}
                                strokeWidth='1.25'
                                strokeLinecap='butt'
                            />
                            <path
                                d={`M${x} ${y + 10}v4M${x + 18} ${y + 10}v4`}
                                strokeOpacity='0.55'
                                strokeWidth='1'
                            />
                            <rect
                                className='fill-(color:--es-border)'
                                data-a='leaf'
                                x={x + 0.5}
                                y={y + 0.5}
                                width='17'
                                height='11.5'
                                rx='2'
                                strokeOpacity='0.4'
                                strokeWidth='0.5'
                                opacity='0'
                                style={{ transformBox: 'fill-box', transformOrigin: 'bottom' }}
                            />
                        </g>
                    )
                })
            )}
        </MotionFrame>
    )
}
