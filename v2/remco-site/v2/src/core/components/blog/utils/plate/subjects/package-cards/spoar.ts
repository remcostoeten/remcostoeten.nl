import { CORAL, GOLD, INK, IVORY, JADE } from '../../../../data/portrait-scene'
import { clamp, smooth, TAU } from '../../../portrait/math'
import type { Pen } from '../../../portrait/pen'
import type { Design, Frame } from '../../design'
import { backing, cylinder, flat, hatch, rings } from '../../engrave'
import { hashed } from '../../shapes'
import { card, plaque, sprite, stamp } from './shared'

const { abs, floor, min, round, sin } = Math

const BASE = 420
const STEP = 76
const RADIUS = 27
const RY = 9
const TALLEST = 250
const DAY_SECONDS = 5
const HIT_SECONDS = 1
const FALL_SECONDS = 0.8
const DAYS = 7
const BOX = { width: 70, height: TALLEST + 30 }

function peak(day: number) {
    return 90 + 130 * clamp(0.5 + 0.3 * sin(day * 1.3) + (hashed(day) - 0.5) * 0.7)
}

function column(pen: Pen, color: string) {
    const body = new Path2D()
    body.rect(-RADIUS, 0, RADIUS * 2, TALLEST)
    backing(pen, body)
    hatch(pen, {
        clip: body,
        left: -RADIUS,
        top: 0,
        right: RADIUS,
        bottom: TALLEST,
        spacing: 6.4,
        width: 4.4,
        color,
        lift: (x) => RY * Math.sqrt(Math.max(0, 1 - (x / RADIUS) ** 2)),
        shade: cylinder(0, RADIUS, 0.2)
    })
    for (const x of [-RADIUS, RADIUS]) pen.segment(x, 0, x, TALLEST, color, 2.2, 0.9)
}

function lid(pen: Pen, color: string) {
    const face = new Path2D()
    face.ellipse(0, RY + 2, RADIUS, RY, 0, 0, TAU)
    backing(pen, face)
    rings(pen, {
        clip: face,
        cx: 0,
        cy: RY + 2,
        from: 2,
        to: RADIUS,
        spacing: 5,
        width: 2.6,
        color,
        squash: RY / RADIUS,
        shade: flat(0.75)
    })
    pen.paint(face, IVORY, 2, 0.85)
}

/**
 * @name createDesign
 * @description The Spoar card plate: a week of engraved columns. Pageviews drop into today's column until the week moves on a day, and a click sends a burst.
 * @example await mountPlate(canvas, font, createDesign(), signal)
 */
export function createDesign(): Design {
    const sprites: Record<string, HTMLCanvasElement> = {}
    let burst: number[] = []
    let extra = 0

    function parts(pen: Pen) {
        for (const [name, color] of [
            ['past', GOLD],
            ['today', CORAL]
        ]) {
            sprites[name] = sprite(pen, BOX.width, BOX.height, () => column(pen, color))
            sprites[`${name}-lid`] = sprite(pen, BOX.width, 30, () => lid(pen, color))
        }
    }

    function backdrop(pen: Pen) {
        card(pen, [GOLD, CORAL, JADE], 2207)
        pen.g.save()
        pen.g.setLineDash([4, 8])
        for (let y = BASE - 70; y >= BASE - 210; y -= 70) {
            pen.segment(-262, y, 262, y, GOLD, 1.6, 0.35)
        }
        pen.g.restore()
        pen.segment(-262, BASE + RY, 262, BASE + RY, IVORY, 2.4, 0.8)
    }

    function live({ pen, time, pointer }: Frame) {
        const day = floor(time / DAY_SECONDS)
        const into = time - day * DAY_SECONDS
        const slide = 1 - smooth(into / 0.6)
        const hits = min(4, floor(into / HIT_SECONDS))
        const grown = hits ? hits - 1 + smooth((into - hits * HIT_SECONDS) / 0.3) : 0
        const tops: [number, number][] = []
        burst = burst.filter((start) => time - start < FALL_SECONDS)
        for (let i = -1; i < DAYS; i++) {
            const current = i === DAYS - 1
            const x = (i - (DAYS - 1) / 2) * STEP + slide * STEP
            const share = current ? 0.3 + grown * 0.175 : 1
            const height = peak(day + i) * share
            const alpha = i < 0 ? slide : 1
            const top = BASE - height
            const name = current ? 'today' : 'past'
            pen.g.save()
            pen.g.globalAlpha *= alpha
            pen.g.beginPath()
            pen.g.rect(x - RADIUS - 4, top, RADIUS * 2 + 8, height + RY + 2)
            pen.g.clip()
            stamp(pen, sprites[name], x, top, BOX.width, BOX.height)
            pen.g.restore()
            pen.g.save()
            pen.g.globalAlpha *= alpha
            stamp(pen, sprites[`${name}-lid`], x, top - RY - 2, BOX.width, 30)
            pen.g.restore()
            if (i >= 0) tops.push([x, top - 26])
        }
        pen.g.beginPath()
        for (const [x, y] of tops) pen.g.lineTo(x, y)
        pen.stroke(INK, 8, 0.8)
        pen.stroke(JADE, 3.4, 0.95)
        for (const [x, y] of tops) {
            const near = pointer.active && abs(pointer.x - x) < STEP / 2
            pen.arc(x, y, near ? 9 : 5.5, JADE, 2.4, 1, near ? JADE : INK)
        }
        const [endX, endY] = tops[tops.length - 1]
        const falls = [day * DAY_SECONDS + (floor(into / HIT_SECONDS) + 1) * HIT_SECONDS, ...burst]
        falls.forEach((end, index) => {
            const start = index ? end : end - FALL_SECONDS
            const progress = (time - start) / FALL_SECONDS
            if (progress < 0 || progress > 1 || (!index && into > 4)) return
            const y = 110 + (endY - 110) * progress * progress
            pen.g.globalCompositeOperation = 'lighter'
            pen.glow(endX, y, 26, JADE, 0.7)
            pen.g.globalCompositeOperation = 'source-over'
            pen.dot(endX, y, 6, IVORY)
        })
        const views = 1284 + day * 4 + hits + extra
        plaque(pen, `${round(views).toLocaleString('en')} views`, -96, 82, 24, GOLD)
    }

    function act(time: number) {
        for (let i = 0; i < 5; i++) burst.push(time + i * 0.12)
        burst = burst.slice(-20)
        extra += 5
    }

    return { seed: 2207, glow: GOLD, start: 14, steps: [parts, backdrop], live, act }
}
