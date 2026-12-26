import { CORAL, GOLD, INK, IVORY, JADE } from '../../../../data/portrait-scene'
import { smooth } from '../../../portrait/math'
import type { Pen } from '../../../portrait/pen'
import type { Design, Frame } from '../../design'
import { backing } from '../../engrave'
import { roundBox } from '../../shapes'
import { card, slab, sprite, stamp } from './shared'

const CYCLE = 7
const SCREEN = { left: -170, top: 24, width: 340, height: 436 }
const DRAWER = { width: 340, height: 280, rest: 178, hidden: 470 }

function drawer(pen: Pen) {
    const sheet = roundBox(-164, 4, 328, 290, 26)
    backing(pen, sheet)
    pen.paint(sheet, CORAL, 3, 0.95)
    const handle = roundBox(-32, 18, 64, 8, 4)
    pen.paint(handle, GOLD, 0, 1, GOLD)
    pen.lettering('Welcome back', 0, 56, 28, IVORY)
    slab(pen, {
        left: -136,
        top: 86,
        width: 130,
        height: 52,
        radius: 10,
        depth: 7,
        color: GOLD,
        edge: CORAL,
        level: 0.3
    })
    slab(pen, {
        left: 6,
        top: 86,
        width: 130,
        height: 52,
        radius: 10,
        depth: 7,
        color: GOLD,
        edge: CORAL,
        level: 0.3
    })
    for (const [name, x] of [
        ['GitHub', -71],
        ['Google', 71]
    ] as const) {
        backing(pen, roundBox(x - 50, 99, 100, 28, 6))
        pen.lettering(name, x, 114, 21, IVORY)
    }
    const field = roundBox(-136, 164, 272, 50, 10)
    pen.paint(field, GOLD, 2.4, 0.9)
}

function lockBody(pen: Pen) {
    slab(pen, {
        left: -52,
        top: 6,
        width: 104,
        height: 76,
        radius: 14,
        depth: 9,
        color: GOLD,
        edge: CORAL,
        level: 0.62
    })
    pen.arc(0, 38, 11, IVORY, 2.4, 1, INK)
    pen.segment(0, 46, 0, 62, IVORY, 6)
}

function screen(pen: Pen) {
    const frame = roundBox(SCREEN.left, SCREEN.top, SCREEN.width, SCREEN.height, 34)
    backing(pen, frame)
    pen.paint(frame, GOLD, 3, 0.9)
    pen.paint(
        roundBox(SCREEN.left - 9, SCREEN.top - 9, SCREEN.width + 18, SCREEN.height + 18, 42),
        CORAL,
        1.6,
        0.6
    )
}

/**
 * @name createDesign
 * @description The Auth Drawer card plate: a sign-in drawer slides up an engraved screen, the address is typed, the padlock opens and the drawer leaves. A click starts it over.
 * @example await mountPlate(canvas, font, createDesign(), signal)
 */
export function createDesign(): Design {
    const sprites: Record<string, HTMLCanvasElement> = {}
    let origin = 0

    function parts(pen: Pen) {
        sprites.drawer = sprite(pen, DRAWER.width, 300, () => drawer(pen))
        sprites.lock = sprite(pen, 130, 100, () => lockBody(pen))
    }

    function backdrop(pen: Pen) {
        card(pen, [CORAL, GOLD, JADE], 3391)
        screen(pen)
    }

    function live({ pen, time }: Frame) {
        const at = (time - origin) % CYCLE
        const up = smooth(at / 0.8) * (1 - smooth((at - 6) / 0.7))
        const open = smooth((at - 3.2) / 0.45) * (1 - smooth((at - 6) / 0.5))
        const color = open > 0.5 ? JADE : GOLD
        const lift = open * 22
        pen.g.globalCompositeOperation = 'lighter'
        pen.glow(0, 116, 120, color, 0.2 + open * 0.35)
        pen.g.globalCompositeOperation = 'source-over'
        pen.g.beginPath()
        pen.g.moveTo(-30, 108)
        pen.g.lineTo(-30, 86 - lift)
        pen.g.arc(0, 86 - lift, 30, Math.PI, 0)
        pen.g.lineTo(30, 108 - lift * 1.7)
        pen.stroke(INK, 18)
        pen.stroke(color, 11)
        stamp(pen, sprites.lock, 0, 98, 130, 100)
        pen.g.save()
        pen.g.clip(roundBox(SCREEN.left, SCREEN.top, SCREEN.width, SCREEN.height, 34))
        const top = DRAWER.hidden - (DRAWER.hidden - DRAWER.rest) * up
        stamp(pen, sprites.drawer, 0, top, DRAWER.width, 300)
        const typed = Math.min(9, Math.floor(Math.max(0, at - 1.2) / 0.19))
        for (let i = 0; i < typed; i++) pen.dot(-112 + i * 20, top + 189, 5.5, IVORY)
        if (at < 3 && Math.floor(time * 2) % 2 === 0) {
            const x = -112 + typed * 20 - 4
            pen.segment(x, top + 177, x, top + 201, CORAL, 3)
        }
        const button = roundBox(-136, top + 228, 272, 42, 10)
        pen.paint(button, color, 0, 1, color)
        pen.lettering(open > 0.5 ? 'Signed in' : 'Sign in', 0, top + 250, 23, INK)
        pen.g.restore()
    }

    function act(time: number) {
        origin = time
    }

    return { seed: 3391, glow: CORAL, start: 2.6, steps: [parts, backdrop], live, act }
}
