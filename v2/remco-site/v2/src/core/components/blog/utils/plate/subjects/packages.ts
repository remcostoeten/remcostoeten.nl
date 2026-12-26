import { CORAL, GOLD, INK, IVORY, JADE, PINK } from '../../../data/portrait-scene'
import { clamp, smooth } from '../../portrait/math'
import type { Pen } from '../../portrait/pen'
import type { Design, Frame, Pointer } from '../design'
import { backing, flat, hatch, rings } from '../engrave'
import { rosette } from '../ornament'
import { disc, hashed, polygon, roundBox } from '../shapes'

const { abs, atan, exp, floor, sin } = Math

const HALF = 100
const DEPTH = 50
const TALL = 62
const LID = 10
const SPRITE = { width: 220, height: 210, top: 70 }
const SLOPE = atan(DEPTH / HALF)
const OPEN_SECONDS = 2.1

const CRATES = [
    {
        name: 'spoar',
        x: 0,
        y: 108,
        color: GOLD,
        emblem: 'M3 3v16a2 2 0 0 0 2 2h16M7 16l4-6 3 3 6-8'
    },
    {
        name: 'auth-drawer',
        x: -148,
        y: 184,
        color: CORAL,
        emblem: 'M7 11V7a5 5 0 0 1 10 0v4M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM12 15.5v2'
    },
    {
        name: 'use-shortcut',
        x: 148,
        y: 184,
        color: JADE,
        emblem: 'M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3'
    },
    {
        name: 'notifier',
        x: 0,
        y: 260,
        color: PINK,
        emblem: 'M10.268 21a2 2 0 0 0 3.464 0M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326'
    }
] as const

type Crate = (typeof CRATES)[number]

type Sprites = {
    body: HTMLCanvasElement
    lid: HTMLCanvasElement
}

function diamond(cx: number, cy: number) {
    return polygon([cx - HALF, cy, cx, cy - DEPTH, cx + HALF, cy, cx, cy + DEPTH])
}

function wall(side: -1 | 1, top: number, height: number) {
    return polygon([
        side * HALF,
        top,
        0,
        top + DEPTH,
        0,
        top + DEPTH + height,
        side * HALF,
        top + height
    ])
}

function walls(pen: Pen, top: number, height: number) {
    for (const side of [-1, 1] as const) {
        const face = wall(side, top, height)
        backing(pen, face)
        hatch(pen, {
            clip: face,
            left: side < 0 ? -HALF : 0,
            top,
            right: side < 0 ? 0 : HALF,
            bottom: top + DEPTH + height,
            spacing: side < 0 ? 3 : 3.4,
            width: side < 0 ? 2 : 1.7,
            color: side < 0 ? GOLD : CORAL,
            angle: side < 0 ? SLOPE : Math.PI / 2,
            wobble: 0.25,
            shade: (x, y) => {
                const sunk = clamp((y - top - (DEPTH * (HALF - abs(x))) / HALF) / height)
                return (side < 0 ? 0.78 : 0.52) - sunk * 0.3
            }
        })
        pen.paint(face, side < 0 ? GOLD : CORAL, 1.1, 0.85)
    }
}

function nameplate(pen: Pen, crate: Crate) {
    const g = pen.g
    g.save()
    g.translate(-HALF / 2, SPRITE.top + DEPTH / 2 + TALL / 2)
    g.transform(1, DEPTH / HALF, 0, 1, 0, 0)
    const plate = roundBox(-42, -11, 84, 22, 3)
    backing(pen, plate)
    pen.paint(plate, GOLD, 1, 0.9)
    pen.lettering(crate.name, 0, 0.5, 10, IVORY)
    g.restore()
}

function stamp(pen: Pen, crate: Crate) {
    const g = pen.g
    g.save()
    g.translate(HALF / 2, SPRITE.top + DEPTH / 2 + TALL / 2)
    g.transform(1, -DEPTH / HALF, 0, 1, 0, 0)
    const label = roundBox(-30, -15, 60, 30, 3)
    backing(pen, label)
    pen.paint(label, crate.color, 1, 0.9)
    for (let i = 0, x = -23; x < 23; i++) {
        const width = 0.8 + hashed(i + crate.name.length * 31) * 1.9
        pen.segment(x, -9, x, 2, IVORY, width, 0.85)
        x += width + 1.6
    }
    pen.lettering('N P M', 0, 8.5, 6, crate.color)
    g.restore()
}

function inside(pen: Pen, crate: Crate) {
    const mouth = diamond(0, SPRITE.top)
    const g = pen.g
    backing(pen, mouth)
    g.save()
    g.clip(mouth)
    hatch(pen, {
        left: -HALF,
        top: SPRITE.top - DEPTH,
        right: HALF,
        bottom: SPRITE.top + DEPTH,
        spacing: 3,
        width: 1.6,
        color: crate.color,
        angle: Math.PI / 2,
        shade: flat(0.6)
    })
    backing(pen, diamond(0, SPRITE.top + 26))
    pen.glow(0, SPRITE.top + 14, 62, crate.color, 0.35)
    g.restore()
    pen.paint(mouth, GOLD, 1.1, 0.85)
}

function body(pen: Pen, crate: Crate) {
    walls(pen, SPRITE.top, TALL)
    inside(pen, crate)
    for (const side of [-1, 1] as const) {
        for (const drop of [9, TALL - 9]) {
            pen.segment(side * HALF, SPRITE.top + drop, 0, SPRITE.top + DEPTH + drop, INK, 3)
            pen.segment(
                side * HALF,
                SPRITE.top + drop,
                0,
                SPRITE.top + DEPTH + drop,
                GOLD,
                0.8,
                0.8
            )
        }
    }
    nameplate(pen, crate)
    stamp(pen, crate)
    pen.segment(0, SPRITE.top + DEPTH, 0, SPRITE.top + DEPTH + TALL, IVORY, 1.2, 0.8)
}

function lid(pen: Pen, crate: Crate) {
    const top = SPRITE.top - LID
    walls(pen, top, LID)
    const face = diamond(0, top)
    backing(pen, face)
    hatch(pen, {
        clip: face,
        left: -HALF,
        top: top - DEPTH,
        right: HALF,
        bottom: top + DEPTH,
        spacing: 3.2,
        width: 1.7,
        color: GOLD,
        angle: -SLOPE,
        shade: (x, y) => 0.68 - 0.4 * clamp((x + HALF) / (2 * HALF) + (y - top) / (4 * DEPTH))
    })
    pen.paint(face, GOLD, 1.2, 0.9)
    const g = pen.g
    g.save()
    g.translate(0, top)
    g.transform(1, DEPTH / HALF, -1, DEPTH / HALF, 0, 0)
    const seal = disc(0, 0, 36)
    backing(pen, seal)
    rings(pen, {
        cx: 0,
        cy: 0,
        from: 29,
        to: 36,
        spacing: 2.4,
        width: 1.3,
        color: crate.color,
        shade: flat(0.75)
    })
    pen.arc(0, 0, 40, GOLD, 0.7, 0.6)
    g.translate(-25.2, -25.2)
    g.scale(2.1, 2.1)
    pen.line(crate.emblem, IVORY, 1.5)
    g.restore()
    for (const [x, y] of [
        [-HALF + 16, top],
        [HALF - 16, top],
        [0, top - DEPTH + 8],
        [0, top + DEPTH - 8]
    ]) {
        pen.dot(x, y, 1.8, IVORY, 0.9)
    }
}

function backdrop(pen: Pen) {
    rosette(pen, {
        cx: 0,
        cy: 214,
        inner: 170,
        outer: 400,
        colors: [GOLD, CORAL, JADE],
        seed: 6143,
        petals: 14
    })
    const g = pen.g
    for (const crate of CRATES) {
        const floor = crate.y + TALL + 15
        const shadow = diamond(crate.x, floor)
        backing(pen, shadow, INK, 0.55)
        g.save()
        g.setLineDash([3, 5])
        pen.paint(shadow, GOLD, 0.9, 0.45)
        for (const [x, y] of [
            [crate.x - HALF, crate.y + TALL],
            [crate.x, crate.y + TALL + DEPTH],
            [crate.x + HALF, crate.y + TALL]
        ]) {
            pen.segment(x, y, x, y + 15, GOLD, 0.8, 0.45)
        }
        g.restore()
    }
}

function hovered(pointer: Pointer) {
    if (!pointer.active) return -1
    for (let i = CRATES.length - 1; i >= 0; i--) {
        const { x, y } = CRATES[i]
        const reach = DEPTH * (1 - abs(pointer.x - x) / HALF)
        if (reach >= 0 && pointer.y > y - LID - reach && pointer.y < y + TALL + reach) return i
    }
    return -1
}

function light(pen: Pen, crate: Crate, rise: number, open: number, time: number) {
    const top = crate.y - rise
    const g = pen.g
    g.globalCompositeOperation = 'lighter'
    pen.glow(crate.x, top, 96, crate.color, open * 0.5)
    for (let i = 0; i < 18; i++) {
        const progress = (time * (0.35 + hashed(i) * 0.4) + hashed(i + 40)) % 1
        const x = crate.x + (hashed(i + 80) - 0.5) * HALF * 1.1
        const y = top + 14 - progress * 92
        pen.dot(x, y, 0.8 + hashed(i + 120) * 1.4, i % 3 ? crate.color : IVORY, open - progress)
    }
    g.globalCompositeOperation = 'source-over'
}

/**
 * @name createDesign
 * @description The Packages plate: four engraved crates, one per npm package, each with its emblem sealed on the lid. They open one by one, a crate lifts under the pointer, and a click opens it.
 * @example await mountPlate(canvas, font, createDesign(), signal)
 */
export function createDesign(): Design {
    const sprites: Sprites[] = []
    const lifts = CRATES.map(() => 0)
    let opened = { index: -1, at: -100 }
    let next = 0
    let last = 0

    function pack(index: number) {
        return (pen: Pen) => {
            const crate = CRATES[index]
            const sheets = {
                body: pen.sheet(SPRITE.width, SPRITE.height),
                lid: pen.sheet(SPRITE.width, SPRITE.height)
            }
            pen.begin(sheets.body)
            body(pen, crate)
            pen.begin(sheets.lid)
            lid(pen, crate)
            sprites[index] = sheets
        }
    }

    function place(pen: Pen, image: HTMLCanvasElement, crate: Crate, rise: number) {
        const left = crate.x - SPRITE.width / 2
        const top = crate.y - SPRITE.top - rise
        pen.g.drawImage(image, left, top, SPRITE.width, SPRITE.height)
    }

    function live({ pen, time, pointer }: Frame) {
        const step = clamp(time - last, 0, 0.05)
        last = time
        const over = hovered(pointer)
        const since = time - opened.at
        CRATES.forEach((crate, index) => {
            lifts[index] += ((index === over ? 1 : 0) - lifts[index]) * (1 - exp(-step * 12))
            const open =
                index === opened.index
                    ? smooth(since / 0.4) * (1 - smooth((since - OPEN_SECONDS + 0.6) / 0.6))
                    : 0
            const bob = sin(time * 1.1 + index * 1.7) * 2.5
            const rise = bob + lifts[index] * 13
            place(pen, sprites[index].body, crate, rise)
            if (open > 0) light(pen, crate, rise, open, time)
            place(pen, sprites[index].lid, crate, rise + open * 54 + lifts[index] * 7)
        })
    }

    function act(time: number, pointer: Pointer) {
        const over = hovered(pointer)
        const index = over >= 0 ? over : next
        next = (index + 1) % CRATES.length
        opened = { index, at: time }
    }

    return {
        seed: 6143,
        glow: GOLD,
        start: floor(OPEN_SECONDS),
        auto: 3.6,
        steps: [backdrop, ...CRATES.map((_, index) => pack(index))],
        live,
        act
    }
}
