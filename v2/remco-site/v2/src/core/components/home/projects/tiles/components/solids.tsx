import { face, project, type Vec } from '../utils/iso'

type BoxProps = {
    at: Vec
    size: Vec
    className?: string
}

export function Box({ at: [x, y, z], size: [w, d, h], className = '' }: BoxProps) {
    return (
        <g className={className}>
            <path
                className='ob-left'
                d={face([
                    [x, y + d, z],
                    [x + w, y + d, z],
                    [x + w, y + d, z + h],
                    [x, y + d, z + h]
                ])}
            />
            <path
                className='ob-right'
                d={face([
                    [x + w, y, z],
                    [x + w, y + d, z],
                    [x + w, y + d, z + h],
                    [x + w, y, z + h]
                ])}
            />
            <path
                className='ob-top'
                d={face([
                    [x, y, z + h],
                    [x + w, y, z + h],
                    [x + w, y + d, z + h],
                    [x, y + d, z + h]
                ])}
            />
        </g>
    )
}

type DiscProps = {
    at: Vec
    radius: number
    height: number
    className?: string
}

export function Disc({ at, radius, height, className = '' }: DiscProps) {
    const [cx, cy] = project(at)
    const rx = radius * 1.2247
    const ry = radius * 0.7071
    return (
        <g className={className}>
            <path
                className='ob-left'
                d={`M${cx - rx} ${cy - height}V${cy}A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}V${cy - height}Z`}
            />
            <ellipse className='ob-top' cx={cx} cy={cy - height} rx={rx} ry={ry} />
        </g>
    )
}

export function Shadow({ cy, rx }: { cy: number; rx: number }) {
    return <ellipse className='ob-shadow' cx='0' cy={cy} rx={rx} ry={rx * 0.3} />
}

const STEP = 161.66 / 7
const REACH = 11

function seeded(text: string) {
    let state = [...text].reduce(
        (hash, char) => Math.imul(hash ^ char.charCodeAt(0), 16777619),
        2166136261
    )
    return function next() {
        state = (state + 0x6d2b79f5) | 0
        let value = Math.imul(state ^ (state >>> 15), 1 | state)
        value ^= value + Math.imul(value ^ (value >>> 7), 61 | value)
        return ((value ^ (value >>> 14)) >>> 0) / 4294967296
    }
}

function smooth(from: number, to: number, value: number) {
    const t = Math.min(1, Math.max(0, (value - from) / (to - from)))
    return t * t * (3 - 2 * t)
}

function terrain(seed: string, [cx, cy]: readonly [number, number]) {
    const random = seeded(seed)
    const waves = Array.from({ length: 4 }, () => ({
        angle: random() * Math.PI * 2,
        length: 34 + random() * 46,
        phase: random() * Math.PI * 2,
        height: 3 + random() * 6
    }))
    return function height(x: number, y: number) {
        const [sx, sy] = project([x, y, 0])
        const lift = waves.reduce(
            (sum, wave) =>
                sum +
                wave.height *
                    Math.sin(
                        (x * Math.cos(wave.angle) + y * Math.sin(wave.angle)) / wave.length +
                            wave.phase
                    ),
            0
        )
        const open = smooth(52, 118, Math.hypot(sx - cx, (sy - cy) * 1.6))
        const edge = smooth(146, 104, Math.abs(sx))
        return lift * open * edge
    }
}

function lattice(seed: string, center: readonly [number, number]) {
    const height = terrain(seed, center)
    const span = STEP * (REACH + 3)
    const paths: string[] = []
    for (let index = -REACH - 3; index <= REACH + 3; index += 1) {
        const fixed = index * STEP
        for (const across of [false, true]) {
            const points: Point[] = []
            for (let step = -span; step <= span; step += 6) {
                const [x, y] = across ? [step, fixed] : [fixed, step]
                points.push(project([x, y, height(x, y)]))
            }
            for (const run of visibleRuns(points)) paths.push(relative(simplify(run)))
        }
    }
    return paths.join('')
}

type Point = readonly [number, number]

const MASK = { left: -160, top: -118, right: 160, bottom: 102 }
const TOLERANCE = 0.06

function crossesMask([ax, ay]: Point, [bx, by]: Point) {
    const dx = bx - ax
    const dy = by - ay
    let from = 0
    let to = 1
    for (const [p, q] of [
        [-dx, ax - MASK.left],
        [dx, MASK.right - ax],
        [-dy, ay - MASK.top],
        [dy, MASK.bottom - ay]
    ]) {
        if (p === 0) {
            if (q < 0) return false
            continue
        }
        if (p < 0) from = Math.max(from, q / p)
        else to = Math.min(to, q / p)
        if (from > to) return false
    }
    return true
}

function visibleRuns(points: readonly Point[]) {
    const runs: Point[][] = []
    let current: Point[] = []
    for (let index = 1; index < points.length; index += 1) {
        if (crossesMask(points[index - 1], points[index])) {
            if (current.length === 0) current.push(points[index - 1])
            current.push(points[index])
        } else if (current.length > 0) {
            runs.push(current)
            current = []
        }
    }
    if (current.length > 0) runs.push(current)
    return runs
}

function simplify(points: readonly Point[]): readonly Point[] {
    if (points.length < 3) return points
    const [ax, ay] = points[0]
    const [bx, by] = points[points.length - 1]
    const length = Math.hypot(bx - ax, by - ay) || 1
    let farthest = 0
    let split = 0
    for (let index = 1; index < points.length - 1; index += 1) {
        const [px, py] = points[index]
        const distance = Math.abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / length
        if (distance > farthest) {
            farthest = distance
            split = index
        }
    }
    if (farthest <= TOLERANCE) return [points[0], points[points.length - 1]]
    return [...simplify(points.slice(0, split + 1)).slice(0, -1), ...simplify(points.slice(split))]
}

function short(value: number) {
    return String(Math.round(value * 100) / 100).replace(/^(-?)0\./, '$1.')
}

function relative(points: readonly Point[]) {
    const [[startX, startY], ...rest] = points
    const steps = rest.map(
        ([x, y], index) => `${short(x - points[index][0])} ${short(y - points[index][1])}`
    )
    return `M${short(startX)} ${short(startY)}l${steps.join(' ')}`.replaceAll(' -', '-')
}

type FloorProps = {
    seed: string
    center: readonly [number, number]
}

export function Floor({ seed, center }: FloorProps) {
    return (
        <g transform={`translate(${-center[0]} ${-center[1]})`}>
            <defs>
                <linearGradient id='ob-fade' x1='0' x2='0' y1='0' y2='1'>
                    <stop offset='0' stopColor='#fff' stopOpacity='0' />
                    <stop offset='0.42' stopColor='#fff' />
                    <stop offset='0.86' stopColor='#fff' />
                    <stop offset='1' stopColor='#fff' stopOpacity='0.4' />
                </linearGradient>
                <mask
                    id='ob-floor-mask'
                    maskUnits='userSpaceOnUse'
                    x='-160'
                    y='-118'
                    width='320'
                    height='220'
                >
                    <rect
                        fill='url(#ob-fade)'
                        height='220'
                        stroke='none'
                        width='320'
                        x='-160'
                        y='-118'
                    />
                </mask>
            </defs>
            <path className='ob-floor' d={lattice(seed, center)} mask='url(#ob-floor-mask)' />
        </g>
    )
}

type GroundProps = {
    at: Vec
    along: 'x' | 'y'
    kind: string
    meaning: string
}

const directions = { x: '.866 .5 -.866 .5', y: '.866 -.5 .866 .5' }

function plane(along: 'x' | 'y', [x, y]: readonly [number, number], lift = 0) {
    return `matrix(${directions[along]} ${x} ${y + lift})`
}

export function Ground({ at, along, kind, meaning }: GroundProps) {
    const origin = project(at)
    return (
        <g>
            <text className='ob-ground ob-carve-shade' transform={plane(along, origin, -0.7)}>
                {meaning}
            </text>
            <text className='ob-ground ob-carve-lip' transform={plane(along, origin, 0.6)}>
                {meaning}
            </text>
            <text className='ob-ground ob-ground-word' transform={plane(along, origin)}>
                {meaning}
            </text>
            <text className='ob-ground ob-ground-kind' transform={plane(along, origin)} y='11'>
                {kind}
            </text>
        </g>
    )
}
