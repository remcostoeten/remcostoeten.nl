import { CORAL, GOLD, INK, IVORY, JADE, PINK } from '../../../../data/portrait-scene'
import { smooth } from '../../../portrait/math'
import type { Pen } from '../../../portrait/pen'
import type { Design, Frame } from '../../design'
import { backing, cylinder, hatch } from '../../engrave'
import { disc, roundBox } from '../../shapes'
import { card, sprite, stamp } from './shared'

const { exp, floor, sin } = Math

const EVERY = 2.2
const BELL = { x: -160, top: 134 }
const TOAST = { x: 86, width: 320, height: 92, newest: 312, gap: 98 }
const TOASTS = [
    { title: 'Settings saved', color: JADE, mark: 'M-9 1l6 7 12-15' },
    { title: 'Link copied', color: GOLD, mark: 'M0-9v1M0-2v11' },
    { title: 'Upload failed', color: CORAL, mark: 'M-7-7l14 14M7-7l-14 14' },
    { title: 'Invite sent', color: PINK, mark: 'M-9 8l18-16-6 18-4-7z' }
] as const

function bell(pen: Pen) {
    const dome = new Path2D(
        'M-78 176C-58 156-56 128-54 96C-50 40-28 22 0 22S50 40 54 96C56 128 58 156 78 176Z'
    )
    const clapper = disc(0, 194, 17)
    backing(pen, clapper)
    pen.paint(clapper, GOLD, 3, 0.95)
    pen.dot(-5, 188, 5, IVORY)
    backing(pen, dome)
    hatch(pen, {
        clip: dome,
        left: -80,
        top: 20,
        right: 80,
        bottom: 176,
        spacing: 6.2,
        width: 4.4,
        color: GOLD,
        lift: (x) => 14 * Math.sqrt(Math.max(0, 1 - (x / 82) ** 2)),
        shade: cylinder(0, 84, 0.16)
    })
    pen.paint(dome, PINK, 3, 0.95)
    const lip = roundBox(-86, 170, 172, 14, 7)
    backing(pen, lip)
    pen.paint(lip, GOLD, 3, 0.95)
    pen.arc(0, 14, 12, GOLD, 4, 1, INK)
}

function toast(pen: Pen, { title, color, mark }: (typeof TOASTS)[number]) {
    const sheet = roundBox(-154, 4, 308, 80, 18)
    backing(pen, sheet)
    hatch(pen, {
        clip: sheet,
        left: -154,
        top: 4,
        right: 154,
        bottom: 84,
        spacing: 6,
        width: 2.2,
        color,
        angle: -0.45,
        shade: (x) => (x < -90 ? 0.75 : 0.18)
    })
    pen.paint(sheet, color, 3, 0.95)
    const badge = disc(-114, 44, 23)
    backing(pen, badge)
    pen.paint(badge, color, 3, 1)
    pen.g.save()
    pen.g.translate(-114, 44)
    pen.line(mark, IVORY, 4)
    pen.g.restore()
    backing(pen, roundBox(-80, 20, 220, 50, 8), INK, 0.85)
    pen.lettering(title, 29, 37, 23, IVORY)
    pen.segment(-46, 60, 104, 60, color, 5, 0.7)
}

/**
 * @name createDesign
 * @description The Notifier card plate: an engraved bell rings as each toast lands on the stack. A click sends the next one.
 * @example await mountPlate(canvas, font, createDesign(), signal)
 */
export function createDesign(): Design {
    const sprites: HTMLCanvasElement[] = []
    let sent = 0
    let rung = -100

    function parts(pen: Pen) {
        sprites[TOASTS.length] = sprite(pen, 190, 220, () => bell(pen))
        TOASTS.forEach((item, index) => {
            sprites[index] = sprite(pen, TOAST.width, TOAST.height, () => toast(pen, item))
        })
    }

    function backdrop(pen: Pen) {
        card(pen, [PINK, GOLD, JADE], 7129)
    }

    function live({ pen, time, pointer }: Frame) {
        const ticks = floor(time / EVERY)
        const latest = ticks + sent
        const since = Math.min(time - ticks * EVERY, time - rung)
        const hover = pointer.active && Math.abs(pointer.x - BELL.x) < 90 ? 0.1 : 0
        const swing = (0.22 * exp(-since * 2.4) + hover) * sin(since * 13)
        pen.g.save()
        pen.g.translate(BELL.x, BELL.top + 14)
        pen.g.rotate(swing)
        stamp(pen, sprites[TOASTS.length], 0, -14, 190, 220)
        pen.g.restore()
        if (since < 1.2) {
            for (const side of [-1, 1]) {
                for (const reach of [96, 116]) {
                    pen.g.beginPath()
                    pen.g.arc(BELL.x, 240, reach, side < 0 ? 2.7 : -0.44, side < 0 ? 3.58 : 0.44)
                    pen.stroke(PINK, 4, (1 - since / 1.2) * 0.9)
                }
            }
        }
        const landed = smooth(since / 0.35)
        for (let age = 3; age >= 0; age--) {
            const id = latest - age
            const y = TOAST.newest - (age - 1 + landed) * TOAST.gap
            const x = TOAST.x + (age === 0 ? (1 - landed) * 90 : 0)
            const fade = age === 0 ? landed : age === 3 ? 1 - landed : 1 - (age - 1 + landed) * 0.18
            pen.g.save()
            pen.g.globalAlpha *= Math.max(0, fade)
            stamp(pen, sprites[id % TOASTS.length], x, y, TOAST.width, TOAST.height)
            pen.g.restore()
        }
    }

    function act(time: number) {
        sent++
        rung = time
    }

    return { seed: 7129, glow: PINK, start: 9, steps: [parts, backdrop], live, act }
}
