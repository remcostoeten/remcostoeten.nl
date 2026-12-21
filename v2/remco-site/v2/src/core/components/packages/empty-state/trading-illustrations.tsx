import type { ReactNode } from 'react'

import type { IllustrationProps } from './illustrations'

const frame = 'h-30 w-50 text-current [&>svg]:size-full [&>svg]:overflow-visible'
const lift = 'motion-safe:in-data-loop:animate-[esi-lift_3s_cubic-bezier(0.77,0,0.175,1)_infinite]'
const march = 'motion-safe:in-data-loop:animate-[esi-march_1.6s_linear_infinite]'
const keyframes =
    '@keyframes esi-march{to{stroke-dashoffset:-8}}@keyframes esi-lift{50%{translate:0 -3px}}@keyframes esi-dot{50%{opacity:0.32}}@keyframes esi-fade{50%{opacity:0.3}}'

function Keyframes() {
    return (
        <style href='esi-trading-keyframes' precedence='default'>
            {keyframes}
        </style>
    )
}

const shadeTop = 'fill-[color-mix(in_srgb,currentColor_9%,var(--es-surface,transparent))]'
const shadeLeft = 'fill-[color-mix(in_srgb,currentColor_5%,var(--es-surface,transparent))]'
const shadeRight = 'fill-[color-mix(in_srgb,currentColor_2%,var(--es-surface,transparent))]'

function iso(x: number, y: number, z: number) {
    return `${80 + x - y},${48 + (x + y) / 2 - z}`
}

function isoRect(x: number, y: number, z: number, w: number, d: number) {
    return `${iso(x, y, z)} ${iso(x + w, y, z)} ${iso(x + w, y + d, z)} ${iso(x, y + d, z)}`
}

function isoLine(x1: number, y1: number, x2: number, y2: number, z: number) {
    return `M${iso(x1, y1, z)}L${iso(x2, y2, z)}`
}

type IsoBoxProps = {
    x: number
    y: number
    z?: number
    w: number
    d: number
    h: number
}

function IsoBox({ x, y, z = 0, w, d, h }: IsoBoxProps) {
    const top = isoRect(x, y, z + h, w, d)

    return (
        <g strokeOpacity='0.5' strokeWidth='0.75'>
            <polygon
                className={shadeLeft}
                points={`${iso(x, y + d, z + h)} ${iso(x + w, y + d, z + h)} ${iso(x + w, y + d, z)} ${iso(x, y + d, z)}`}
            />
            <polygon
                className={shadeRight}
                points={`${iso(x + w, y, z + h)} ${iso(x + w, y + d, z + h)} ${iso(x + w, y + d, z)} ${iso(x + w, y, z)}`}
            />
            <polygon className={shadeTop} points={top} />
        </g>
    )
}

const candles = [
    { x: 8, low: 16, high: 31, top: 20, bottom: 27, filled: false },
    { x: 17.5, low: 13, high: 28, top: 17, bottom: 24, filled: true },
    { x: 27, low: 16, high: 27, top: 19, bottom: 23, filled: false },
    { x: 36.5, low: 10, high: 26, top: 14, bottom: 22, filled: true },
    { x: 46, low: 9, high: 22, top: 12, bottom: 18, filled: true }
]

export function CandlesIllustration({ loop = false, className = '', ...props }: IllustrationProps) {
    return (
        <div
            {...props}
            className={`${frame} ${className}`}
            data-loop={loop === true ? 'float' : loop || undefined}
            aria-hidden='true'
        >
            <Keyframes />
            <svg viewBox='0 0 160 96' fill='none' stroke='currentColor' strokeLinejoin='round'>
                <IsoBox x={-2} y={-32} z={-20} w={3} d={64} h={40} />
                <g transform='matrix(1 -.5 0 1 49 44.5)'>
                    <path
                        d='M5 10H59M5 20H59M5 30H59'
                        strokeOpacity='0.12'
                        strokeWidth='0.5'
                        strokeDasharray='2 2'
                    />
                    {candles.map((candle, index) => (
                        <g
                            key={candle.x}
                            className={lift}
                            style={{ animationDelay: `${index * 120}ms` }}
                            strokeOpacity='0.65'
                            strokeWidth='0.75'
                        >
                            <path
                                d={`M${candle.x} ${candle.low}V${candle.top}M${candle.x} ${candle.bottom}V${candle.high}`}
                            />
                            <rect
                                x={candle.x - 2.75}
                                y={candle.top}
                                width='5.5'
                                height={candle.bottom - candle.top}
                                fill='currentColor'
                                fillOpacity={candle.filled ? 0.5 : 0}
                            />
                        </g>
                    ))}
                    <g
                        className='motion-safe:in-data-loop:animate-[esi-fade_2.4s_cubic-bezier(0.77,0,0.175,1)_infinite,esi-march_1.6s_linear_infinite]'
                        strokeOpacity='0.45'
                        strokeWidth='0.7'
                        strokeDasharray='2 2'
                    >
                        <path d='M55.5 7V10M55.5 16V20' />
                        <rect x='52.75' y='10' width='5.5' height='6' />
                    </g>
                </g>
            </svg>
        </div>
    )
}

const coinRadiusX = 17
const coinRadiusY = 8.5
const coinHeight = 4

type CoinStackProps = {
    y: number
    count: number
    ghost?: boolean
    children?: ReactNode
}

function coinSide(centerX: number, from: number, to: number) {
    const left = centerX - coinRadiusX
    const right = centerX + coinRadiusX
    return `M${left},${to}L${left},${from}A${coinRadiusX} ${coinRadiusY} 0 0 0 ${right},${from}L${right},${to}`
}

function CoinStack({ y, count, ghost = false, children }: CoinStackProps) {
    const centerX = 80 - y
    const floor = 48 + y / 2 + 16
    const top = floor - count * coinHeight

    if (ghost) {
        return (
            <g className={march} strokeOpacity='0.4' strokeWidth='0.6' strokeDasharray='2 2'>
                <path d={coinSide(centerX, floor, top)} />
                <ellipse cx={centerX} cy={top} rx={coinRadiusX} ry={coinRadiusY} />
            </g>
        )
    }

    return (
        <g strokeOpacity='0.5' strokeWidth='0.75'>
            {Array.from({ length: count }, (_, index) => {
                const bottom = floor - index * coinHeight
                return (
                    <path
                        key={index}
                        className={shadeLeft}
                        d={`${coinSide(centerX, bottom, bottom - coinHeight)}Z`}
                    />
                )
            })}
            <ellipse className={shadeTop} cx={centerX} cy={top} rx={coinRadiusX} ry={coinRadiusY} />
            <ellipse
                cx={centerX}
                cy={top}
                rx={coinRadiusX * 0.72}
                ry={coinRadiusY * 0.72}
                strokeOpacity='0.3'
                strokeWidth='0.6'
            />
            {children && (
                <g transform={`translate(${centerX} ${top}) scale(1.414 0.707)`}>{children}</g>
            )}
        </g>
    )
}

export function CoinsIllustration({ loop = false, className = '', ...props }: IllustrationProps) {
    return (
        <div
            {...props}
            className={`${frame} ${className}`}
            data-loop={loop === true ? 'float' : loop || undefined}
            aria-hidden='true'
        >
            <Keyframes />
            <svg
                viewBox='0 0 160 96'
                fill='none'
                stroke='currentColor'
                strokeLinecap='round'
                strokeLinejoin='round'
            >
                <CoinStack y={-28} count={6} ghost />
                <g className={lift} style={{ animationDelay: '200ms' }}>
                    <CoinStack y={0} count={4}>
                        <path
                            d='M-3.5 -6H1A3 3 0 0 1 1 0H-3.5ZM-3.5 0H1.75A3 3 0 0 1 1.75 6H-3.5ZM-1.75 -8V-6M0.75 -8V-6M-1.75 6V8M0.75 6V8'
                            strokeOpacity='0.85'
                            strokeWidth='1'
                            vectorEffect='non-scaling-stroke'
                        />
                    </CoinStack>
                </g>
                <g className={lift}>
                    <CoinStack y={28} count={2} />
                </g>
            </svg>
        </div>
    )
}

const depthRows = [
    { y: -26, width: 26, side: 'ask' },
    { y: -18, width: 38, side: 'ask' },
    { y: -10, width: 18, side: 'ask' },
    { y: 6, width: 30, side: 'bid' },
    { y: 14, width: 22, side: 'bid' },
    { y: 22, width: 44, side: 'bid' }
]

export function OrderBookIllustration({
    loop = false,
    className = '',
    ...props
}: IllustrationProps) {
    return (
        <div
            {...props}
            className={`${frame} ${className}`}
            data-loop={loop === true ? 'float' : loop || undefined}
            aria-hidden='true'
        >
            <Keyframes />
            <svg
                viewBox='0 0 160 96'
                fill='none'
                stroke='currentColor'
                strokeLinecap='round'
                strokeLinejoin='round'
            >
                {depthRows
                    .filter((row) => row.side === 'ask')
                    .map((row, index) => (
                        <g
                            key={row.y}
                            className={`${lift} opacity-55`}
                            style={{ animationDelay: `${index * 150}ms` }}
                        >
                            <IsoBox x={-30} y={row.y} z={-2} w={row.width} d={6} h={3} />
                        </g>
                    ))}
                <path
                    className={march}
                    d={isoLine(-34, -1, 34, -1, 1)}
                    strokeOpacity='0.5'
                    strokeWidth='0.7'
                    strokeDasharray='2 2'
                />
                <circle
                    className='motion-safe:in-data-loop:animate-[esi-dot_2.4s_cubic-bezier(0.77,0,0.175,1)_infinite]'
                    cx={80 + 34 + 1}
                    cy={48 + (34 - 1) / 2 - 1}
                    r='1.6'
                    fill='currentColor'
                    fillOpacity='0.8'
                    stroke='none'
                />
                {depthRows
                    .filter((row) => row.side === 'bid')
                    .map((row, index) => (
                        <g
                            key={row.y}
                            className={lift}
                            style={{ animationDelay: `${(index + 3) * 150}ms` }}
                        >
                            <IsoBox x={-30} y={row.y} z={-2} w={row.width} d={6} h={3} />
                        </g>
                    ))}
            </svg>
        </div>
    )
}
