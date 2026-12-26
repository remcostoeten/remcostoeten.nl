import { INK } from '../../data/portrait-scene'
import { clamp, createRandom, TAU } from '../portrait/math'
import type { Pen } from '../portrait/pen'

const { ceil, cos, hypot, max, min, PI, sin, sqrt } = Math

const STEP = 1.8
const MIN_WIDTH = 0.14
const LIGHT = [-0.5, -0.62, 0.6] as const

export type Shade = (x: number, y: number) => number
export type Lift = (x: number, y: number) => number

type Area = {
    clip?: Path2D
    left: number
    top: number
    right: number
    bottom: number
}

type Hatch = Area & {
    spacing: number
    width: number
    color: string
    shade: Shade
    lift?: Lift
    angle?: number
    alpha?: number
    wobble?: number
}

type Rings = {
    clip?: Path2D
    cx: number
    cy: number
    from: number
    to: number
    spacing: number
    width: number
    color: string
    shade: Shade
    squash?: number
    alpha?: number
    wobble?: number
}

type Stipple = Area & {
    spacing: number
    radius: number
    color: string
    shade: Shade
    seed: number
    alpha?: number
}

/**
 * @name light
 * @description Brightness of a surface with the given normal under the plate's light from the top left, between the ambient level and 1.
 * @example const brightness = light(0, 0, 1)
 */
export function light(nx: number, ny: number, nz: number, ambient = 0.16) {
    const length = hypot(nx, ny, nz) || 1
    const facing = (nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]) / length / hypot(...LIGHT)
    return clamp(ambient + (1 - ambient) * max(0, facing))
}

/**
 * @name sphere
 * @description Shades a dome of radius r around a center.
 * @example hatch(pen, { ...area, shade: sphere(0, 190, 52) })
 */
export function sphere(cx: number, cy: number, r: number, ambient?: number): Shade {
    return (x, y) => {
        const dx = clamp((x - cx) / r, -1, 1)
        const dy = clamp((y - cy) / r, -1, 1)
        return light(dx, dy, sqrt(max(0, 1 - dx * dx - dy * dy)), ambient)
    }
}

/**
 * @name cylinder
 * @description Shades an upright cylinder whose axis runs through cx.
 * @example hatch(pen, { ...side, shade: cylinder(0, 118) })
 */
export function cylinder(cx: number, rx: number, ambient?: number): Shade {
    return (x) => {
        const dx = clamp((x - cx) / rx, -1, 1)
        return light(dx, 0, sqrt(1 - dx * dx), ambient)
    }
}

/**
 * @name torus
 * @description Shades a rounded ring between two radii, like a lens barrel.
 * @example rings(pen, { ...barrel, shade: torus(0, 190, 64, 92) })
 */
export function torus(
    cx: number,
    cy: number,
    inner: number,
    outer: number,
    ambient?: number
): Shade {
    return (x, y) => {
        const dx = x - cx
        const dy = y - cy
        const r = hypot(dx, dy) || 1
        const t = clamp((r - inner) / (outer - inner))
        const radial = -cos(PI * t)
        return light((dx / r) * radial, (dy / r) * radial, sin(PI * t), ambient)
    }
}

/**
 * @name bevel
 * @description Shades a flat box whose edges round off over the bevel width.
 * @example hatch(pen, { ...body, shade: bevel(-172, 104, 172, 276, 18, 0.7) })
 */
export function bevel(
    left: number,
    top: number,
    right: number,
    bottom: number,
    size: number,
    level = 1
): Shade {
    return (x, y) => {
        const nx = clamp(1 - (right - x) / size) - clamp(1 - (x - left) / size)
        const ny = clamp(1 - (bottom - y) / size) - clamp(1 - (y - top) / size)
        return level * light(nx * 0.9, ny * 0.9, 1, 0.2) * 1.35
    }
}

/**
 * @name flat
 * @description Shades everything with one brightness.
 * @example hatch(pen, { ...page, shade: flat(0.6) })
 */
export function flat(level: number): Shade {
    return () => level
}

function region(pen: Pen, area: Area) {
    pen.g.beginPath()
    pen.g.rect(area.left, area.top, area.right - area.left, area.bottom - area.top)
    pen.g.clip()
    if (area.clip) pen.g.clip(area.clip)
}

function trace(path: Path2D, upper: number[], lower: number[]) {
    if (upper.length >= 4) {
        path.moveTo(upper[0], upper[1])
        for (let i = 2; i < upper.length; i += 2) path.lineTo(upper[i], upper[i + 1])
        for (let i = lower.length - 2; i >= 0; i -= 2) path.lineTo(lower[i], lower[i + 1])
        path.closePath()
    }
    upper.length = 0
    lower.length = 0
}

/**
 * @name backing
 * @description Fills a shape with ink, so the engraving on it hides whatever was drawn behind.
 * @example backing(pen, body)
 */
export function backing(pen: Pen, shape: Path2D, color = INK, alpha = 1) {
    pen.paint(shape, color, 0, alpha, color)
}

/**
 * @name hatch
 * @description Engraves parallel lines over an area. Each line swells where the shade is bright and breaks where it is dark, and lift bends it to follow the surface.
 * @example hatch(pen, { left: -172, top: 104, right: 172, bottom: 276, spacing: 3.2, width: 2.1, color: GOLD, shade: flat(0.7) })
 */
export function hatch(pen: Pen, options: Hatch) {
    const { spacing, width, shade, lift, angle = 0, wobble = 0 } = options
    const g = pen.g
    g.save()
    region(pen, options)
    const cx = (options.left + options.right) / 2
    const cy = (options.top + options.bottom) / 2
    const c = cos(angle)
    const s = sin(angle)
    const half = hypot(options.right - options.left, options.bottom - options.top) / 2
    const path = new Path2D()
    const upper: number[] = []
    const lower: number[] = []
    for (let i = 0, lines = ceil((2 * half) / spacing); i <= lines; i++) {
        const v = -half + i * spacing
        for (let u = -half; u <= half; u += STEP) {
            let x = cx + c * u - s * v
            let y = cy + s * u + c * v
            const shift = (lift ? lift(x, y) : 0) + wobble * sin(u * 0.07 + i * 1.3)
            x -= s * shift
            y += c * shift
            const w = width * shade(x, y)
            if (w < MIN_WIDTH) {
                trace(path, upper, lower)
                continue
            }
            upper.push(x + (s * w) / 2, y - (c * w) / 2)
            lower.push(x - (s * w) / 2, y + (c * w) / 2)
        }
        trace(path, upper, lower)
    }
    pen.paint(path, options.color, 0, options.alpha ?? 1, options.color)
    g.restore()
}

/**
 * @name rings
 * @description Engraves concentric circles, or ellipses with squash, whose width follows the shade like hatch.
 * @example rings(pen, { cx: 0, cy: 190, from: 54, to: 92, spacing: 2.6, width: 1.9, color: GOLD, shade: torus(0, 190, 54, 92) })
 */
export function rings(pen: Pen, options: Rings) {
    const { cx, cy, spacing, width, shade, squash = 1, wobble = 0 } = options
    const g = pen.g
    g.save()
    if (options.clip) g.clip(options.clip)
    const path = new Path2D()
    const upper: number[] = []
    const lower: number[] = []
    for (let r = options.from, k = 0; r <= options.to; r += spacing, k++) {
        const step = min(0.2, STEP / max(r, 1))
        for (let a = 0; a <= TAU + step / 2; a += step) {
            const radius = r + wobble * sin(a * 9 + k * 0.7)
            const nx = cos(a)
            const ny = sin(a) * squash
            const x = cx + nx * radius
            const y = cy + ny * radius
            const w = width * shade(x, y)
            if (w < MIN_WIDTH) {
                trace(path, upper, lower)
                continue
            }
            const n = hypot(nx, ny) || 1
            upper.push(x + ((nx / n) * w) / 2, y + ((ny / n) * w) / 2)
            lower.push(x - ((nx / n) * w) / 2, y - ((ny / n) * w) / 2)
        }
        trace(path, upper, lower)
    }
    pen.paint(path, options.color, 0, options.alpha ?? 1, options.color)
    g.restore()
}

/**
 * @name stipple
 * @description Engraves a jittered grid of dots whose size follows the shade, for leather and other rough surfaces.
 * @example stipple(pen, { ...band, spacing: 4.2, radius: 1, color: CORAL, shade: flat(0.6), seed: 7 })
 */
export function stipple(pen: Pen, options: Stipple) {
    const random = createRandom(options.seed)
    const g = pen.g
    g.save()
    region(pen, options)
    const path = new Path2D()
    for (let y = options.top; y <= options.bottom; y += options.spacing) {
        for (let x = options.left; x <= options.right; x += options.spacing) {
            const px = x + (random() - 0.5) * options.spacing * 0.7
            const py = y + (random() - 0.5) * options.spacing * 0.7
            const r = options.radius * options.shade(px, py)
            if (r < MIN_WIDTH / 2) continue
            path.moveTo(px + r, py)
            path.arc(px, py, r, 0, TAU)
        }
    }
    pen.paint(path, options.color, 0, options.alpha ?? 1, options.color)
    g.restore()
}
