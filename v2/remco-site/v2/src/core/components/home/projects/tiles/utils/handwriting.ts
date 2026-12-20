import { project, type Vec } from './iso'

const strokes: readonly (readonly [number, number])[] = [
    [0, 0],
    [0.45, 0.6],
    [0.72, 1.05],
    [0.68, 0.7],
    [0.92, 0.35],
    [0.78, 0.02],
    [0.45, 0.08],
    [1.05, 0.12],
    [1.42, 0.8],
    [1.68, 1.7],
    [1.56, 2],
    [1.4, 1.6],
    [1.38, 0.8],
    [1.36, 0],
    [1.48, 0.6],
    [1.78, 1],
    [1.98, 0.82],
    [1.76, 0.55],
    [1.56, 0.5],
    [1.8, 0.28],
    [2.05, 0.02],
    [2.36, 0.2],
    [2.62, 0.75],
    [2.74, 1.12],
    [2.84, 0.9],
    [3.1, 0.9],
    [3.06, 0.45],
    [3.16, 0.06],
    [3.42, 0.1],
    [3.7, 0.55],
    [3.84, 1],
    [3.8, 0.4],
    [3.94, 0.03],
    [4.2, 0.18],
    [4.44, 0.6],
    [4.55, 1],
    [4.48, 0.4],
    [4.65, 0.04],
    [4.95, 0.16],
    [5.18, 0.6],
    [5.26, 1],
    [5.2, 0.4],
    [5.36, 0.03],
    [5.58, 0.18],
    [5.8, 0.6],
    [5.9, 1],
    [5.84, 0.4],
    [6, 0.04],
    [6.28, 0.16],
    [6.46, 0.6],
    [6.52, 0.95],
    [6.48, 0.4],
    [6.68, 0.04],
    [6.98, 0.2],
    [7.16, 0.7],
    [7.12, 1.02],
    [7.5, 0.86]
]

const STEPS = 6

function between(a: number, b: number, c: number, d: number, t: number) {
    return (
        0.5 *
        (2 * b +
            (c - a) * t +
            (2 * a - 5 * b + 4 * c - d) * t * t +
            (3 * b - a - 3 * c + d) * t ** 3)
    )
}

const curve = strokes.slice(0, -1).flatMap(([x, y], index) => {
    const [ax, ay] = strokes[Math.max(0, index - 1)]
    const [cx, cy] = strokes[index + 1]
    const [dx, dy] = strokes[Math.min(strokes.length - 1, index + 2)]
    return Array.from({ length: STEPS }, (_, step): readonly [number, number] => {
        const t = step / STEPS
        return [between(ax, x, cx, dx, t), between(ay, y, cy, dy, t)]
    })
})

const points = curve.map(([x, y]) => {
    const spot: Vec = [-40 + x * 10.6, 31 - y * 11, 14]
    return project(spot)
})

const lengths = points.reduce<number[]>((sums, [x, y], index) => {
    const [px, py] = points[Math.max(0, index - 1)]
    return [...sums, (sums[index - 1] ?? 0) + Math.hypot(x - px, y - py)]
}, [])

const total = lengths[lengths.length - 1]
const WRITE = { from: 33, to: 70, stops: 64 }
const ERASE = { from: 11, to: 25, stops: 28 }

export const writingEnd = points[points.length - 1]

export const writingPath = `M${points.map((point) => point.join(' ')).join('L')}`

function offset(share: number, dx = 0, dy = 0) {
    const target = share * total
    const index = Math.max(
        0,
        lengths.findIndex((length) => length >= target - 0.001)
    )
    const [x, y] = points[index]
    return `translate(${(x - writingEnd[0] + dx).toFixed(1)}px,${(y - writingEnd[1] + dy).toFixed(1)}px)`
}

function travel({ from, to, stops }: typeof WRITE, place: (share: number, stop: number) => string) {
    return Array.from({ length: stops + 1 }, (_, stop) => {
        const share = stop / stops
        const at = from + (to - from) * share
        return `${at.toFixed(2)}%{transform:${place(share, stop)};animation-timing-function:linear}`
    }).join('')
}

const write = travel(WRITE, (share) => offset(share))
const erase = travel(ERASE, (share, stop) => {
    const rub = stop === 0 || stop === ERASE.stops ? 0 : stop % 2 === 0 ? 3 : -3
    return offset(1 - share, rub * 0.5, -rub)
})

/**
 * @name penKeyframes
 * @description CSS keyframes that rub the word out with the eraser end, then write it again.
 * @example <style>{penKeyframes}</style>
 */
export const penKeyframes = `@keyframes ob-pen{0%,3%{transform:none;animation-timing-function:ease-out}7%{transform:translate(4px,-20px);animation-timing-function:ease-in}${erase}29%{transform:${offset(0, 2, -18)};animation-timing-function:ease-in}${write}74%{transform:translate(-5px,-9px);animation-timing-function:ease-in-out}79%,100%{transform:none}}`
