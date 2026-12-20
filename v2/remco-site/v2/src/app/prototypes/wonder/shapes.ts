import {
    add,
    cross,
    loft,
    times,
    unit,
    type Decal,
    type Ink,
    type Look,
    type Solid,
    type Vec
} from './engine'

type BoxLook = Look & { round?: number }

export function roundedRect(
    x: number,
    y: number,
    w: number,
    d: number,
    radius: number,
    z: number
): Vec[] {
    if (radius <= 0)
        return [
            [x, y, z],
            [x + w, y, z],
            [x + w, y + d, z],
            [x, y + d, z]
        ]
    const corners = [
        [x + w - radius, y + d - radius, 0],
        [x + radius, y + d - radius, 1],
        [x + radius, y + radius, 2],
        [x + w - radius, y + radius, 3]
    ]
    return corners.flatMap(([cx, cy, quarter]) =>
        Array.from({ length: 6 }, (_, step): Vec => {
            const angle = ((quarter + step / 5) * Math.PI) / 2
            return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius, z]
        })
    )
}

export function box(at: Vec, [w, d, h]: Vec, look: BoxLook = {}): Solid {
    const [x, y, z] = at
    const round = look.round ?? 0
    return loft(
        [roundedRect(x, y, w, d, round, z), roundedRect(x, y, w, d, round, z + h)],
        round > 0,
        look
    )
}

type Profile = readonly (readonly [along: number, radius: number])[]

type LatheLook = Look & { axis?: Vec; sides?: number; smooth?: boolean }

/**
 * @name lathe
 * @description Turns a profile around an axis into a round solid.
 * @example lathe([0, 0, 0], [[0, 20], [8, 20]], { hot: 1 });
 */
export function lathe(origin: Vec, profile: Profile, look: LatheLook = {}): Solid {
    const { axis = [0, 0, 1], sides = 36, smooth = true } = look
    const along = unit(axis)
    const side = unit(Math.abs(along[2]) > 0.9 ? [1, 0, 0] : cross(along, [0, 0, 1]))
    const other = cross(along, side)
    return loft(
        profile.map(([distance, radius]) =>
            Array.from({ length: sides }, (_, index) => {
                const angle = ((index + 0.5) / sides) * Math.PI * 2
                return add(
                    add(origin, times(along, distance)),
                    add(
                        times(side, Math.cos(angle) * radius),
                        times(other, Math.sin(angle) * radius)
                    )
                )
            })
        ),
        smooth,
        look
    )
}

export function stroke(points: readonly Vec[], ink: Ink, more: Partial<Decal> = {}): Decal {
    return { points, ink, ...more }
}

export function area(points: readonly Vec[], ink: Ink, more: Partial<Decal> = {}): Decal {
    return { points, ink, fill: true, ...more }
}

export function ring(
    center: Vec,
    radius: number,
    ink: Ink,
    more: Partial<Decal> & { upright?: boolean; from?: number; to?: number } = {}
): Decal {
    const { upright = false, from = 0, to = 1, ...rest } = more
    const points = Array.from({ length: 41 }, (_, index): Vec => {
        const angle = (from + (to - from) * (index / 40)) * Math.PI * 2
        const a = Math.cos(angle) * radius
        const b = Math.sin(angle) * radius
        return upright
            ? [center[0] + a, center[1], center[2] + b]
            : [center[0] + a, center[1] + b, center[2]]
    })
    return { points, ink, ...rest }
}

/**
 * @name smoothPath
 * @description Runs a rounded curve through flat points, used for handwriting and cables.
 * @example smoothPath([[0, 0], [1, 2], [2, 0]], 8);
 */
export function smoothPath(points: readonly (readonly number[])[], steps: number): number[][] {
    return points.slice(0, -1).flatMap((from, index) => {
        const before = points[Math.max(0, index - 1)]
        const to = points[index + 1]
        const after = points[Math.min(points.length - 1, index + 2)]
        return Array.from({ length: steps }, (_, step) => {
            const t = step / steps
            return from.map(
                (value, axis) =>
                    0.5 *
                    (2 * value +
                        (to[axis] - before[axis]) * t +
                        (2 * before[axis] - 5 * value + 4 * to[axis] - after[axis]) * t * t +
                        (3 * value - before[axis] - 3 * to[axis] + after[axis]) * t * t * t)
            )
        })
    })
}
