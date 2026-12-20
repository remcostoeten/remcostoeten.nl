import type { CSSProperties } from 'react'

export const GLASS = { w: 108, h: 62 }
export const PICTURE = { w: 50, h: 31 }

const SECONDS = 7
const ROUNDS = 3

export function turn(round: number): CSSProperties {
    const delay = `${(round === 0 ? 0 : round - ROUNDS) * SECONDS}s`
    return { animationDelay: delay, '--ob-kiekje-delay': delay } as CSSProperties
}

type ShotProps = {
    live?: boolean
}

const log = [
    '200 /',
    '200 /blog',
    '200 /icons',
    '201 /login',
    '200 /fonts',
    '200 /about',
    '500 /orders',
    '200 /work',
    '200 /feed',
    '200 /team'
]

function Terminal({ live = false }: ShotProps) {
    return (
        <g>
            <path className='ob-kiekje-pane' d='M6 9H102V66H6Z' />
            <g clipPath={live ? 'url(#ob-kiekje-pane)' : undefined}>
                <g className={live ? 'ob-kiekje-log' : undefined}>
                    {log.map((text, index) => {
                        const hot = index === 6
                        return (
                            <g key={text} transform={`translate(12 ${-22 + index * 9})`}>
                                {hot ? (
                                    <path className='ob-accent-soft' d='M-3-5.8H87V2.4H-3Z' />
                                ) : null}
                                <text
                                    className={`ob-label ob-kiekje-code ${hot ? 'ob-label-hot' : ''}`}
                                    xmlSpace='preserve'
                                >
                                    {text}
                                </text>
                            </g>
                        )
                    })}
                </g>
            </g>
        </g>
    )
}

const bars = [12, 18, 14, 22, 17, 26, 21, 38, 29, 19]

function Chart({ live = false }: ShotProps) {
    return (
        <g>
            <path className='ob-kiekje-pane' d='M6 9H102V66H6Z' />
            <path className='ob-kiekje-rule' d='M12 22H96M12 32H96M12 42H96' />
            <path className='ob-kiekje-ink' d='M12 15H30' />
            {bars.map((height, index) => (
                <path
                    className={`ob-kiekje-bar ${index === 7 ? 'ob-kiekje-bar-hot' : ''} ${live ? `ob-kiekje-dance ob-kiekje-dance-${index % 3}` : ''}`}
                    d={`M${13 + index * 8.4} 54V${54 - height}h5.4V54Z`}
                    key={index}
                />
            ))}
            <path className='ob-kiekje-ink' d='M11 54H97' />
        </g>
    )
}

const secret = 'sk-9f3kx27dq'

function Form({ live = false }: ShotProps) {
    return (
        <g>
            <path className='ob-kiekje-pane' d='M6 9H102V66H6Z' />
            <path className='ob-kiekje-pane' d='M6 9H30V66H6Z' />
            <path className='ob-kiekje-ink' d='M11 17H24M11 24H20M11 31H23M11 38H18' />
            <text className='ob-label ob-kiekje-code' x='38' y='23'>
                API key
            </text>
            <path className='ob-kiekje-field' d='M38 27H80V37H38Z' />
            <text
                className={`ob-label ob-kiekje-code ob-label-hot ${live ? 'ob-kiekje-typed' : ''}`}
                x='41.4'
                y='33.8'
            >
                {secret}
            </text>
            {live ? <path className='ob-caret ob-kiekje-type-caret' d='M76.8 29.4V34.6' /> : null}
            <path className='ob-kiekje-field' d='M38 47H58V54H38Z' />
            <path className='ob-kiekje-ink' d='M43 50.5H53' />
        </g>
    )
}

function Arrow() {
    return (
        <g className='ob-kiekje-mark'>
            <path className='ob-kiekje-draw' d='M45 27L38.6 14.4' pathLength='1' />
            <path
                className='ob-kiekje-draw ob-kiekje-draw-late'
                d='M44 16.6L38.4 14L37 20'
                pathLength='1'
            />
        </g>
    )
}

const steps = [
    { x: 11.4, y: 9 },
    { x: 37.6, y: 10 }
]

function Steps() {
    return steps.map(({ x, y }, index) => (
        <g
            className={`ob-kiekje-step ob-kiekje-step-${index}`}
            key={x}
            style={{ transformOrigin: `${x}px ${y}px` }}
        >
            <circle className='ob-accent-fill' cx={x} cy={y} r='4.6' />
            <text className='ob-kiekje-number' textAnchor='middle' x={x} y={y + 2.2}>
                {index + 1}
            </text>
        </g>
    ))
}

const blocks = Array.from({ length: 24 }, (_, index) => ({
    x: 7 + (index % 12) * 3,
    y: 15.4 + Math.floor(index / 12) * 3.6,
    tone: (index * 7 + (index % 5) * 3) % 4
}))

function Pixels() {
    return (
        <g className='ob-kiekje-pixels'>
            {blocks.map(({ x, y, tone }) => (
                <path
                    className={`ob-kiekje-block ob-kiekje-block-${tone}`}
                    d={`M${x} ${y}h3v3.6h-3Z`}
                    key={`${x}-${y}`}
                />
            ))}
        </g>
    )
}

export const shots = [
    { name: 'error.png', tool: 0, x: 7, y: 16, Window: Terminal, Mark: Arrow },
    { name: 'visits.png', tool: 1, x: 50, y: 12, Window: Chart, Mark: Steps },
    { name: 'key.png', tool: 2, x: 34, y: 13, Window: Form, Mark: Pixels }
]
