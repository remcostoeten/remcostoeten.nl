import { CORAL, GOLD, INK, IVORY, JADE, PINK } from '../../data/portrait-scene'
import { clamp, createRandom, smooth, TAU } from './math'
import type { Pen } from './pen'
import { CLUTTERED, KUIZER, type Story, SWEEP_SECONDS, SWEEP_START } from './story'

const { PI, asin, atan2, cos, floor, hypot, min, sin } = Math

const CENTER_Y = 190
const ORBIT = { x: 226, y: 152 }
const SWEEP_FROM = (-150 * PI) / 180
const SWEEP_TURN = (330 * PI) / 180
const SWALLOW_SECONDS = 0.75
const MOON = { outer: 40, inner: 29, offset: 12.7, outerTip: 0.44, innerTip: 0.627 }
const CONTOURS = 8
const TAIL_STEPS = 14
const CRUMBS = 26
const MOON_SIZE = 1.28
const MARGIN = 4
const FRAME = { x: 200, top: 34, bottom: 352, arm: 34 }

const JUNK = [
    'node_modules',
    '.next',
    'target',
    'cache',
    'dist',
    '__pycache__',
    '.turbo',
    'logs',
    'trash',
    'node_modules',
    'old.iso',
    'tmp'
]

type Scrap = {
    label: string
    x: number
    y: number
    tilt: number
    color: string
    born: number
    caught: number
    half: number
    height: number
}

function sweepMoment(bearing: number) {
    const share = clamp((bearing - SWEEP_FROM) / SWEEP_TURN)
    return SWEEP_START + SWEEP_SECONDS * (0.5 - sin(asin(1 - 2 * share) / 3))
}

function ribbonDistance(x: number, y: number) {
    const u = x - 115
    return y - (211 - 95 * sin(u * 0.0109) + 0.00034 * u * u)
}

function roomFor(x: number, y: number) {
    const distance = ribbonDistance(x, y)
    return distance < -50 || distance > 64
}

function scatter(): Scrap[] {
    const random = createRandom(88)
    const total = JUNK.length + CRUMBS
    const scraps: Scrap[] = []
    for (let i = 0; i < total; i++) {
        const tag = i % 3 === 1 ? (i - 1) / 3 : -1
        const label = JUNK[tag] ?? ''
        const side = (label ? tag : floor(i / 2)) % 2 ? -1 : 1
        const half = label.length * 2.75
        const size = 4 + random() * 5
        let best = { x: side * 300, y: 300, space: -1 }
        for (let attempt = 0; attempt < 60; attempt++) {
            const reach = 172 + half + random() * (212 - 2 * half)
            const y = 46 + random() * 300
            if (!roomFor(reach - half, y) || !roomFor(reach + half, y)) continue
            const x = side * reach
            const space = min(
                400,
                ...scraps.map((other) => hypot((other.x - x) * (label ? 0.5 : 0.8), other.y - y))
            )
            if (space > best.space) best = { x, y, space }
        }
        scraps.push({
            label,
            x: best.x,
            y: best.y,
            tilt: (random() - 0.5) * (label ? 0.6 : 1.2),
            half: label ? half + 6 : size,
            height: label ? 7.5 : size,
            color: [GOLD, CORAL, PINK, JADE][i % 4],
            born: 1 + (i / total) * (CLUTTERED - 4),
            caught: sweepMoment(atan2(best.x, CENTER_Y - best.y))
        })
    }
    return scraps
}

/**
 * @name createTools
 * @description Draws the two tools that take over the portrait: the viewfinder of Remcorder, and the clutter that gathers until the crescent of Kuizer sweeps around the head and swallows it.
 * @example const tools = createTools(pen)
 * tools.drawClutter(time, story)
 */
export function createTools(pen: Pen) {
    const scraps = scatter().map((scrap) => ({ ...scrap, print: printScrap(scrap) }))
    const moon = new Path2D()
    moon.arc(0, 0, MOON.outer, MOON.outerTip, TAU - MOON.outerTip)
    moon.arc(MOON.offset, 0, MOON.inner, TAU - MOON.innerTip, MOON.innerTip, true)
    moon.closePath()

    function sweepAngle(age: number) {
        return SWEEP_FROM + SWEEP_TURN * smooth((age - SWEEP_START) / SWEEP_SECONDS)
    }

    function printScrap({ label, half, height, color }: Scrap) {
        const print = pen.sheet(2 * half + 2 * MARGIN, 2 * height + 2 * MARGIN)
        pen.begin(print)
        pen.g.translate(0, height + MARGIN)
        pen.g.beginPath()
        pen.g.roundRect(-half, -height, 2 * half, 2 * height, 2.5)
        pen.g.fillStyle = INK
        pen.g.fill()
        pen.stroke(INK, 4.5)
        pen.stroke(color, 1.4, 0.95)
        if (label) pen.lettering(label, 0, 0.6, 8.8, IVORY)
        for (let i = label ? 4 : 1; i < 4; i++) {
            const y = -height + (i * height) / 2
            pen.segment(-half + 1.5, y, half - 1.5, y, color, 0.8, 0.75)
        }
        return print
    }

    function drawClutter(t: number, { moment, index, age }: Story) {
        const sweeping = index === KUIZER
        const angle = sweepAngle(age)
        const mouthX = sin(angle) * ORBIT.x
        const mouthY = CENTER_Y - cos(angle) * ORBIT.y
        for (let i = 0; i < scraps.length; i++) {
            const scrap = scraps[i]
            const grown = smooth((moment - scrap.born) / 0.5)
            const pulled = sweeping ? clamp((age - scrap.caught) / SWALLOW_SECONDS) : 0
            if (!grown || pulled >= 1) continue
            const pull = pulled * pulled
            const swing = sin(pull * PI) * 26
            const size = grown * (1 - pull * 0.8)
            const x = scrap.x + 5 * sin(t * 0.5 + i)
            const y = scrap.y + 5 * cos(t * 0.43 + i * 1.7)
            pen.g.save()
            pen.g.translate(
                x + (mouthX - x) * pull + cos(angle) * swing,
                y + (mouthY - y) * pull + sin(angle) * swing
            )
            pen.g.rotate(scrap.tilt + 0.12 * sin(t * 0.7 + i * 2) + pull * 5)
            pen.g.scale(size, size)
            const width = scrap.print.width / pen.density
            const height = scrap.print.height / pen.density
            pen.g.drawImage(scrap.print, -width / 2, -height / 2, width, height)
            pen.g.restore()
        }
    }

    function drawTail(angle: number, strength: number) {
        for (let lane = 0; lane < 7; lane++) {
            const spread = (lane - 3) * 10.5
            const color = [PINK, CORAL, GOLD, IVORY, GOLD, CORAL, JADE][lane]
            for (let i = 0; i < TAIL_STEPS; i++) {
                const from = angle - 0.1 - i * 0.1
                if (from < SWEEP_FROM) break
                pen.g.beginPath()
                pen.g.ellipse(
                    0,
                    CENTER_Y,
                    ORBIT.x + spread,
                    ORBIT.y + spread,
                    0,
                    from - 0.11 - PI / 2,
                    from - PI / 2
                )
                const fade = 1 - i / TAIL_STEPS
                pen.stroke(INK, 7 * fade, 0.7 * fade)
                pen.stroke(color, 3.6 * fade, strength * fade)
            }
        }
    }

    function drawCrescent(t: number, { index, age }: Story) {
        if (index !== KUIZER) return
        const progress = (age - SWEEP_START) / SWEEP_SECONDS
        if (progress <= 0 || progress >= 1) return
        const angle = sweepAngle(age)
        drawTail(angle, 0.9)
        pen.g.save()
        pen.g.translate(sin(angle) * ORBIT.x, CENTER_Y - cos(angle) * ORBIT.y)
        pen.g.rotate(atan2(sin(angle) * ORBIT.y, cos(angle) * ORBIT.x) + 0.16 * sin(t * 9))
        pen.g.scale(MOON_SIZE, MOON_SIZE)
        pen.glow(0, 0, 78, CORAL, 0.55)
        pen.paint(moon, INK, 7, 1, INK)
        pen.g.save()
        pen.g.clip(moon)
        for (let i = 0; i < CONTOURS; i++) {
            const share = i / (CONTOURS - 1)
            pen.arc(
                MOON.offset * share,
                0,
                MOON.outer + (MOON.inner - MOON.outer) * share,
                i < 3 ? GOLD : i < 6 ? CORAL : PINK,
                i % 3 ? 1.5 : 2.4,
                0.95
            )
        }
        pen.g.restore()
        pen.paint(moon, GOLD, 2, 1)
        pen.g.restore()
    }

    function drawViewfinder(t: number, { recording }: Story) {
        if (!recording) return
        const gap = (1 - recording) * 26
        const x = FRAME.x + gap
        pen.g.save()
        pen.g.globalAlpha = recording
        for (const side of [-1, 1]) {
            for (const down of [1, -1]) {
                const y = down > 0 ? FRAME.top - gap : FRAME.bottom + gap
                pen.g.beginPath()
                pen.g.moveTo(side * (x - FRAME.arm), y)
                pen.g.lineTo(side * x, y)
                pen.g.lineTo(side * x, y + down * FRAME.arm)
                pen.stroke(INK, 8)
                pen.stroke(GOLD, 3)
                pen.g.beginPath()
                pen.g.moveTo(side * (x - FRAME.arm), y + down * 5)
                pen.g.lineTo(side * (x - 5), y + down * 5)
                pen.g.lineTo(side * (x - 5), y + down * FRAME.arm)
                pen.stroke(CORAL, 1.1, 0.9)
            }
        }
        const beat = 0.55 + 0.45 * cos(t * 4.4)
        pen.g.beginPath()
        pen.g.roundRect(-x + 12, FRAME.top + 13, 50, 18, 4)
        pen.g.fillStyle = INK
        pen.g.fill()
        pen.stroke(GOLD, 1.2, 0.9)
        pen.glow(-x + 22, FRAME.top + 22, 13, CORAL, 0.8 * beat)
        pen.dot(-x + 22, FRAME.top + 22, 3.8, CORAL, 0.45 + 0.55 * beat)
        pen.lettering('REC', -x + 43, FRAME.top + 22.7, 11.5, IVORY)
        pen.g.restore()
    }

    return { drawClutter, drawCrescent, drawViewfinder }
}
