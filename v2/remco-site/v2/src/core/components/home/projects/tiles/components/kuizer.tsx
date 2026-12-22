import { line, project, rect, row, type Vec } from '../utils/iso'
import { Box, Disc, Floor, Ground, Shadow } from './solids'

import '../styles/kuizer.css'

const LOOP = 12
const RESET = 10.4
const BOARD = { x: -64, y: -52, w: 128, d: 104 }
const GAUGE = { x: -60, y: 26, size: 12, height: 50 }
const BOT = { radius: 12, height: 5 }

type Crate = { inset: number; height: number; tone: string }

type Pile = {
    name: string
    size: string
    x: number
    y: number
    base: number
    crates: readonly Crate[]
    arrive: number
    level: number
}

const piles: readonly Pile[] = [
    {
        name: 'node_modules',
        size: '620 MB',
        x: 10,
        y: 28,
        base: 24,
        crates: [
            { inset: 0, height: 10, tone: 'm-cream' },
            { inset: 1.5, height: 9, tone: 'm-steel' },
            { inset: 4, height: 8, tone: 'm-mint' },
            { inset: 7, height: 6, tone: 'm-cream' }
        ],
        arrive: 1.6,
        level: 18
    },
    {
        name: 'target',
        size: '900 MB',
        x: -40,
        y: -10,
        base: 22,
        crates: [
            { inset: 0, height: 12, tone: 'm-steel' },
            { inset: 2.5, height: 10, tone: 'm-cream' },
            { inset: 6, height: 8, tone: 'm-steel' }
        ],
        arrive: 4.2,
        level: 40
    },
    {
        name: '.cache',
        size: '310 MB',
        x: 30,
        y: -36,
        base: 18,
        crates: [
            { inset: 0, height: 9, tone: 'm-mint' },
            { inset: 3, height: 8, tone: 'm-cream' }
        ],
        arrive: 6.6,
        level: 48
    }
]

const painted = piles
    .map((pile, index) => ({ pile, index }))
    .toSorted((a, b) => a.pile.x + a.pile.y - (b.pile.x + b.pile.y))

const HOME = { x: 40, y: 34 }
const route = [HOME, ...piles.map(({ x, y }) => ({ x, y })), HOME]
const legs = [
    [0.3, 1.8],
    [2.8, 4.2],
    [5.2, 6.6],
    [7.6, 9.2]
] as const

const home = project([HOME.x, HOME.y, 0])

function percent(seconds: number) {
    return `${((seconds / LOOP) * 100).toFixed(2)}%`
}

function ease(t: number) {
    return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
}

function travel() {
    const stops = legs.flatMap(([start, end], leg) => {
        const from = route[leg]
        const to = route[leg + 1]
        return Array.from({ length: 13 }, (_, step) => {
            const share = ease(step / 12)
            const [x, y] = project([
                from.x + (to.x - from.x) * share,
                from.y + (to.y - from.y) * share,
                0
            ])
            const at = percent(start + ((end - start) * step) / 12)
            return `${at}{transform:translate(${(x - home[0]).toFixed(1)}px,${(y - home[1]).toFixed(1)}px)}`
        })
    })
    return `@keyframes kz-bot{0%{transform:none}${stops.join('')}100%{transform:none}}`
}

const lengths = legs.map((_, leg) =>
    Math.hypot(route[leg + 1].x - route[leg].x, route[leg + 1].y - route[leg].y)
)
const total = lengths.reduce((sum, length) => sum + length, 0)

function sweep() {
    let done = 0
    const stops = legs.flatMap(([start, end], leg) => {
        const from = 1 - done / total
        done += lengths[leg]
        return [
            `${percent(start)}{stroke-dashoffset:${from.toFixed(3)}}`,
            `${percent(end)}{stroke-dashoffset:${(1 - done / total).toFixed(3)}}`
        ]
    })
    return `@keyframes kz-sweep{0%{stroke-dashoffset:1;opacity:1}${stops.join('')}${percent(RESET)}{stroke-dashoffset:0;opacity:1}${percent(RESET + 0.8)}{stroke-dashoffset:0;opacity:0}${percent(RESET + 0.81)},100%{stroke-dashoffset:1;opacity:0}}`
}

function loop(name: string) {
    return {
        animationName: name,
        animationDuration: `${LOOP}s`,
        animationIterationCount: 'infinite'
    }
}

function suck({ arrive }: Pile, index: number) {
    const regrow = RESET + 0.4 + index * 0.25
    return `@keyframes kz-pile-${index}{0%,${percent(arrive - 0.1)}{transform:none;opacity:1;animation-timing-function:cubic-bezier(0.5,0,0.75,0)}${percent(arrive + 0.7)},${percent(regrow)}{transform:scale(0.35);opacity:0;animation-timing-function:cubic-bezier(0.23,1,0.32,1)}${percent(regrow + 0.7)},100%{transform:none;opacity:1}}`
}

function fill() {
    const steps = piles.map(({ arrive, level }, index) => {
        const before = index === 0 ? 0 : piles[index - 1].level
        return `${percent(arrive + 0.2)}{transform:translateY(${-before}px);animation-timing-function:cubic-bezier(0.23,1,0.32,1)}${percent(arrive + 0.9)}{transform:translateY(${-level}px)}`
    })
    const last = piles[piles.length - 1].level
    return `@keyframes kz-fill{0%{transform:none}${steps.join('')}${percent(RESET)}{transform:translateY(${-last}px);animation-timing-function:cubic-bezier(0.65,0,0.35,1)}${percent(RESET + 0.9)},100%{transform:none}}`
}

function readout(index: number) {
    const show = index === 0 ? 0 : piles[index - 1].arrive + 0.6
    const hide = index === piles.length ? RESET + 0.4 : piles[index].arrive + 0.6
    if (index === 0)
        return `@keyframes kz-read-0{0%,${percent(hide)}{opacity:1}${percent(hide + 0.2)},${percent(RESET + 0.4)}{opacity:0}${percent(RESET + 0.7)},100%{opacity:1}}`
    return `@keyframes kz-read-${index}{0%,${percent(show)}{opacity:0}${percent(show + 0.2)},${percent(hide)}{opacity:1}${percent(hide + 0.2)},100%{opacity:0}}`
}

const keyframes = [
    travel(),
    sweep(),
    fill(),
    ...piles.map(suck),
    ...[0, 1, 2, 3].map(readout)
].join('')

const freed = ['0 B', '620 MB', '1.5 GB', '1.8 GB']

function Crates({ x, y, base, crates }: Pile) {
    let z = 0
    return crates.map(({ inset, height, tone }, index) => {
        const size = base - inset * 2
        const at: Vec = [x - base / 2 + inset, y - base / 2 + inset, z]
        z += height
        return (
            <g className={tone} key={index}>
                <Box at={at} size={[size, size, height]} />
                <path
                    className='ob-hair'
                    d={row(at[0] + 2, at[0] + size - 2, at[1] + size / 2, z)}
                />
            </g>
        )
    })
}

function Tag({ pile }: { pile: Pile }) {
    const height = pile.crates.reduce((sum, { height: next }) => sum + next, 0)
    const [x, y] = project([pile.x, pile.y, height])
    return (
        <g>
            <path className='kz-leader' d={`M${x} ${y - 2}V${y - 13}`} />
            <circle className='ob-led' cx={x} cy={y - 2} r='1.1' />
            <text className='ob-label kz-tag' x={x + 2.5} y={y - 15}>
                {pile.name}
                <tspan className='kz-tag-size' dx='3'>
                    {pile.size}
                </tspan>
            </text>
        </g>
    )
}

function PileGroup({ pile, index }: { pile: Pile; index: number }) {
    const [cx, cy] = project([pile.x, pile.y, 0])
    const specks = [
        [-14, 8],
        [12, 10],
        [-6, 15],
        [16, -4]
    ] as const
    return (
        <g
            className='kz-pile'
            style={{
                ...loop(`kz-pile-${index}`),
                transformOrigin: `${cx}px ${cy}px`
            }}
        >
            {specks.map(([dx, dy]) => {
                const [sx, sy] = project([pile.x + dx, pile.y + dy, 0])
                return (
                    <ellipse
                        className='kz-speck'
                        cx={sx}
                        cy={sy}
                        key={`${dx}${dy}`}
                        rx='1.6'
                        ry='0.9'
                    />
                )
            })}
            <Crates {...pile} />
            <Tag pile={pile} />
        </g>
    )
}

function Gauge() {
    const { x, y, size, height } = GAUGE
    const pit = `M${[
        project([x, y + size, 0]),
        project([x + size, y + size, 0]),
        project([x + size, y, 0]),
        project([x + size, y, 200]),
        project([x, y + size, 200])
    ]
        .map((point) => point.join(' '))
        .join('L')}Z`
    const [labelX, labelY] = project([x + size, y, height + 5])
    return (
        <g>
            <defs>
                <clipPath id='kz-gauge'>
                    <path d={pit} />
                </clipPath>
            </defs>
            <path className='ob-dark ob-edge' d={rect(x - 1.5, y - 1.5, size + 3, size + 3, 0)} />
            <g clipPath='url(#kz-gauge)'>
                <g className='kz-fill m-red'>
                    <Box at={[x + 1, y + 1, -height]} size={[size - 2, size - 2, height]} />
                </g>
            </g>
            <g className='kz-glass m-ink'>
                <Box at={[x, y, 0]} size={[size, size, height]} />
            </g>
            {[12, 24, 36, 48].map((z) => (
                <path
                    className='ob-hair'
                    d={line([
                        [x, y + size, z],
                        [x + size, y + size, z],
                        [x + size, y, z]
                    ])}
                    key={z}
                />
            ))}
            <text className='ob-head kz-unit' x={labelX - 18} y={labelY - 7}>
                freed
            </text>
            {freed.map((value, index) => (
                <text
                    className={`ob-label kz-read ${index > 0 ? 'ob-label-hot' : ''}`}
                    key={value}
                    style={loop(`kz-read-${index}`)}
                    x={labelX - 18}
                    y={labelY}
                >
                    {value}
                </text>
            ))}
        </g>
    )
}

function Dock() {
    const [ledX, ledY] = project([HOME.x + 22, HOME.y, 7])
    return (
        <g className='m-ink'>
            <Box at={[HOME.x + 14, HOME.y - 12, 0]} size={[8, 24, 10]} />
            <circle className='ob-led ob-blink' cx={ledX} cy={ledY} r='1.2' />
        </g>
    )
}

function Robot() {
    const [x, y] = home
    const top = y - BOT.height
    const rx = BOT.radius * 1.2247
    const ry = BOT.radius * 0.7071
    return (
        <g className='kz-bot'>
            <ellipse className='kz-bot-shade' cx={x} cy={y + 1.5} rx={rx + 2} ry={ry + 1.2} />
            <ellipse className='kz-brush' cx={x - rx * 0.6} cy={y + ry * 0.55} rx='5' ry='2.9' />
            <Disc
                at={[HOME.x, HOME.y, 0]}
                className='m-steel'
                height={BOT.height}
                radius={BOT.radius}
            />
            <ellipse className='ob-ring-dark' cx={x} cy={top} rx={rx * 0.66} ry={ry * 0.66} />
            <path
                className='ob-line kz-bumper'
                d={`M${x - rx * 0.92} ${top + ry * 0.38}A${rx} ${ry} 0 0 0 ${x + rx * 0.2} ${top + ry * 0.98}`}
            />
            <circle className='ob-led' cx={x - rx * 0.32} cy={top + ry * 0.36} r='1.3' />
            <path className='ob-hair' d={`M${x - 3} ${top - 1.2}h6`} />
        </g>
    )
}

const grid = [
    ...[-40, -16, 8, 32].map((x) =>
        line([
            [x, BOARD.y, 0],
            [x, BOARD.y + BOARD.d, 0]
        ])
    ),
    ...[-28, -4, 20, 44].map((y) => row(BOARD.x, BOARD.x + BOARD.w, y, 0))
].join('')

const swath = line(route.map(({ x, y }) => [x, y, 0] as Vec))

export function KuizerScene() {
    const { x, y, w, d } = BOARD
    return (
        <g transform='translate(0 12) scale(1.15)'>
            <style>{keyframes}</style>
            <Ground
                along='x'
                at={[-48, 74, -13]}
                kind='name, from Flemish kuisen'
                meaning='a cleaner'
            />
            <Box at={[x - 4, y - 4, -13]} className='m-ink' size={[w + 8, d + 8, 6]} />
            <Box at={[x, y, -7]} className='m-yellow' size={[w, d, 7]} />
            <path className='ob-grid' d={grid} />
            <path className='kz-swath' d={swath} pathLength='1' />
            <Gauge />
            {painted.map(({ pile, index }) => (
                <PileGroup index={index} key={pile.name} pile={pile} />
            ))}
            <Robot />
            <Dock />
        </g>
    )
}

export function KuizerBase() {
    return (
        <g transform='translate(0 11)'>
            <Floor center={[0, 11]} seed='kuizer' />
            <Shadow cy={30} rx={110} />
        </g>
    )
}
