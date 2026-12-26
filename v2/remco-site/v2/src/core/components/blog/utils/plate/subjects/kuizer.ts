import { CORAL, GOLD, INK, IVORY, JADE, WINE } from '../../../data/portrait-scene'
import { clamp, createRandom, TAU } from '../../portrait/math'
import type { Pen } from '../../portrait/pen'
import type { Design, Frame } from '../design'
import { backing, flat, hatch, rings, sphere } from '../engrave'
import { rosette } from '../ornament'
import { disc, hashed, polygon } from '../shapes'

const { cos, exp, floor, PI, sin } = Math

const SIZE = 30
const RUN = SIZE * cos(PI / 6)
const ORIGIN = { x: -150, y: 196 }
const MOON = { x: 150, y: 140, r: 92 }
const SHADOW = { x: 114, y: 112, r: 84 }
const SINK = { x: 120, y: 132 }
const LAUNCH_SECONDS = 1.3
const FLIGHT_SECONDS = 2.8
const SCAN_SECONDS = 3.2
const NAMES = ['node_modules', 'target', '.next', 'dist', '.cache', 'build'] as const

type Cube = { i: number; j: number; k: number; color: string }

const CUBES: readonly Cube[] = [
    ...[0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => ({ i, j, k: 0 }))),
    ...[0.5, 1.5].flatMap((i) => [0.5, 1.5].map((j) => ({ i, j, k: 1 }))),
    { i: 1, j: 1, k: 2 }
]
    .sort((a, b) => a.k - b.k || a.i + a.j - (b.i + b.j))
    .map((cube, index) => ({
        ...cube,
        color: index % 5 === 3 ? CORAL : index % 7 === 5 ? JADE : GOLD
    }))

function corner({ i, j, k }: Cube) {
    return { x: ORIGIN.x + (i - j) * RUN, y: ORIGIN.y + (i + j) * SIZE * 0.5 - k * SIZE }
}

function faces(cube: Cube) {
    const { x, y } = corner(cube)
    const east = [x + RUN, y + SIZE / 2]
    const south = [x, y + SIZE]
    const west = [x - RUN, y + SIZE / 2]
    return {
        top: polygon([x, y, ...east, ...south, ...west]),
        left: polygon([...west, ...south, south[0], south[1] + SIZE, west[0], west[1] + SIZE]),
        right: polygon([...south, ...east, east[0], east[1] + SIZE, south[0], south[1] + SIZE])
    }
}

const pile = new Path2D()
for (const cube of CUBES) {
    const { top, left, right } = faces(cube)
    pile.addPath(top)
    pile.addPath(left)
    pile.addPath(right)
}

function crescent(pen: Pen, draw: () => void) {
    const g = pen.g
    g.save()
    g.clip(disc(MOON.x, MOON.y, MOON.r))
    const cut = new Path2D()
    cut.rect(-400, 0, 800, 500)
    cut.addPath(disc(SHADOW.x, SHADOW.y, SHADOW.r))
    g.clip(cut, 'evenodd')
    draw()
    g.restore()
}

function backdrop(pen: Pen) {
    pen.glow(MOON.x, MOON.y, 190, GOLD, 0.12)
    rosette(pen, {
        cx: MOON.x,
        cy: MOON.y,
        inner: 112,
        outer: 420,
        colors: [GOLD, WINE, JADE],
        seed: 214,
        petals: 18
    })
    const random = createRandom(214)
    for (let n = 0; n < 70; n++) {
        const x = -380 + random() * 760
        const y = 20 + random() * 150
        const r = 1 + random() * 2.6
        if (Math.hypot(x - MOON.x, y - MOON.y) < MOON.r + 20) continue
        if (n % 4) pen.dot(x, y, r * 0.4, IVORY, 0.5 + random() * 0.4)
        else pen.star(x, y, r, n % 8 ? GOLD : JADE, 0.7)
    }
}

function moon(pen: Pen) {
    const face = disc(MOON.x, MOON.y, MOON.r)
    backing(pen, face)
    crescent(pen, () => {
        rings(pen, {
            cx: MOON.x,
            cy: MOON.y,
            from: 3,
            to: MOON.r,
            spacing: 2.7,
            width: 1.9,
            color: IVORY,
            shade: sphere(MOON.x, MOON.y, MOON.r, 0.25)
        })
        for (const [x, y, r] of [
            [196, 178, 9],
            [176, 208, 6],
            [216, 148, 6]
        ] as const) {
            backing(pen, disc(x, y, r), INK, 0.7)
            rings(pen, {
                cx: x,
                cy: y,
                from: 1,
                to: r,
                spacing: 2,
                width: 1,
                color: GOLD,
                shade: flat(0.6)
            })
        }
        pen.paint(face, GOLD, 1.4, 0.9)
        pen.paint(disc(SHADOW.x, SHADOW.y, SHADOW.r), CORAL, 1.2, 0.85)
    })
}

function heap(pen: Pen) {
    pen.glow(-150, 300, 140, INK, 0.7)
    for (const cube of CUBES) {
        const { top, left, right } = faces(cube)
        const { x, y } = corner(cube)
        const box = { left: x - RUN - 2, top: y - 2, right: x + RUN + 2, bottom: y + SIZE * 2 + 2 }
        for (const [face, angle, level] of [
            [top, PI / 6, 0.92],
            [left, PI / 2, 0.55],
            [right, -PI / 6, 0.3]
        ] as const) {
            backing(pen, face)
            hatch(pen, {
                ...box,
                clip: face,
                spacing: 2.8,
                width: 2,
                color: cube.color,
                angle,
                shade: flat(level)
            })
            pen.paint(face, cube.color === GOLD ? CORAL : GOLD, 0.8, 0.8)
        }
    }
}

function tick(pen: Pen, x: number, y: number, alpha: number) {
    pen.g.beginPath()
    pen.g.moveTo(x - 3, y)
    pen.g.lineTo(x - 0.8, y + 2.8)
    pen.g.lineTo(x + 3.6, y - 3)
    pen.stroke(JADE, 1.6, alpha)
}

function flight(pen: Pen, start: number, name: string, time: number, seed: number) {
    const progress = (time - start) / FLIGHT_SECONDS
    if (progress < 0 || progress > 1.2) return 0
    const sx = -150 + (hashed(seed) - 0.5) * 70
    const sy = 160
    const cx = (sx + SINK.x) / 2
    const cy = 10 + hashed(seed + 9) * 40
    if (progress > 0.85) {
        const burst = (progress - 0.85) / 0.35
        for (let n = 0; n < 8; n++) {
            const a = hashed(seed * 13 + n) * TAU
            const reach = burst * (20 + hashed(seed + n) * 30)
            pen.star(
                SINK.x + cos(a) * reach,
                SINK.y + sin(a) * reach,
                3 * (1 - burst),
                n % 2 ? GOLD : IVORY,
                1 - burst
            )
        }
        return exp(-burst * 3)
    }
    const t = progress / 0.85
    const u = 1 - t
    const x = u * u * sx + 2 * u * t * cx + t * t * SINK.x
    const y = u * u * sy + 2 * u * t * cy + t * t * SINK.y
    const scale = 1 - 0.45 * t
    const width = name.length * 4.6 + 14
    const g = pen.g
    g.save()
    g.translate(x, y)
    g.scale(scale, scale)
    const tag = new Path2D()
    tag.roundRect(-width / 2, -8, width, 16, 8)
    pen.paint(tag, GOLD, 1, 1, INK)
    pen.lettering(name, 0, 0.5, 7.5, IVORY)
    if (progress > 0.3) tick(pen, width / 2 + 8, 0, clamp((progress - 0.3) * 8))
    if (progress > 0.55) tick(pen, width / 2 + 18, 0, clamp((progress - 0.55) * 8))
    g.restore()
    return 0
}

function scan(pen: Pen, time: number) {
    const phase = (time % SCAN_SECONDS) / 1.2
    if (phase > 1) return
    const y = 160 + phase * 160
    const g = pen.g
    g.save()
    g.clip(pile)
    g.globalCompositeOperation = 'lighter'
    pen.segment(-260, y, -40, y, JADE, 1.4, 0.8 * sin(phase * PI))
    pen.glow(-150, y, 70, JADE, 0.25 * sin(phase * PI))
    g.restore()
}

/**
 * @name createDesign
 * @description The Kuizer plate: an engraved pile of build folders under a crescent moon. A scan sweeps the pile, and folders like node_modules and target lift off, get checked twice and dissolve into the moon. A click sweeps three more.
 * @example await mountPlate(canvas, font, createDesign(), signal)
 */
export function createDesign(): Design {
    let sweep: number[] = []

    function live({ pen, time }: Frame) {
        scan(pen, time)
        sweep = sweep.filter((start) => time - start < FLIGHT_SECONDS * 1.3)
        const latest = floor(time / LAUNCH_SECONDS)
        let glow = 0
        for (let k = latest - 3; k <= latest; k++) {
            glow += flight(
                pen,
                k * LAUNCH_SECONDS,
                NAMES[((k % NAMES.length) + NAMES.length) % NAMES.length],
                time,
                k
            )
        }
        sweep.forEach((start, index) => {
            glow += flight(
                pen,
                start,
                NAMES[(index + 2) % NAMES.length],
                time,
                1000 + index * 17 + floor(start * 10)
            )
        })
        if (glow <= 0) return
        pen.g.globalCompositeOperation = 'lighter'
        pen.glow(SINK.x, SINK.y, 90, GOLD, clamp(glow) * 0.45)
        pen.g.globalCompositeOperation = 'source-over'
    }

    function act(time: number) {
        sweep.push(time, time + 0.25, time + 0.5)
        sweep = sweep.slice(-9)
    }

    return {
        seed: 214,
        glow: GOLD,
        start: 6,
        steps: [backdrop, moon, heap],
        live,
        act
    }
}
