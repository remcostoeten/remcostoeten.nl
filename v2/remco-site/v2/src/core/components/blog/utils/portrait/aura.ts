import { CORAL, GOLD, JADE, PINK, RING } from '../../data/portrait-scene'
import { TAU } from './math'
import type { Pen } from './pen'
import type { Scene } from './scene'

const { PI, ceil, cos, sin } = Math

const SPARKS = [JADE, PINK, GOLD, GOLD]
const SPARK_COLORS = [JADE, PINK, GOLD]
const LEVELS = 5

/**
 * @name createAura
 * @description Draws the 150 sparks that leave the head, one per small tool, and the files that stream along both ribbons.
 * @example const aura = createAura(scene, pen)
 * aura.drawRadiance(time, 0.4)
 */
export function createAura(scene: Scene, pen: Pen) {
    const { arc, glow, star, stroke } = pen

    function spark(t: number, power: number, color: string, level: number) {
        const reach = 5 + power * 13
        pen.g.beginPath()
        for (let i = 0; i < 150; i++) {
            if (SPARKS[i % 4] !== color) continue
            const u = (t * 0.15 + i * 0.38196) % 1
            if (ceil(sin(u * PI) * LEVELS) !== level) continue
            const a = (TAU * i) / 150 + t * 0.027
            const r = 163 + u * 196
            const x = r * cos(a)
            const y = r * sin(a)
            pen.g.moveTo(x, y)
            pen.g.lineTo(x + cos(a) * reach, y + sin(a) * reach)
            pen.g.rect(x - 0.7, y - 0.7, 1.4, 1.4)
            if (i % 7) continue
            pen.g.moveTo(x - 3.2, y)
            pen.g.lineTo(x + 3.2, y)
            pen.g.moveTo(x, y - 4.3)
            pen.g.lineTo(x, y + 4.3)
        }
        stroke(color, 1, (0.85 * level) / LEVELS)
    }

    function drawRadiance(t: number, power: number) {
        pen.g.save()
        pen.g.globalCompositeOperation = 'lighter'
        pen.g.translate(scene.focusX * 7, 201 + scene.focusY * 6)
        for (const color of SPARK_COLORS)
            for (let level = 1; level <= LEVELS; level++) spark(t, power, color, level)
        pen.g.rotate(0.034 * t + scene.focusX * 0.12)
        pen.g.lineCap = 'butt'
        for (let j = 0; j < 4; j += 2) {
            const r = 160 + 18 * j + 3.4 * cos(t + j)
            pen.g.beginPath()
            pen.g.arc(0, 0, r, 0, TAU)
            pen.g.setLineDash([2.6, 2.4 + j * 1.4])
            pen.g.lineDashOffset = t * (j ? -11 : 13)
            stroke(j ? GOLD : JADE, 1.6, 0.78)
        }
        pen.g.setLineDash([])
        pen.g.lineCap = 'round'
        for (let i = 0; i < 24; i++) {
            const a = (TAU * i) / 24
            const amount = 0.45 + 0.45 * sin(a * 8 - t * 2.35)
            const r = 181 + 9 * cos(t + a * 6)
            glow(
                r * cos(a),
                r * sin(a),
                25 + 20 * power,
                i % 2 ? PINK : CORAL,
                amount * (0.38 + power * 0.52)
            )
            star(r * cos(a), r * sin(a), amount * 5 + 1, GOLD, 0.92)
        }
        const beat = t - scene.boost
        if (beat >= 0 && beat < 1.2) {
            for (let i = 0; i < 3; i++)
                arc(
                    0,
                    0,
                    75 + beat * 225 + i * 8,
                    i === 1 ? JADE : GOLD,
                    i === 1 ? 2 : 0.9,
                    (1 - beat / 1.2) * 0.85
                )
        }
        pen.g.restore()
    }

    function drawStreams(t: number, index: number, age: number) {
        for (let j = 0; j < 2; j++) {
            const s = j ? 1 : -1
            const amount = index === RING && age > 1.4 ? 1 : 0.62
            for (let k = 0; k < 19; k++) {
                const f = (k / 19 + t * 0.186) % 1
                const u = f * 260
                const y = 241 - 54 * sin(u * 0.011) + 0.00059 * u * u + sin(f * 13 + t * 2 + k) * 6
                const c = j ? JADE : CORAL
                pen.g.fillStyle = k % 3 ? c : GOLD
                pen.g.globalAlpha = sin(f * PI) * amount
                const size = k % 5 ? 2.5 : 5
                pen.g.fillRect(s * (120 + u), y, size, size)
                if (k % 5 === 0) glow(s * (120 + u), y, 14, c, 0.68)
            }
            pen.g.globalAlpha = 1
        }
    }

    return { drawRadiance, drawStreams }
}
