import {
    CORAL,
    GOLD,
    HEIGHT,
    WIDTH,
    INK,
    IVORY,
    JADE,
    PINK
} from '@/core/components/blog/data/portrait-scene'
import { smooth } from '@/core/components/blog/utils/portrait/math'
import type { Pen } from '@/core/components/blog/utils/portrait/pen'

import type { Story } from './story'

const { PI, abs, atan2, ceil, cos, exp, floor, hypot, max, min, sin } = Math

const CENTER_Y = 190
const POINTS = 168
const FLOW = 0.55
const SLICES = 3
const SOFTEN = 7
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

export type Dose = {
    sky: number
    lines: number
    weight: number
    strength: number
    curl: number
    eyes: number
}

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

/**
 * @name createTrip
 * @description Draws the abstract layers of the psychedelic study: engraved strands that flow out of the head and curl into mirrored whirls, with an eye in the heart of each whirl at the highest dose.
 * @example const trip = createTrip(pen, irises, dose)
 * trip.drawField(art, sky, time, story)
 */
export function createTrip(pen: Pen, irises: HTMLCanvasElement[], dose: Dose) {
    const radii = headRadii()
    const xs = new Float32Array(POINTS + 1)
    const ys = new Float32Array(POINTS + 1)
    const hearts = VORTICES.map((vortex) => ({ ...vortex, cx: 0, cy: 0, twist: 0 }))
    let shown = pen.sheet()
    let next = pen.sheet()
    let empty = true
    let slice = 0
    let wind = 1
    let started = 0
    const lid = new Path2D('M-42 0 C-20 -27 20 -27 42 0 C20 25 -20 25 -42 0Z')

    function drift(t: number, { recording, tidy }: Story) {
        const target = (1 + 0.55 * recording) * (1 - 0.93 * tidy)
        wind += (target - wind) * (empty ? 1 : 0.09)
        for (const heart of hearts) {
            heart.cx = heart.x + 7 * sin(t * 0.31 + heart.phase)
            heart.cy = heart.y + 6 * cos(t * 0.27 + heart.phase)
            heart.twist = heart.spin * dose.curl * wind * (3.1 + 0.7 * sin(t * 0.43 + heart.phase))
        }
    }

    function trace(u: number, t: number) {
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
        pen.g.beginPath()
        curve(1)
        curve(-1)
    }

    function curve(side: 1 | -1) {
        pen.g.moveTo(xs[0] * side, ys[0])
        for (let i = 1; i < POINTS; i++)
            pen.g.quadraticCurveTo(
                xs[i] * side,
                ys[i],
                ((xs[i] + xs[i + 1]) / 2) * side,
                (ys[i] + ys[i + 1]) / 2
            )
        pen.g.lineTo(xs[POINTS] * side, ys[POINTS])
    }

    function drawStrand(k: number, t: number) {
        const flow = t * FLOW
        const whole = floor(flow)
        const u = (k + flow - whole) / (dose.lines + 1)
        const id = (((k - whole) % STRANDS.length) + STRANDS.length) % STRANDS.length
        const fade = min(1, u * 9) * min(1, (1 - u) * 4)
        const heavy = STRANDS[id] === GOLD
        trace(u, t)
        if (heavy) pen.stroke(INK, 6, 0.75 * fade)
        pen.stroke(
            STRANDS[id],
            heavy ? dose.weight : 1.2,
            (heavy ? 0.95 : 0.8) * dose.strength * fade
        )
    }

    function engraveSlice(sky: HTMLCanvasElement, story: Story) {
        pen.begin(next)
        if (slice === 0) {
            drift(started, story)
            pen.g.clearRect(-WIDTH / 2, 0, WIDTH, HEIGHT)
            pen.g.globalAlpha = dose.sky
            pen.blit(sky)
            pen.g.globalAlpha = 1
        }
        const size = ceil((dose.lines + 1) / SLICES)
        const top = dose.lines - slice * size
        for (let k = top; k > max(-1, top - size); k--) drawStrand(k, started)
        slice++
        if (slice < SLICES) return
        const previous = shown
        shown = next
        next = previous
        slice = 0
    }

    function drawField(art: HTMLCanvasElement, sky: HTMLCanvasElement, t: number, story: Story) {
        if (slice === 0) started = t
        if (empty) for (let i = 1; i < SLICES; i++) engraveSlice(sky, story)
        empty = false
        engraveSlice(sky, story)
        pen.begin(art)
        pen.blit(shown, true)
    }

    function drawEyes(t: number) {
        if (!dose.eyes) return
        for (const side of [-1, 1]) {
            for (const { cx, cy, reach, spin, phase } of hearts) {
                const open = min(1, smooth((sin(t * 0.6 + phase * 1.7) + 1) * 2.2))
                const size = reach / 115
                pen.g.save()
                pen.g.translate(cx * side, cy)
                pen.g.rotate(side * spin * 0.35)
                pen.g.scale(size, size)
                pen.g.scale(1, max(0.06, open))
                pen.paint(lid, INK, 17, dose.eyes, IVORY)
                pen.g.save()
                pen.g.clip(lid)
                pen.g.scale(1, 1 / max(0.06, open))
                pen.g.translate(-side * 6 + sin(t * 1.1 + phase) * 6, 0)
                pen.g.drawImage(irises[spin > 0 ? 1 : 0], -30, -30, 60, 60)
                pen.dot(0, 0, 8.4, INK)
                pen.dot(-5, -6, 3.2, IVORY)
                pen.g.restore()
                pen.paint(lid, GOLD, 4, dose.eyes)
                pen.g.restore()
            }
        }
    }

    return { drawField, drawEyes }
}
