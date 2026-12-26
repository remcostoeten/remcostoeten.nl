import { TAU } from '../portrait/math'

/**
 * @name roundBox
 * @description A rounded rectangle as a reusable path.
 * @example backing(pen, roundBox(-172, 104, 344, 172, 22))
 */
export function roundBox(x: number, y: number, width: number, height: number, radius: number) {
    const path = new Path2D()
    path.roundRect(x, y, width, height, radius)
    return path
}

/**
 * @name disc
 * @description A circle as a reusable path.
 * @example backing(pen, disc(0, 190, 52))
 */
export function disc(x: number, y: number, r: number) {
    const path = new Path2D()
    path.arc(x, y, r, 0, TAU)
    return path
}

/**
 * @name polygon
 * @description A closed path through a flat list of x and y pairs.
 * @example polygon([0, 0, 10, 0, 5, 8])
 */
export function polygon(points: readonly number[]) {
    const path = new Path2D()
    path.moveTo(points[0], points[1])
    for (let i = 2; i < points.length; i += 2) path.lineTo(points[i], points[i + 1])
    path.closePath()
    return path
}

/**
 * @name hashed
 * @description A repeatable pseudo-random number between 0 and 1 for an integer, so live details stay the same on every visit.
 * @example hashed(12)
 */
export function hashed(n: number) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
    return x - Math.floor(x)
}
