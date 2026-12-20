import { face, footprint, line, project, rect, row, type Vec } from '../utils/iso'
import { Box, Floor, Ground, Shadow } from './solids'

import '../styles/spoar.css'

const LOOP = 8
const LEG = 2
const HEAD_START = 0.5
const CHASE = 5

const BOARD = { x: -66, y: -52, w: 132, d: 112 }
const PLATE = { w: 30, d: 22, h: 4 }
const COLUMN = { y: -44, size: 14, sunk: 20 }
const WALL = 56

const pages = [
    { path: '/', x: -45, y: 35, height: 22 },
    { path: '/blog', x: 15, y: 42, height: 32 },
    { path: '/work', x: 46, y: 5, height: 46 },
    { path: '/docs', x: -15, y: 2, height: 36 }
]

function after(leg: number, extra = 0) {
    return { animationDelay: `${(leg * LEG - HEAD_START + extra - LOOP).toFixed(2)}s` }
}

function landing(index: number): Vec {
    const { x, y } = pages[index % pages.length]
    return [x + 5, y - 4, PLATE.h]
}

const home = project(landing(0))

function ease(t: number) {
    return t * t * (3 - 2 * t)
}

function travel(name: string, height: number) {
    const stops = pages.flatMap((_, index) => {
        const from = landing(index)
        const to = landing(index + 1)
        return Array.from({ length: 13 }, (_, step) => {
            const t = step / 12
            const share = ease(t)
            const spot: Vec = [
                from[0] + (to[0] - from[0]) * share,
                from[1] + (to[1] - from[1]) * share,
                PLATE.h + 4 * height * t * (1 - t)
            ]
            const [x, y] = project(spot)
            const at = ((index * LEG + 1 + t) / LOOP) * 100
            return `${at.toFixed(2)}%{transform:translate(${(x - home[0]).toFixed(1)}px,${(y - home[1]).toFixed(1)}px)}`
        })
    })
    return `@keyframes ${name}{0%{transform:none}${stops.join('')}}`
}

const keyframes = travel('sp-hop', 34) + travel('sp-shade', 0)

const trail = pages.flatMap((_, leg) => {
    const from = landing(leg)
    const to = landing(leg + 1)
    const length = Math.hypot(to[0] - from[0], to[1] - from[1])
    const heading = Math.atan2(to[1] - from[1], to[0] - from[0])
    const count = length > 55 ? 4 : 3
    const edge = length > 55 ? 0.33 : 0.4
    return Array.from({ length: count }, (_, index) => {
        const share = edge + (1 - edge * 2) * (index / (count - 1))
        const side = index % 2 === 0 ? (1 as const) : (-1 as const)
        return {
            leg,
            share,
            d: footprint(
                from[0] + (to[0] - from[0]) * share,
                from[1] + (to[1] - from[1]) * share,
                heading,
                side,
                0.82
            )
        }
    })
})

function pit(x: number, y: number, w: number, d: number) {
    return face([
        [x, y + d, 0],
        [x + w, y + d, 0],
        [x + w, y, 0],
        [x + w, y, 160],
        [x, y + d, 160]
    ])
}

function Column({ leg }: { leg: number }) {
    const { x, height } = pages[leg]
    const { y, size, sunk } = COLUMN
    const left = x - size / 2
    const top = height + 0.2
    const rings = Array.from(
        { length: Math.floor((height + sunk - 2) / 7) },
        (_, index) => height - (index + 1) * 7
    )
    return (
        <g>
            <defs>
                <clipPath id={`sp-column-${leg}`}>
                    <path d={pit(left, y, size, size)} />
                </clipPath>
            </defs>
            <path className='ob-dark ob-edge' d={rect(left - 2, y - 2, size + 4, size + 4, 0)} />
            <g clipPath={`url(#sp-column-${leg})`}>
                <g className='sp-pump m-cream' style={after(leg, 0.3)}>
                    <Box at={[left, y, -sunk]} size={[size, size, height + sunk]} />
                    {rings.map((z) => (
                        <path
                            className='ob-hair'
                            d={line([
                                [left, y + size, z],
                                [left + size, y + size, z],
                                [left + size, y, z]
                            ])}
                            key={z}
                        />
                    ))}
                    <g className='sp-heat m-red' style={after(leg, 0.3)}>
                        <Box at={[left, y, top - 14]} size={[size, size, 14]} />
                    </g>
                </g>
            </g>
        </g>
    )
}

function Plate({ leg }: { leg: number }) {
    const { path, x, y } = pages[leg]
    const { w, d, h } = PLATE
    const left = x - w / 2
    const back = y - d / 2
    const [textX, textY] = project([left + 3.4, back + d - 3.6, h])
    return (
        <g>
            <defs>
                <clipPath id={`sp-plate-${leg}`}>
                    <path d={pit(left, back, w, d)} />
                </clipPath>
            </defs>
            <path className='ob-dark ob-edge' d={rect(left - 2, back - 2, w + 4, d + 4, 0)} />
            <g clipPath={`url(#sp-plate-${leg})`}>
                <g className='sp-press m-mint' style={after(leg)}>
                    <Box at={[left, back, -4]} size={[w, d, h + 4]} />
                    <path className='ob-fine' d={row(left + 3, left + 12, back + 4, h)} />
                    <g className='sp-lit m-red' style={after(leg)}>
                        <Box at={[left, back, -4]} size={[w, d, h + 4]} />
                    </g>
                    <text
                        className='sp-path'
                        transform={`matrix(.866 .5 -.866 .5 ${textX} ${textY})`}
                    >
                        {path}
                    </text>
                </g>
            </g>
        </g>
    )
}

function Track({ leg }: { leg: number }) {
    const { x, y } = pages[leg]
    const d = line([
        [x, y - PLATE.d / 2 - 2, 0],
        [x, COLUMN.y + COLUMN.size + 2, 0]
    ])
    return (
        <>
            <path className='sp-track' d={d} />
            <path className='sp-signal' d={d} pathLength='1' style={after(leg, 0.04)} />
        </>
    )
}

const SPEED = 20
const peaks = [34, 20, 44, 26, 38, 18, 46, 28]
const now = BOARD.w + (HEAD_START + 0.45) * SPEED

const traffic = Array.from({ length: 18 }, (_, index) => {
    const beat = index - 9
    const x = now + beat * SPEED
    const peak = peaks[(beat + 16) % peaks.length]
    return `${x - 9} ${-9 - (peak % 5)}L${x} ${-peak}`
})
const graph = `M${traffic.join('L')}`

function Wall() {
    const [x, y] = project([BOARD.x, BOARD.y, 0])
    return (
        <g transform={`matrix(.866 .5 0 1 ${x} ${y})`}>
            <defs>
                <clipPath id='sp-wall'>
                    <rect height={WALL} width={BOARD.w} x='0' y={-WALL} />
                </clipPath>
            </defs>
            <rect className='ob-wall' height={WALL} width={BOARD.w} x='0' y={-WALL} />
            <path className='ob-grid' d={`M0-14H${BOARD.w}M0-28H${BOARD.w}M0-42H${BOARD.w}`} />
            <g clipPath='url(#sp-wall)'>
                <g className='sp-scroll'>
                    <path className='sp-area' d={`${graph}V0H${now - 9 * SPEED - 9}Z`} />
                    <path className='sp-graph' d={graph} />
                </g>
            </g>
        </g>
    )
}

function Visitor({ late = false }: { late?: boolean }) {
    const [x, y] = home
    const start = late ? CHASE : 0
    return (
        <g className='sp-hop' style={after(0, start)}>
            <g transform={`translate(${x} ${y}) scale(${late ? 0.66 : 0.86})`}>
                <g
                    className={`sp-squash ${late ? 'm-steel' : 'm-red'}`}
                    style={after(0, late ? CHASE : 0)}
                >
                    <path
                        className='sp-pin'
                        d='M0 0c-3-12-14-16-14-29a14 14 0 0 1 28 0c0 13-11 17-14 29Z'
                    />
                    <circle className='ob-pin-eye' cy='-29' r='5.4' />
                </g>
            </g>
        </g>
    )
}

function Shade({ late = false }: { late?: boolean }) {
    return (
        <g className='sp-shade' style={after(0, late ? CHASE : 0)}>
            <ellipse className='sp-dot' cx={home[0]} cy={home[1]} rx='6' ry='3.4' />
        </g>
    )
}

const grid = [
    ...[-44, -22, 0, 22, 44].map((x) =>
        line([
            [x, BOARD.y, 0],
            [x, BOARD.y + BOARD.d, 0]
        ])
    ),
    ...[-30, -8, 14, 36].map((y) => row(BOARD.x, BOARD.x + BOARD.w, y, 0))
].join('')

export function SpoarScene() {
    const { x, y, w, d } = BOARD
    return (
        <g transform='translate(0 13)'>
            <style>{keyframes}</style>
            <Ground along='x' at={[-42, 80, -13]} kind='noun, Frisian' meaning='a trail' />
            <Box at={[x - 4, y - 4, -13]} className='m-ink' size={[w + 8, d + 8, 6]} />
            <Box at={[x, y, -7]} className='m-yellow' size={[w, d, 7]} />
            <Wall />
            <path className='ob-grid' d={grid} />
            {pages.map(({ path }, leg) => (
                <Track key={path} leg={leg} />
            ))}
            {[3, 0, 2, 1].map((leg) => (
                <Column key={leg} leg={leg} />
            ))}
            {trail.map(({ leg, share, d: print }) => (
                <path className='sp-print' d={print} key={print} style={after(leg, 1 + share)} />
            ))}
            {[3, 2, 0, 1].map((leg) => (
                <Plate key={leg} leg={leg} />
            ))}
            <Shade />
            <Shade late />
            <Visitor late />
            <Visitor />
        </g>
    )
}

export function SpoarBase() {
    return (
        <g transform='translate(0 13)'>
            <Floor center={[0, 13]} seed='spoar' />
            <Shadow cy={34} rx={104} />
        </g>
    )
}
