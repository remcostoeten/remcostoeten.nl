import { IVORY, WINE } from '../../data/portrait-scene'
import { createRandom, TAU } from '../portrait/math'
import type { Pen } from '../portrait/pen'

const { cos, sin } = Math

type Rosette = {
    cx: number
    cy: number
    inner: number
    outer: number
    colors: readonly [string, string, string]
    seed: number
    petals?: number
    clip?: Path2D
}

/**
 * @name rosette
 * @description Draws the guilloche backdrop every plate sits on: rays, interlaced rings and a beaded circle, faint enough to stay behind the subject.
 * @example rosette(pen, { cx: 0, cy: 188, inner: 150, outer: 390, colors: [GOLD, CORAL, JADE], seed: 4 })
 */
export function rosette(pen: Pen, options: Rosette) {
    const { cx, cy, inner, outer, seed, petals = 16 } = options
    const [main, accent, cool] = options.colors
    const random = createRandom(seed)
    const g = pen.g
    g.save()
    if (options.clip) g.clip(options.clip)
    g.translate(cx, cy)
    pen.glow(0, 0, outer * 0.9, accent, 0.12)
    pen.glow(0, 0, inner * 1.1, cool, 0.08)
    for (let i = 0; i < 420; i++) {
        const a = (TAU * i) / 420
        const from = inner + 18 * sin(petals * a) + random() * 16
        const to = inner + 60 + random() * (outer - inner - 60)
        pen.segment(
            cos(a) * from,
            sin(a) * from,
            cos(a) * to,
            sin(a) * to,
            i % 5 ? main : accent,
            i % 7 ? 0.45 : 1.3,
            0.06 + random() * 0.18
        )
    }
    for (let k = 0; k < 22; k++) {
        g.beginPath()
        for (let i = 0; i <= 960; i++) {
            const a = (TAU * i) / 960
            const r =
                inner +
                12 +
                k * 2.8 +
                (10 + k * 0.7) * cos(a * petals + 0.09 * k) +
                5 * sin(2 * petals * a + 0.2 * k)
            g.lineTo(r * cos(a), r * sin(a))
        }
        pen.stroke(
            k % 6 === 0 ? main : k < 11 ? accent : cool,
            k % 7 === 0 ? 1.2 : 0.6,
            0.36 - k * 0.01
        )
    }
    for (const r of [inner - 6, inner - 2, inner + 92, inner + 96, inner + 150]) {
        pen.arc(0, 0, r, main, 0.6, 0.32)
    }
    for (let j = 0; j < 120; j++) {
        const a = (j * TAU) / 120
        pen.dot(cos(a) * (inner + 120), sin(a) * (inner + 120), 1.1, j % 3 ? main : cool, 0.5)
    }
    g.restore()
}

/**
 * @name speckle
 * @description Fills a sheet with paper grain: faint light flecks and darker fibres, the same on every visit.
 * @example speckle(pen, 7)
 */
export function speckle(pen: Pen, seed: number) {
    const random = createRandom(seed)
    for (let i = 0; i < 2600; i++) {
        const x = (random() - 0.5) * 800
        const y = random() * 500
        pen.dot(x, y, 0.25 + random() * 0.45, i % 9 ? IVORY : WINE, 0.04 + random() * 0.05)
    }
}
