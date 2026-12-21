import { CORAL, GOLD, INK, JADE, PINK } from '../../data/portrait-scene'
import { smooth } from './math'
import type { Story } from './story'

const { PI, abs, atan2, cos, exp, floor, hypot, max, min, sin } = Math

const CENTER_Y = 190
const POINTS = 120
const FLOW = 0.55
const LINES = 44
const CURL = 1.05
const WIND_SPEED = 1.5
const SOFTEN = 5
const OUTLINE = [
    [0, 22],
    [60, 29],
    [109, 56],
    [139, 93],
    [154, 135],
    [143, 179],
    [141, 215],
    [128, 267],
    [98, 306],
    [38, 351],
    [0, 362]
] as const

const VORTICES = [
    { x: 236, y: 44, reach: 74, spin: 1, phase: 0.4 },
    { x: 214, y: 292, reach: 84, spin: -1, phase: 2.2 },
    { x: 338, y: 336, reach: 62, spin: 1, phase: 4.1 },
    { x: 366, y: 62, reach: 58, spin: -1, phase: 5.3 }
] as const

const STRANDS = [
    CORAL,
    CORAL,
    GOLD,
    CORAL,
    CORAL,
    PINK,
    PINK,
    GOLD,
    PINK,
    JADE,
    JADE,
    GOLD,
    JADE,
    JADE
] as const

type Brush = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D

function headRadii() {
    const polar = OUTLINE.map(([x, y]) => ({
        angle: atan2(x, CENTER_Y - y),
        radius: hypot(x, y - CENTER_Y)
    }))
    const raw = Array.from({ length: POINTS + 1 }, (_, i) => {
        const angle = (i / POINTS) * PI
        const next = max(
            1,
            polar.findIndex((point) => point.angle >= angle - 0.0001)
        )
        const from = polar[next - 1]
        const to = polar[next]
        const progress = smooth((angle - from.angle) / (to.angle - from.angle))
        return from.radius + (to.radius - from.radius) * progress
    })
    return raw.map((_, i) => {
        let sum = 0
        for (let j = -SOFTEN; j <= SOFTEN; j++) sum += raw[POINTS - abs(POINTS - abs(i + j))]
        return sum / (2 * SOFTEN + 1)
    })
}

export type Field = { time: number } & Pick<Story, 'recording' | 'tidy'>

/**
 * @name createStrands
 * @description Draws the right half of the engraved strands that flow out of the head and curl into whirls, measured from the center of the art. Recording winds the whirls up and tidying combs them straight.
 * @example const drawStrands = createStrands()
 * drawStrands(context, { time: 4.2, recording: 0, tidy: 0 })
 */
export function createStrands() {
    const radii = headRadii()
    const xs = new Float32Array(POINTS + 1)
    const ys = new Float32Array(POINTS + 1)
    const hearts = VORTICES.map((vortex) => ({ ...vortex, cx: 0, cy: 0, twist: 0 }))
    let wind = 1
    let last = 0

    function drift({ time, recording, tidy }: Field) {
        const target = (1 + 0.55 * recording) * (1 - 0.93 * tidy)
        wind += (target - wind) * (last ? 1 - exp((last - time) * WIND_SPEED) : 1)
        last = time
        for (const heart of hearts) {
            heart.cx = heart.x + 7 * sin(time * 0.31 + heart.phase)
            heart.cy = heart.y + 6 * cos(time * 0.27 + heart.phase)
            heart.twist = heart.spin * CURL * wind * (3.1 + 0.7 * sin(time * 0.43 + heart.phase))
        }
    }

    function trace(g: Brush, u: number, t: number) {
        const spread = u ** 1.25
        const swell = 17 * min(1, u * 2.4)
        for (let i = 0; i <= POINTS; i++) {
            const a = (i / POINTS) * PI
            const r =
                radii[i] +
                4 +
                spread * 400 +
                swell * (sin(a * 7 - u * 9 + t * 0.4) + 0.6 * cos(a * 12 + u * 15 - t * 0.3))
            let x = sin(a) * r
            let y = CENTER_Y - cos(a) * r
            for (const { cx, cy, reach, twist } of hearts) {
                const dx = x - cx
                const dy = y - cy
                const near = (dx * dx + dy * dy) / (reach * reach)
                if (near > 9) continue
                const turn = twist * exp(-near)
                const c = cos(turn)
                const s = sin(turn)
                x = cx + dx * c - dy * s
                y = cy + dx * s + dy * c
            }
            xs[i] = x
            ys[i] = y
        }
        g.beginPath()
        g.moveTo(xs[0], ys[0])
        for (let i = 1; i < POINTS; i++)
            g.quadraticCurveTo(xs[i], ys[i], (xs[i] + xs[i + 1]) / 2, (ys[i] + ys[i + 1]) / 2)
        g.lineTo(xs[POINTS], ys[POINTS])
    }

    function drawStrand(g: Brush, k: number, t: number) {
        const flow = t * FLOW
        const whole = floor(flow)
        const u = (k + flow - whole) / (LINES + 1)
        const id = (((k - whole) % STRANDS.length) + STRANDS.length) % STRANDS.length
        const fade = min(1, u * 9) * min(1, (1 - u) * 4)
        const heavy = STRANDS[id] === GOLD
        trace(g, u, t)
        if (heavy) {
            g.strokeStyle = INK
            g.lineWidth = 6
            g.globalAlpha = 0.75 * fade
            g.stroke()
        }
        g.strokeStyle = STRANDS[id]
        g.lineWidth = heavy ? 2 : 1.2
        g.globalAlpha = (heavy ? 0.9 : 0.76) * fade
        g.stroke()
    }

    return function drawStrands(g: Brush, field: Field) {
        drift(field)
        g.lineCap = 'round'
        g.lineJoin = 'round'
        for (let k = LINES; k >= 0; k--) drawStrand(g, k, field.time)
        g.globalAlpha = 1
    }
}
