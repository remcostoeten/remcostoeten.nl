import type { CSSProperties } from 'react'

const CENTER = { x: 340, y: -40 }
const FIRST = 150
const ROWS = 9
const ROW_GAP = 30
const SEAT_GAP = 19
const SPREAD = 1.25
const MINE = { row: 3, seat: 11 }

type Seat = {
    row: number
    seat: number
    x: number
    y: number
    angle: number
}

function seats() {
    const all: Seat[] = []
    for (let row = 0; row < ROWS; row += 1) {
        const radius = FIRST + row * ROW_GAP
        const count = Math.floor((radius * SPREAD) / SEAT_GAP)
        for (let seat = 0; seat < count; seat += 1) {
            const angle = Math.PI / 2 + (seat / (count - 1) - 0.5) * SPREAD
            all.push({
                row,
                seat: seat + 1,
                x: Math.round((CENTER.x + Math.cos(angle) * radius) * 10) / 10,
                y: Math.round((CENTER.y + Math.sin(angle) * radius) * 10) / 10,
                angle: Math.round(((angle * 180) / Math.PI - 90) * 10) / 10
            })
        }
    }
    return all
}

const layout = seats()
const mine = layout.find((seat) => seat.row === MINE.row && seat.seat === MINE.seat)!

/**
 * @name Audience
 * @description Hero variant: a seating plan for the tools on stage where one seat out of hundreds is taken.
 * @example <Audience />
 */
export function Audience() {
    return (
        <svg
            aria-hidden='true'
            className='psx absolute inset-0 size-full text-foreground'
            fill='none'
            preserveAspectRatio='xMidYMin meet'
            stroke='currentColor'
            strokeWidth={1}
            viewBox='0 0 680 520'
        >
            <g className='psx-fade' style={{ '--d': '0ms' } as CSSProperties}>
                <path d='M190 76 Q340 106 490 76' opacity={0.5} strokeDasharray='2 4' />
                <text
                    className='font-mono'
                    fill='currentColor'
                    fontSize={10}
                    letterSpacing={2}
                    opacity={0.6}
                    stroke='none'
                    textAnchor='middle'
                    x={340}
                    y={66}
                >
                    WAAIER · KIEKJE · PHONEDROP · KEARN · EPICCTL
                </text>
            </g>
            {Array.from({ length: ROWS }, (_, row) => (
                <g
                    className='au-row'
                    key={row}
                    style={{ '--d': `${120 + row * 45}ms` } as CSSProperties}
                >
                    {layout
                        .filter((seat) => seat.row === row && seat !== mine)
                        .map((seat) => (
                            <rect
                                className='au-seat'
                                fill='transparent'
                                height={8}
                                key={seat.seat}
                                opacity={0.22 + (1 - row / ROWS) * 0.18}
                                rx={2}
                                transform={`translate(${seat.x} ${seat.y}) rotate(${seat.angle})`}
                                width={11}
                                x={-5.5}
                                y={-4}
                            />
                        ))}
                </g>
            ))}
            <g
                className='psx-fade'
                style={{ '--d': '700ms', color: 'var(--hot)' } as CSSProperties}
                transform={`translate(${mine.x} ${mine.y})`}
            >
                <circle className='au-ring' r={6} style={{ '--d': '900ms' } as CSSProperties} />
                <rect
                    fill='currentColor'
                    height={8}
                    rx={2}
                    stroke='none'
                    transform={`rotate(${mine.angle})`}
                    width={11}
                    x={-5.5}
                    y={-4}
                />
                <path d='M8 -6 L44 -38 H70' opacity={0.7} />
                <text
                    className='font-mono'
                    fill='currentColor'
                    fontSize={10}
                    stroke='none'
                    x={74}
                    y={-35}
                >
                    row {MINE.row + 1}, seat {MINE.seat}: me
                </text>
            </g>
            <text
                className='psx-fade font-mono'
                fill='currentColor'
                fontSize={10}
                opacity={0.55}
                stroke='none'
                style={{ '--d': '800ms' } as CSSProperties}
                textAnchor='end'
                x={664}
                y={20}
            >
                1 of {layout.length} seats taken
            </text>
        </svg>
    )
}
