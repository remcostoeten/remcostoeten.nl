const { abs, exp, hypot, min } = Math

type Point = readonly [x: number, y: number]

export const HEAD_HALF = 170
export const JAW_HALF = 188
export const EYE = { x: 88, y: 152, r: 29 }

const NOSTRIL = { x: 23, y: 203 }

export function headTop(x: number) {
    return 70 + 188 * min(1, abs(x) / HEAD_HALF) ** 3
}

export function upperLip(x: number) {
    return 222 + 40 * min(1, abs(x) / HEAD_HALF) ** 2.2
}

export function lowerLip(x: number) {
    return 354 - 100 * min(1, abs(x) / JAW_HALF) ** 2.5
}

export function chin(x: number) {
    return 418 - 158 * min(1, abs(x) / JAW_HALF) ** 3.4
}

function push(x: number, y: number, cx: number, cy: number, reach: number, force: number): Point {
    const dx = x - cx
    const dy = y - cy
    const gain = 1 + force * exp(-((hypot(dx, dy) / reach) ** 2))
    return [cx + dx * gain, cy + dy * gain]
}

/**
 * @name flow
 * @description Bends a point of the head engraving around the eyes and nostrils, so the lines wrap them like wood grain around a knot.
 * @example const [x, y] = flow(80, 140)
 */
export function flow(x: number, y: number): Point {
    const side = x < 0 ? -1 : 1
    const [a, b] = push(x, y, EYE.x * side, EYE.y, 38, 1.05)
    return push(a, b, NOSTRIL.x * side, NOSTRIL.y, 11, 0.8)
}

export function trace(half: number, at: (x: number) => Point, steps = 96) {
    const path = new Path2D()
    for (let i = 0; i <= steps; i++) {
        const [x, y] = at(-half + (2 * half * i) / steps)
        path.lineTo(x, y)
    }
    return path
}

export function headShape() {
    const path = trace(HEAD_HALF, (x) => [x, headTop(x)])
    for (let x = HEAD_HALF; x >= -HEAD_HALF; x -= 4) path.lineTo(x, upperLip(x))
    path.closePath()
    return path
}

export function jawShape() {
    const path = trace(JAW_HALF, (x) => [x, lowerLip(x)])
    for (let x = JAW_HALF; x >= -JAW_HALF; x -= 4) path.lineTo(x, chin(x))
    path.closePath()
    return path
}
