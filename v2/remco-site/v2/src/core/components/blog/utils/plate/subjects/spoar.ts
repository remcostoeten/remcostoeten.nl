import { CORAL, GOLD, INK, IVORY, JADE, WINE } from '../../../data/portrait-scene'
import { clamp, TAU } from '../../portrait/math'
import type { Pen } from '../../portrait/pen'
import type { Design, Frame } from '../design'
import { backing, hatch, rings, sphere } from '../engrave'
import { rosette } from '../ornament'
import { hashed, polygon } from '../shapes'

const { abs, exp, floor, min, sin } = Math

const HORIZON = 214
const GAUGE = 150
const DROP = 166
const CHART = { left: -262, right: 262, top: 66, bottom: 150, step: 22 }
const DAY_SECONDS = 2.2
const EVENT_SECONDS = 0.55
const CLIMB_SECONDS = 1.8

function ridge(x: number) {
    const spread = 0.3 + 0.7 * clamp(abs(x) / 250)
    const swell =
        0.5 + 0.3 * sin(x * 0.021 + 1.2) + 0.2 * sin(x * 0.057 + 0.4) + 0.08 * sin(x * 0.13)
    return HORIZON - spread * swell * 62
}

function hills() {
    const path = new Path2D()
    path.moveTo(-400, HORIZON + 1)
    for (let x = -400; x <= 400; x += 4) path.lineTo(x, ridge(x))
    path.lineTo(400, HORIZON + 1)
    path.closePath()
    return path
}

function sky() {
    const path = new Path2D()
    path.rect(-400, 0, 800, HORIZON)
    return path
}

function backdrop(pen: Pen) {
    rosette(pen, {
        cx: 0,
        cy: HORIZON,
        inner: 96,
        outer: 400,
        colors: [GOLD, CORAL, WINE],
        seed: 9134,
        petals: 20,
        clip: sky()
    })
    const sun = new Path2D()
    sun.arc(0, HORIZON, 72, Math.PI, TAU)
    sun.closePath()
    backing(pen, sun)
    rings(pen, {
        clip: sun,
        cx: 0,
        cy: HORIZON,
        from: 3,
        to: 72,
        spacing: 3,
        width: 1.9,
        color: CORAL,
        shade: sphere(0, HORIZON, 72, 0.35)
    })
    pen.paint(sun, GOLD, 1, 0.8)
}

function land(pen: Pen) {
    const range = hills()
    backing(pen, range)
    hatch(pen, {
        clip: range,
        left: -400,
        top: HORIZON - 70,
        right: 400,
        bottom: HORIZON,
        spacing: 3,
        width: 2,
        color: GOLD,
        wobble: 0.4,
        shade: (x, y) => {
            const slope = (ridge(x + 2) - ridge(x - 2)) / 4
            const depth = clamp((y - ridge(x)) / 46)
            return clamp(0.42 - slope * 1.6) * (1 - 0.55 * depth)
        }
    })
    pen.g.beginPath()
    for (let x = -400; x <= 400; x += 4) pen.g.lineTo(x, ridge(x))
    pen.stroke(IVORY, 1.1, 0.8)

    const ground = new Path2D()
    ground.rect(-400, HORIZON, 800, 300)
    backing(pen, ground)
    for (let k = 1; k < 44; k++) {
        const y = HORIZON + 0.55 * k ** 1.55
        pen.segment(-400, y, 400, y, k % 6 ? GOLD : CORAL, 0.35 + k * 0.035, 0.16 + k * 0.009)
    }
    for (let k = -14; k <= 14; k++) {
        if (abs(k) < 2) continue
        pen.segment(k * 4, HORIZON, k * 70, 520, GOLD, 0.5, 0.13)
    }
    pen.segment(-400, HORIZON, 400, HORIZON, IVORY, 1, 0.75)
}

function railX(z: number, side: number) {
    return (side * GAUGE) / z
}

function railY(z: number) {
    return HORIZON + DROP / z
}

function track(pen: Pen) {
    for (let n = 0, z = 0.86; z < 40; n++, z *= 1.2) {
        const y = railY(z)
        const reach = (GAUGE * 1.38) / z
        const thick = 10 / z
        const slab = polygon([
            -reach,
            y - thick / 2,
            reach,
            y - thick / 2,
            reach * 0.97,
            y + thick / 2,
            -reach * 0.97,
            y + thick / 2
        ])
        backing(pen, slab)
        if (z < 4) {
            hatch(pen, {
                clip: slab,
                left: -reach,
                top: y - thick,
                right: reach,
                bottom: y + thick,
                spacing: 2.2,
                width: 1.4,
                color: n % 5 ? GOLD : CORAL,
                shade: (x) => 0.3 + 0.5 * clamp(1 - abs(x) / reach)
            })
        } else pen.paint(slab, GOLD, 0, 0.5, GOLD)
    }
    for (const side of [-1, 1]) {
        const rail = polygon([
            railX(0.8, side) - 5 * side,
            railY(0.8),
            railX(0.8, side) + 5 * side,
            railY(0.8),
            railX(60, side),
            railY(60),
            railX(60, side),
            railY(60)
        ])
        backing(pen, rail)
        pen.paint(rail, GOLD, 0.6, 0.9, GOLD)
        pen.segment(
            railX(0.8, side) - 2 * side,
            railY(0.8),
            railX(60, side),
            railY(60),
            IVORY,
            1,
            0.85
        )
    }
}

function value(day: number) {
    return clamp(
        0.42 + 0.2 * sin(day * 0.7) + 0.14 * sin(day * 1.9 + 1) + 0.18 * (hashed(day) - 0.5)
    )
}

function chart(pen: Pen, time: number, lift: number, pointerX: number | null) {
    const days = time / DAY_SECONDS
    const first = floor(days)
    const shift = days - first
    const count = floor((CHART.right - CHART.left) / CHART.step) + 2
    const points: number[] = []
    for (let i = 0; i < count; i++) {
        const day = first + i
        const x = CHART.right - (count - 1 - i + shift) * CHART.step
        const bump = i === count - 1 ? lift : 0
        const y = CHART.bottom - (CHART.bottom - CHART.top) * clamp(value(day) + bump)
        points.push(x, y)
    }
    const g = pen.g
    g.save()
    g.beginPath()
    g.rect(CHART.left, 0, CHART.right - CHART.left, HORIZON)
    g.clip()
    for (let i = 0; i < points.length; i += 2) {
        pen.segment(points[i], points[i + 1] + 4, points[i], CHART.bottom + 8, GOLD, 0.7, 0.28)
    }
    g.beginPath()
    for (let i = 0; i < points.length; i += 2) g.lineTo(points[i], points[i + 1])
    pen.stroke(INK, 4, 0.8)
    pen.stroke(CORAL, 1.5, 0.95)
    let focus = -1
    if (pointerX !== null) {
        let best = Infinity
        for (let i = 0; i < points.length; i += 2) {
            const d = abs(points[i] - pointerX)
            if (d < best) {
                best = d
                focus = i
            }
        }
    }
    for (let i = 0; i < points.length; i += 2) {
        const newest = i === points.length - 2
        pen.dot(points[i], points[i + 1], newest ? 3 : 1.8, newest ? JADE : IVORY, 0.95)
    }
    if (focus >= 0) {
        pen.segment(points[focus], CHART.top - 8, points[focus], CHART.bottom + 8, JADE, 1, 0.7)
        pen.arc(points[focus], points[focus + 1], 5, JADE, 1.4, 1, INK)
    }
    g.restore()
}

function travelers(pen: Pen, time: number, extra: readonly number[]) {
    let lift = 0
    const g = pen.g
    g.globalCompositeOperation = 'lighter'
    const latest = floor(time / EVENT_SECONDS)
    const starts: number[] = []
    for (let k = latest - 5; k <= latest; k++) starts.push(k * EVENT_SECONDS + hashed(k) * 0.3)
    starts.push(...extra)
    starts.forEach((start, index) => {
        const progress = (time - start) / CLIMB_SECONDS
        if (progress < 0) return
        if (progress > 1) {
            lift += 0.07 * exp(-(time - start - CLIMB_SECONDS) * 1.1)
            return
        }
        const z = 1 / (1 - progress * 0.975)
        const side = index % 2 ? 1 : -1
        const x = railX(z, side)
        const y = railY(z) - 3 / z
        const size = 1 + 4 / z
        pen.glow(x, y, size * 5, index % 3 ? GOLD : JADE, 0.55)
        pen.dot(x, y, size * 0.6, IVORY, 0.95)
    })
    g.globalCompositeOperation = 'source-over'
    return lift
}

/**
 * @name createDesign
 * @description The Spoar plate: an engraved railway that runs to a setting sun, with a line chart of daily visitors in the sky. Pageviews climb the rails and lift the newest day when they reach the horizon. A click sends a burst of them.
 * @example await mountPlate(canvas, font, createDesign(), signal)
 */
export function createDesign(): Design {
    let burst: number[] = []

    function live({ pen, time, pointer }: Frame) {
        burst = burst.filter((start) => time - start < CLIMB_SECONDS + 4)
        const lift = travelers(pen, time, burst)
        const hovering = pointer.active && pointer.y < HORIZON && abs(pointer.x) < CHART.right
        chart(pen, time, min(0.4, lift), hovering ? pointer.x : null)
        if (lift > 0.02) {
            pen.g.globalCompositeOperation = 'lighter'
            pen.glow(0, HORIZON, 110, CORAL, min(0.5, lift))
            pen.g.globalCompositeOperation = 'source-over'
        }
    }

    function act(time: number) {
        for (let i = 0; i < 6; i++) burst.push(time + i * 0.12)
        burst = burst.slice(-24)
    }

    return {
        seed: 9134,
        glow: GOLD,
        start: 30,
        steps: [backdrop, land, track],
        live,
        act
    }
}
