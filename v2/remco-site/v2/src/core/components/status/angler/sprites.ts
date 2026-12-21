import {
    CORAL,
    GOLD,
    INK,
    IVORY,
    JADE,
    PINK,
    WINE
} from '@/core/components/blog/data/portrait-scene'
import { TAU } from '@/core/components/blog/utils/portrait/math'
import type { Pen } from '@/core/components/blog/utils/portrait/pen'

import { EYE } from './shape'

const { cos, sin } = Math

const FOUR =
    'M8 -34 Q-6 -8 -27 8 Q-31 14 -25 18 L5 18 Q6 28 2 37 Q11 33 20 37 Q16 27 17 18 Q25 19 30 14 Q25 6 17 7 Q15 -14 21 -37 Q14 -32 8 -34Z M5 -13 Q4 -2 5 7 L-12 7 Q-1 -2 5 -13Z'
const ZERO =
    'M0 -37 C17 -33 24 -15 24 0 C24 16 17 33 0 38 C-17 33 -24 16 -24 0 C-24 -15 -17 -33 0 -37Z M0 -23 Q17 0 0 24 Q-17 0 0 -23Z'
const SHEET = 'M-20 -27 H9 L20 -16 V27 H-20Z'
const RINGS = 15

type Sprite = { image: HTMLCanvasElement; size: number }

function ring(index: number) {
    const path = new Path2D()
    for (let k = 0; k <= 90; k++) {
        const a = (TAU * k) / 90
        const wave = 1 + 0.045 * cos(a * 12 + index)
        path.lineTo(cos(a) * 176 * wave, sin(a) * 92 * wave)
    }
    return path
}

function lidLines(side: number, rows: number[]) {
    const { r } = EYE
    const path = new Path2D()
    for (const row of rows) {
        path.moveTo(-r, -side * 5 - row * 5)
        path.quadraticCurveTo(0, 7 - row * 5, r, side * 5 - row * 5)
    }
    return path
}

/**
 * @name createSprites
 * @description Draws the moving parts of the anglerfish whose shape never changes once, so a frame only has to place them.
 * @example const { iris, place } = createSprites(pen)
 * place(iris)
 */
export function createSprites(pen: Pen) {
    const { arc, dot, line, segment } = pen

    function sprite(size: number, draw: () => void): Sprite {
        const image = pen.sheet(size, size)
        pen.begin(image)
        pen.g.translate(0, size / 2)
        draw()
        return { image, size }
    }

    function place({ image, size }: Sprite) {
        pen.g.drawImage(image, -size / 2, -size / 2, size, size)
    }

    function digit(outline: string) {
        const shape = new Path2D(outline)
        const { g } = pen
        g.strokeStyle = INK
        g.lineWidth = 7
        g.stroke(shape)
        g.fillStyle = IVORY
        g.fill(shape, 'evenodd')
        g.save()
        g.clip(shape, 'evenodd')
        for (let k = 0; k < 13; k++) {
            const low = 40 - k * 4.2
            line(
                `M-34 ${low - 5} Q-14 ${low + 5} 0 ${low} T34 ${low - 5}`,
                k % 3 ? CORAL : WINE,
                2.1 - k * 0.13,
                0.9 - k * 0.04
            )
        }
        g.restore()
        g.strokeStyle = GOLD
        g.lineWidth = 1.7
        g.stroke(shape)
    }

    const iris = sprite(48, () => {
        arc(0, 0, 19, INK, 2.5, 1, JADE)
        for (let i = 0; i < 34; i++) {
            const a = (TAU * i) / 34
            const end = i % 2 ? 18 : 15
            segment(
                cos(a) * 9,
                sin(a) * 9,
                cos(a) * end,
                sin(a) * end,
                i % 2 ? INK : GOLD,
                1.3,
                0.85
            )
        }
        arc(0, 0, 9.5, GOLD, 1.3, 1, INK)
        dot(-4, -5, 3.2, IVORY)
        dot(4, 4, 1.4, JADE)
    })

    const paper = sprite(80, () => {
        line(SHEET, INK, 5)
        line(SHEET, GOLD, 2, 1, IVORY)
        line('M9 -27 V-16 H20Z', GOLD, 1.4, 1, CORAL)
        line('M-13 -17 H2', INK, 3)
        line('M-13 -7 H13M-13 -1 H13M-13 5 H7', WINE, 1.5, 0.8)
        line('M-13 13 H3', CORAL, 2.6)
        arc(0, -27, 3.2, GOLD, 1.5, 1, INK)
    })

    const four = sprite(100, () => digit(FOUR))
    const zero = sprite(100, () => digit(ZERO))

    return {
        place,
        iris,
        paper,
        digits: [
            { image: four, x: -49, y: 287, tilt: -0.08 },
            { image: zero, x: 0, y: 283, tilt: 0 },
            { image: four, x: 49, y: 287, tilt: 0.08 }
        ],
        rings: Array.from({ length: RINGS }, (_, index) => ring(index)),
        lids: [-1, 1].map((side) => [
            { path: lidLines(side, [1, 3, 5]), color: CORAL },
            { path: lidLines(side, [2, 4]), color: PINK }
        ])
    }
}
