export type Vec = readonly [x: number, y: number, z: number]

const COS = Math.cos(Math.PI / 6)

function round(value: number) {
    return Math.round(value * 10) / 10
}

export function project([x, y, z]: Vec): readonly [number, number] {
    return [round((x - y) * COS), round((x + y) / 2 - z)]
}

export function line(points: readonly Vec[]) {
    return `M${points.map((point) => project(point).join(' ')).join('L')}`
}

export function face(points: readonly Vec[]) {
    return `${line(points)}Z`
}

export function circleXZ(cx: number, y: number, cz: number, radius: number, count = 48): Vec[] {
    return Array.from({ length: count }, (_, index) => {
        const angle = (index / count) * Math.PI * 2
        return [cx + Math.cos(angle) * radius, y, cz + Math.sin(angle) * radius]
    })
}

export function barrel(cx: number, from: number, to: number, cz: number, radius: number) {
    const back = circleXZ(cx, from, cz, radius).map(project)
    const depth = project([0, to - from, 0])
    const spread = back.map(([x, y]) => x * depth[1] - y * depth[0])
    const low = back[spread.indexOf(Math.min(...spread))]
    const high = back[spread.indexOf(Math.max(...spread))]
    const corners = [
        low,
        [low[0] + depth[0], low[1] + depth[1]],
        [high[0] + depth[0], high[1] + depth[1]],
        high
    ]
    return {
        side: `M${corners.map((corner) => corner.join(' ')).join('L')}Z`,
        edges: `M${corners[0].join(' ')}L${corners[1].join(' ')}M${corners[3].join(' ')}L${corners[2].join(' ')}`
    }
}

export function footprint(x: number, y: number, heading: number, side: -1 | 1, size = 1) {
    const sin = Math.sin(heading)
    const cos = Math.cos(heading)

    function place(along: number, across: number): Vec {
        const a = along * size
        const b = (across + side * 5.2) * size
        return [x + a * cos - b * sin, y + a * sin + b * cos, 0]
    }

    function oval(center: number, length: number, width: number) {
        return face(
            Array.from({ length: 20 }, (_, index) => {
                const angle = (index / 20) * Math.PI * 2
                const taper = 1 + 0.18 * Math.cos(angle)
                return place(center + Math.cos(angle) * length, Math.sin(angle) * width * taper)
            })
        )
    }

    return `${oval(3.4, 5.6, 2.9)}${oval(-6.4, 2.6, 2.3)}`
}

export function rect(x: number, y: number, w: number, d: number, z: number) {
    return face([
        [x, y, z],
        [x + w, y, z],
        [x + w, y + d, z],
        [x, y + d, z]
    ])
}

export function row(x: number, to: number, y: number, z: number) {
    return line([
        [x, y, z],
        [to, y, z]
    ])
}
