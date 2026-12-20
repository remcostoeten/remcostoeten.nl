export type Vec = readonly [x: number, y: number, z: number]

export type Ink = 'fine' | 'text' | 'line' | 'bold' | 'hot' | 'dark' | 'print' | 'glow'

export type Decal = {
    points: readonly Vec[]
    ink: Ink
    fill?: boolean
    width?: number
    dash?: readonly number[]
    on?: Vec
}

type Face = {
    points: readonly number[]
    normal: Vec
    center: Vec
    tone: number
    hot: number
    decals: Decal[]
}

type Edge = { a: number; b: number; faces: readonly [number, number]; smooth: boolean }

export type Solid = {
    points: readonly Vec[]
    faces: readonly Face[]
    edges: readonly Edge[]
    wire?: Decal
    flat?: boolean
    min: Vec
    max: Vec
    layer: number
    group: string
}

export type Band = { tone?: number; hot?: number }

export type Look = Band & {
    decals?: readonly Decal[]
    layer?: number
    group?: string
    bands?: readonly Band[]
    soft?: boolean
}

export type Palette = { bg: Rgb; fg: Rgb; hot: Rgb; dark: boolean }

export type Rgb = readonly [number, number, number]

export type View = { yaw: number; pitch: number; scale: number; x: number; y: number }

export type Light = { at: Vec; reach: number; power: number; ambient: number }

export function add(a: Vec, b: Vec): Vec {
    return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

export function sub(a: Vec, b: Vec): Vec {
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

export function times(a: Vec, k: number): Vec {
    return [a[0] * k, a[1] * k, a[2] * k]
}

export function dot(a: Vec, b: Vec) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

export function cross(a: Vec, b: Vec): Vec {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
}

export function unit(a: Vec): Vec {
    return times(a, 1 / (Math.hypot(...a) || 1))
}

export function mix(a: number, b: number, t: number) {
    return a + (b - a) * t
}

export function clamp(value: number, low = 0, high = 1) {
    return Math.max(low, Math.min(high, value))
}

export function ease(t: number) {
    const k = clamp(t)
    return k * k * (3 - 2 * k)
}

function middle(points: readonly Vec[]): Vec {
    return times(
        points.reduce((sum, point) => add(sum, point), [0, 0, 0]),
        1 / points.length
    )
}

function bounds(points: readonly Vec[]) {
    const min: [number, number, number] = [Infinity, Infinity, Infinity]
    const max: [number, number, number] = [-Infinity, -Infinity, -Infinity]
    for (const point of points)
        for (let axis = 0; axis < 3; axis += 1) {
            min[axis] = Math.min(min[axis], point[axis])
            max[axis] = Math.max(max[axis], point[axis])
        }
    return { min, max }
}

function normalOf(points: readonly Vec[]): Vec {
    let sum: Vec = [0, 0, 0]
    points.forEach((point, index) => {
        sum = add(sum, cross(point, points[(index + 1) % points.length]))
    })
    return unit(sum)
}

function attach(faces: readonly Face[], decals: readonly Decal[]) {
    for (const decal of decals) {
        const aim = decal.on ?? [0, 0, 1]
        let best = faces[0]
        for (const face of faces)
            if (dot(face.normal, aim) > dot(best.normal, aim) + 1e-6) best = face
        best.decals.push(decal)
    }
}

/**
 * @name loft
 * @description Builds a convex solid by connecting rings with the same number of points.
 * @example loft([bottomRing, topRing], true, { tone: 1 });
 */
export function loft(rings: readonly (readonly Vec[])[], smooth: boolean, look: Look = {}): Solid {
    const count = rings[0].length
    const points = rings.flat()
    const heart = middle(points)
    const edges: Edge[] = []

    function makeFace(indices: number[], band: Band): Face {
        const corners = indices.map((index) => points[index])
        const center = middle(corners)
        const raw = normalOf(corners.map((corner) => sub(corner, center)))
        const normal = dot(raw, sub(center, heart)) < 0 ? times(raw, -1) : raw
        return {
            points: indices,
            normal,
            center,
            tone: band.tone ?? look.tone ?? 1,
            hot: band.hot ?? look.hot ?? 0,
            decals: []
        }
    }

    const last = rings.length - 1
    const bands = look.bands ?? []
    const faces: Face[] = [
        makeFace(
            rings[0].map((_, index) => index),
            bands[0] ?? {}
        ),
        makeFace(
            rings[0].map((_, index) => last * count + index),
            bands[last - 1] ?? {}
        )
    ]
    for (let ring = 0; ring < last; ring += 1)
        for (let side = 0; side < count; side += 1) {
            const next = (side + 1) % count
            const low = ring * count
            const high = low + count
            faces.push(
                makeFace([low + side, low + next, high + next, high + side], bands[ring] ?? {})
            )
            const own = 2 + ring * count + side
            const before = 2 + ring * count + ((side + count - 1) % count)
            edges.push({ a: low + side, b: high + side, faces: [own, before], smooth })
            edges.push({
                a: low + side,
                b: low + next,
                faces: [own, ring === 0 ? 0 : own - count],
                smooth: ring > 0 && (look.soft ?? false)
            })
            if (ring === last - 1)
                edges.push({ a: high + side, b: high + next, faces: [own, 1], smooth: false })
        }
    attach(faces, look.decals ?? [])
    return {
        points,
        faces,
        edges,
        ...bounds(points),
        layer: look.layer ?? 0,
        group: look.group ?? ''
    }
}

export function wire(points: readonly Vec[], ink: Ink, look: Look & Partial<Decal> = {}): Solid {
    return {
        points,
        faces: [],
        edges: [],
        wire: { points, ink, width: look.width, dash: look.dash, fill: look.fill },
        ...bounds(points),
        layer: look.layer ?? 0,
        group: look.group ?? ''
    }
}

export function card(points: readonly Vec[], look: Look = {}): Solid {
    const normal = normalOf(points.map((point) => sub(point, middle(points))))
    const indices = points.map((_, index) => index)
    return {
        points,
        faces: [
            {
                points: indices,
                normal,
                center: middle(points),
                tone: look.tone ?? 1,
                hot: look.hot ?? 0,
                decals: [...(look.decals ?? [])]
            }
        ],
        edges: indices.map((index) => ({
            a: index,
            b: (index + 1) % points.length,
            faces: [0, 0],
            smooth: false
        })),
        flat: true,
        ...bounds(points),
        layer: look.layer ?? 0,
        group: look.group ?? ''
    }
}

export type Place = { at?: Vec; scale?: number; spin?: number; group?: string }

/**
 * @name place
 * @description Scales, spins around the vertical axis and moves solids, and can put them in one group.
 * @example place(doraModel(0), { at: [70, -50, 0], scale: 0.6, group: "dora" });
 */
export function place(
    solids: readonly Solid[],
    { at = [0, 0, 0], scale = 1, spin = 0, group }: Place
): Solid[] {
    const cos = Math.cos(spin)
    const sin = Math.sin(spin)

    function turn([x, y, z]: Vec): Vec {
        return [x * cos - y * sin, x * sin + y * cos, z]
    }

    function move(point: Vec): Vec {
        return add(times(turn(point), scale), at)
    }

    return solids.map((solid) => {
        const points = solid.points.map(move)
        return {
            ...solid,
            points,
            faces: solid.faces.map((face) => ({
                ...face,
                normal: turn(face.normal),
                center: move(face.center),
                decals: face.decals.map((decal) => ({ ...decal, points: decal.points.map(move) }))
            })),
            wire: solid.wire && { ...solid.wire, points },
            ...bounds(points),
            group: group ?? solid.group
        }
    })
}

export function toCamera({ yaw, pitch }: View): Vec {
    return [Math.sin(yaw) * Math.cos(pitch), Math.cos(yaw) * Math.cos(pitch), Math.sin(pitch)]
}

export function projector(view: View) {
    const cos = Math.cos(view.yaw)
    const sin = Math.sin(view.yaw)
    const tilt = Math.sin(view.pitch)
    const rise = Math.cos(view.pitch)
    return ([x, y, z]: Vec): readonly [number, number] => [
        view.x + (x * cos - y * sin) * view.scale,
        view.y + ((x * sin + y * cos) * tilt - z * rise) * view.scale
    ]
}

export type Moved = (solid: Solid) => Vec

function still(): Vec {
    return [0, 0, 0]
}

function drawOrder(solids: readonly Solid[], camera: Vec, offsets: readonly Vec[]) {
    const boxes = solids.map((solid, index) => ({
        min: add(solid.min, offsets[index]),
        max: add(solid.max, offsets[index])
    }))

    function hides(front: number, back: number) {
        let vote = 0
        for (let axis = 0; axis < 3; axis += 1) {
            const above = boxes[front].min[axis] >= boxes[back].max[axis] - 0.05
            const below = boxes[front].max[axis] <= boxes[back].min[axis] + 0.05
            if (!above && !below) continue
            const side = above ? camera[axis] : -camera[axis]
            if (side < 0) return false
            vote = 1
        }
        return vote === 1 || front > back ? true : false
    }

    const order: number[] = []
    const state = new Uint8Array(solids.length)

    function visit(index: number) {
        if (state[index]) return
        state[index] = 1
        for (let other = 0; other < solids.length; other += 1)
            if (other !== index && !state[other] && hides(index, other) && !hides(other, index))
                visit(other)
        order.push(index)
    }

    solids.forEach((_, index) => visit(index))
    return order
}

export function shade(palette: Palette, level: number, hot = 0) {
    const channel = (index: 0 | 1 | 2) =>
        Math.round(
            mix(
                mix(palette.bg[index], palette.fg[index], clamp(level)),
                palette.hot[index],
                clamp(hot)
            )
        )
    return `rgb(${channel(0)} ${channel(1)} ${channel(2)})`
}

function inkStyle(palette: Palette, ink: Ink, lit: number, dim: number) {
    const levels: Record<Ink, number> = {
        fine: 0.25,
        text: 0.45,
        line: 0.66,
        bold: 0.98,
        hot: 0.6,
        dark: 0.03,
        print: 0.62,
        glow: 1
    }
    if (ink === 'dark') return shade(palette, palette.dark ? 0.02 : 0.5 * dim)
    const strength = (0.55 + 0.45 * lit) * dim
    return shade(palette, levels[ink] * strength, ink === 'hot' ? 0.4 + 0.6 * strength : 0)
}

export function lightOn(point: Vec, normal: Vec, light: Light) {
    const path = sub(light.at, point)
    const distance = Math.hypot(...path)
    const fall = 1 / (1 + (distance / light.reach) ** 2)
    return clamp(
        light.ambient + light.power * fall * Math.max(0, dot(normal, times(path, 1 / distance)))
    )
}

type Point = readonly [number, number]

function hull(points: readonly Point[]) {
    const sorted = points.toSorted((a, b) => a[0] - b[0] || a[1] - b[1])

    function half(list: readonly Point[]) {
        const chain: Point[] = []
        for (const point of list) {
            while (chain.length > 1) {
                const a = chain[chain.length - 2]
                const b = chain[chain.length - 1]
                if ((b[0] - a[0]) * (point[1] - a[1]) - (b[1] - a[1]) * (point[0] - a[0]) > 0) break
                chain.pop()
            }
            chain.push(point)
        }
        return chain.slice(0, -1)
    }

    return [...half(sorted), ...half(sorted.toReversed())]
}

function trace(ctx: CanvasRenderingContext2D, points: readonly Point[], close: boolean) {
    points.forEach(([x, y], index) => (index ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    if (close) ctx.closePath()
}

export type Stage = {
    ctx: CanvasRenderingContext2D
    palette: Palette
    view: View
    light: Light
    move?: Moved
    dim?: (solid: Solid) => number
    floor?: Solid
    shadow?: number
}

function drawDecal(stage: Stage, decal: Decal, offset: Vec, lit: number, dim: number) {
    const { ctx, palette, view } = stage
    if (decal.points.length < 2) return
    const toScreen = projector(view)
    ctx.beginPath()
    trace(
        ctx,
        decal.points.map((point) => toScreen(add(point, offset))),
        decal.fill ?? false
    )
    const style = inkStyle(palette, decal.ink, lit, dim)
    if (decal.fill) {
        ctx.fillStyle = style
        ctx.fill()
        return
    }
    ctx.strokeStyle = style
    ctx.lineWidth = (decal.width ?? 0.9) * Math.max(0.55, view.scale)
    ctx.setLineDash(decal.dash ? decal.dash.map((part) => part * view.scale) : [])
    ctx.stroke()
    ctx.setLineDash([])
}

function drawSolid(stage: Stage, solid: Solid, offset: Vec, camera: Vec) {
    const { ctx, palette, view, light } = stage
    const dim = stage.dim?.(solid) ?? 1
    const toScreen = projector(view)
    if (solid.wire) {
        const lit = lightOn(add(solid.points[0], offset), [0, 0, 1], light)
        drawDecal(stage, solid.wire, offset, lit, dim)
        return
    }
    const screen = solid.points.map((point) => toScreen(add(point, offset)))
    const seen = solid.faces.map((face) => solid.flat || dot(face.normal, camera) > 1e-3)
    let glow = 0
    solid.faces.forEach((face, index) => {
        if (!seen[index]) return
        const normal: Vec =
            solid.flat && dot(face.normal, camera) < 0 ? times(face.normal, -1) : face.normal
        const lit = lightOn(add(face.center, offset), normal, light)
        glow = Math.max(glow, lit)
        const level = palette.dark ? 0.025 + lit * 0.27 * face.tone : 0.24 - lit * 0.21 * face.tone
        ctx.beginPath()
        trace(
            ctx,
            face.points.map((point) => screen[point]),
            true
        )
        const color = shade(
            palette,
            level * (palette.dark ? dim : 1),
            face.hot * (0.35 + 0.6 * lit) * dim
        )
        ctx.fillStyle = color
        ctx.strokeStyle = color
        ctx.lineWidth = 0.6
        ctx.fill()
        ctx.stroke()
        for (const decal of face.decals) drawDecal(stage, decal, offset, lit, dim)
    })
    ctx.beginPath()
    for (const { a, b, faces, smooth } of solid.edges) {
        const first = seen[faces[0]]
        const second = seen[faces[1]]
        if (smooth ? first === second : !first && !second) continue
        ctx.moveTo(...screen[a])
        ctx.lineTo(...screen[b])
    }
    const warm = solid.faces.reduce((sum, face) => sum + face.hot, 0) / solid.faces.length
    ctx.strokeStyle = shade(palette, (0.34 + 0.4 * glow) * dim, warm > 0.5 ? 0.8 * dim : 0)
    ctx.lineWidth = Math.max(0.7, 0.85 * view.scale)
    ctx.stroke()
}

function drawShadows(stage: Stage, solids: readonly Solid[], offsets: readonly Vec[]) {
    const { ctx, palette, view, light, floor, shadow = 0.5 } = stage
    if (!floor) return
    const top = floor.max[2]
    const toScreen = projector(view)
    const cap = floor.faces[1].points.map((index) => toScreen(floor.points[index]))
    ctx.save()
    ctx.beginPath()
    trace(ctx, cap, true)
    ctx.clip()
    ctx.beginPath()
    solids.forEach((solid, index) => {
        if (solid === floor || solid.wire || solid.max[2] <= top) return
        const cast = solid.points.map((raw): Point => {
            const point = add(raw, offsets[index])
            const height = Math.max(0, point[2] - top)
            const drop = Math.max(light.at[2] - top - height, 12)
            const k = Math.min(height / drop, 3)
            return toScreen([
                point[0] + (point[0] - light.at[0]) * k,
                point[1] + (point[1] - light.at[1]) * k,
                top
            ])
        })
        trace(ctx, hull(cast), true)
    })
    ctx.fillStyle = palette.dark ? `rgb(0 0 0 / ${shadow})` : `rgb(40 36 32 / ${shadow * 0.36})`
    ctx.filter = 'blur(1.2px)'
    ctx.fill()
    ctx.filter = 'none'
    ctx.restore()
}

/**
 * @name paint
 * @description Draws solids back to front with flat light, outlines and shadows on the floor.
 * @example paint({ ctx, palette, view, light, floor }, [floor, ...model]);
 */
export function paint(stage: Stage, solids: readonly Solid[]) {
    const camera = toCamera(stage.view)
    const move = stage.move ?? still
    const offsets = solids.map(move)
    stage.ctx.lineJoin = 'round'
    stage.ctx.lineCap = 'round'
    const order = drawOrder(solids, camera, offsets)
    if (stage.floor) {
        drawSolid(stage, stage.floor, [0, 0, 0], camera)
        drawShadows(stage, solids, offsets)
    }
    for (const index of order)
        if (solids[index] !== stage.floor) drawSolid(stage, solids[index], offsets[index], camera)
    return order
}

/**
 * @name pick
 * @description Returns the group of the front solid under a point on the canvas.
 * @example pick(view, solids, order, [x, y]);
 */
export function pick(
    view: View,
    solids: readonly Solid[],
    order: readonly number[],
    [x, y]: Point
): string {
    const toScreen = projector(view)
    for (const index of order.toReversed()) {
        const solid = solids[index]
        if (!solid.group) continue
        const shape = hull(solid.points.map(toScreen))
        let inside = false
        shape.forEach(([ax, ay], corner) => {
            const [bx, by] = shape[(corner + 1) % shape.length]
            if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside
        })
        if (inside) return solid.group
    }
    return ''
}
