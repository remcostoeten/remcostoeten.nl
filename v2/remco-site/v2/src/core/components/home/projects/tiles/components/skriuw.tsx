import { penKeyframes, writingEnd, writingPath } from '../utils/handwriting'
import { face, line, project, rect, row, type Vec } from '../utils/iso'
import { Box, Floor, Ground, Shadow } from './solids'

const PAGE = 14
const PENCIL_LEAN = -32
const PENCIL_MIDDLE = 55.4

function Pencil() {
    const lean = (PENCIL_LEAN * Math.PI) / 180
    const middle = [
        writingEnd[0] + Math.sin(lean) * PENCIL_MIDDLE,
        writingEnd[1] - Math.cos(lean) * PENCIL_MIDDLE
    ].map((value) => `${value.toFixed(2)}px`)
    return (
        <g className='ob-pen'>
            <g className='ob-turn' style={{ transformOrigin: middle.join(' ') }}>
                <g
                    className='m-yellow'
                    transform={`translate(${writingEnd[0]} ${writingEnd[1]}) rotate(${PENCIL_LEAN}) scale(1.12)`}
                >
                    <path className='m-cream ob-left' d='M-5-17L0 0L5-17Z' />
                    <path className='ob-right' d='M0-14Q2.5-19 5-15V-80H0Z' />
                    <path className='ob-top' d='M-5-15Q-2.5-19 0-14V-80H-5Z' />
                    <path className='ob-fine' d='M-2.6-20V-78M2.6-20V-78' />
                    <path className='ob-bold ob-thin' d='M-2.6-62V-72' />
                    <path className='m-steel ob-top' d='M-5.4-80h10.8v-9h-10.8Z' />
                    <path className='ob-line' d='M-5.4-82.6h10.8M-5.4-85h10.8M-5.4-87.2h10.8' />
                    <path className='m-red ob-left' d='M-5-89h10v-6a5 4 0 0 0-10 0Z' />
                    <path className='ob-accent-fill' d='M-1.8-6L0 0L1.8-6Z' />
                </g>
            </g>
        </g>
    )
}

const tasks = [
    { y: -14, to: 30, state: '' },
    { y: -5, to: 14, state: '' },
    { y: 4, to: 36, state: 'ob-tick' }
]

function Sheet() {
    return (
        <g className='m-cream'>
            <path className='ob-top' d={rect(-58, -42, 116, 84, PAGE)} />
            <path className='ob-hair' d={rect(-46, -38, 100, 76, PAGE)} />
            <path className='ob-bold' d={row(-40, 8, -31, PAGE)} />
            <path className='ob-text ob-thin' d={row(-40, -16, -23, PAGE)} />
            <path className='ob-accent ob-thin' d={row(-12, 8, -23, PAGE)} />
            {tasks.map(({ y, to, state }) => (
                <g key={y}>
                    <path className='ob-line' d={rect(-42, y - 3.6, 7.2, 7.2, PAGE)} />
                    <path
                        className={`ob-accent ob-thin ${state}`}
                        d={line([
                            [-40.6, y, PAGE],
                            [-38.6, y + 2, PAGE],
                            [-33, y - 5, PAGE]
                        ])}
                        pathLength='1'
                    />
                    <path className='ob-text' d={row(-29, to, y, PAGE)} />
                </g>
            ))}
        </g>
    )
}

const signs = [
    { y: -34, sign: '#', tone: 'm-steel' },
    { y: -12, sign: '@', tone: 'm-red' },
    { y: 10, sign: '$', tone: 'm-mint' }
]

function Signs() {
    return signs.map(({ y, sign, tone }, index) => {
        const z = 10 - index * 2
        const [x, top] = project([66.5, y + 9, z + 1.4])
        return (
            <g key={sign}>
                <Box at={[58, y, z]} className={tone} size={[16, 18, 1.4]} />
                <text
                    className='ob-sign'
                    textAnchor='middle'
                    transform={`matrix(.866 .5 -.866 .5 ${x} ${top})`}
                    y='2.8'
                >
                    {sign}
                </text>
            </g>
        )
    })
}

function Notebook() {
    return (
        <g>
            <Box at={[-63, -47, 0]} className='m-blue' size={[126, 94, 4]} />
            <Box at={[-58, -42, 4]} className='m-cream' size={[116, 84, PAGE - 4]} />
            <g className='m-cream'>
                {[5.8, 7.6, 9.4, 11.2, 12.8].map((z) => (
                    <path
                        className='ob-hair'
                        d={line([
                            [-58, 42, z],
                            [58, 42, z],
                            [58, -42, z]
                        ])}
                        key={z}
                    />
                ))}
            </g>
            <Signs />
            <Sheet />
            <path className='ob-word ob-write' d={writingPath} pathLength='1' />
            {Array.from({ length: 11 }, (_, index) => {
                const [x, y] = project([-58, -38 + index * 7.4, PAGE])
                return (
                    <g key={index}>
                        <ellipse
                            className='ob-hole-dark'
                            cx={x + 6.4}
                            cy={y + 2.6}
                            rx='1.7'
                            ry='1.1'
                        />
                        <path
                            className='ob-ring'
                            d={`M${x + 6} ${y + 2.4}c-.6-9.4-11.6-10.6-11.6-1.4c0 4 1.8 6.4 4.2 7.6`}
                        />
                        <path
                            className='ob-ring-dark'
                            d={`M${x + 4.4} ${y + 1.8}c-1-7-8.8-7.6-8.8-.6`}
                        />
                    </g>
                )
            })}
            <Pencil />
        </g>
    )
}

const WALL = -53
const LANE = 42
const LANES = -62

function upright(x: number, z: number, w: number, h: number, y = WALL) {
    return face([
        [x, y, z],
        [x + w, y, z],
        [x + w, y, z + h],
        [x, y, z + h]
    ])
}

function across(x: number, to: number, z: number, y = WALL) {
    return line([
        [x, y, z],
        [to, y, z]
    ])
}

type CardProps = {
    lane: number
    z: number
    tone?: string
    to?: number
}

function Card({ lane, z, tone = 'm-mint', to = 22 }: CardProps) {
    const x = LANES + lane * LANE + 4
    const front = WALL + 2
    return (
        <g className={tone}>
            <Box at={[x, WALL, z]} size={[34, 2, 13]} />
            <path className='ob-line ob-thin' d={across(x + 4, x + to, z + 9, front)} />
            <path className='ob-fine ob-thin' d={across(x + 4, x + to - 7, z + 4.4, front)} />
        </g>
    )
}

const lanes = ['To do', 'Doing', 'Done']

function Board() {
    const done = LANES + 2 * LANE + 4
    return (
        <g>
            <Box at={[LANES - 3, WALL - 4, 0]} className='m-ink' size={[LANE * 3 + 6, 4, 67]} />
            {lanes.map((name, index) => {
                const x = LANES + index * LANE
                const [labelX, labelY] = project([x + 5, WALL, 57])
                return (
                    <g key={name}>
                        <path className='ob-wall' d={upright(x + 1.5, 4, LANE - 3, 50)} />
                        <text
                            className='ob-head'
                            transform={`matrix(.866 .5 0 1 ${labelX} ${labelY})`}
                        >
                            {name}
                        </text>
                    </g>
                )
            })}
            <Card lane={0} to={28} z={38} />
            <Card lane={1} to={18} z={38} />
            <Card lane={2} to={25} z={38} />
            <Card lane={0} to={20} z={8} />
            <g className='ob-task'>
                <Card lane={2} to={20} tone='m-red' z={23} />
                <path
                    className='ob-bold ob-thin ob-done'
                    d={line([
                        [done + 24, WALL + 2, 29],
                        [done + 26.5, WALL + 2, 26],
                        [done + 31, WALL + 2, 33]
                    ])}
                    pathLength='1'
                />
            </g>
        </g>
    )
}

const DAY = { x: 90, y: 12 }
const today = project([DAY.x + 26.5, DAY.y, 9.5])

function Calendar() {
    const { x, y } = DAY
    return (
        <g className='m-cream'>
            <path
                className='ob-right'
                d={face([
                    [x + 36, y, 0],
                    [x + 36, y - 20, 0],
                    [x + 36, y, 40]
                ])}
            />
            <path className='ob-left' d={upright(x, 0, 36, 40, y)} />
            <path className='m-red ob-left' d={upright(x, 31, 36, 9, y)} />
            <path className='ob-line ob-thin' d={across(x + 4, x + 18, 35.4, y)} />
            {[25.5, 17.5, 9.5].map((z, week) =>
                [4.5, 10, 15.5, 21, 26.5, 32].map((day, index) => {
                    const [cx, cy] = project([x + day, y, z])
                    const past = week * 6 + index < 16
                    return (
                        <circle
                            className={past ? 'ob-handle' : 'ob-hole'}
                            cx={cx}
                            cy={cy}
                            key={`${z}-${day}`}
                            r='1.3'
                        />
                    )
                })
            )}
            <circle
                className='ob-accent ob-thin ob-today'
                cx={today[0]}
                cy={today[1]}
                pathLength='1'
                r='4'
            />
            {[6, 14, 22, 30].map((at) => {
                const [cx, cy] = project([x + at, y, 40])
                return <path className='ob-ring' d={`M${cx} ${cy + 2}c-1-6 4-7 4-2`} key={at} />
            })}
        </g>
    )
}

const link: readonly Vec[] = [
    [64, -2, 0],
    [80, -2, 0],
    [80, 4, 0],
    [100, 4, 0]
]

export function SkriuwScene() {
    return (
        <g transform='translate(-10 26)'>
            <style>{penKeyframes}</style>
            <Board />
            <path className='ob-route' d={line(link)} />
            <g transform='translate(-8 6) scale(.86)'>
                <Notebook />
            </g>
            <Calendar />
            <Ground along='x' at={[-58, 66, 0]} kind='verb, Frisian' meaning='to write' />
        </g>
    )
}

export function SkriuwBase() {
    return (
        <g transform='translate(-10 26)'>
            <Floor center={[-10, 26]} seed='skriuw' />
            <Shadow cy={22} rx={98} />
        </g>
    )
}
