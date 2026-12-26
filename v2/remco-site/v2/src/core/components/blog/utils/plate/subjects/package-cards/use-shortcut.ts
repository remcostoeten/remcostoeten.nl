import { CORAL, GOLD, IVORY, JADE } from '../../../../data/portrait-scene'
import { smooth } from '../../../portrait/math'
import type { Pen } from '../../../portrait/pen'
import type { Design, Frame } from '../../design'
import { backing } from '../../engrave'
import { disc, roundBox } from '../../shapes'
import { card, plaque, slab, sprite, stamp } from './shared'

const CYCLE = 4
const KEY = { size: 164, top: 186, depth: 34 }
const BOX = { width: 184, height: 220 }
const COMMAND = 'M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3'
const KEYS = [
    { name: 'mod', x: -104, at: 0.5 },
    { name: 'k', x: 104, at: 0.95 }
] as const

function base(pen: Pen) {
    slab(pen, {
        left: -86,
        top: 6,
        width: 172,
        height: KEY.size,
        radius: 24,
        depth: KEY.depth,
        color: JADE,
        edge: CORAL,
        level: 0.3
    })
}

function face(pen: Pen, name: string) {
    slab(pen, {
        left: -82,
        top: 6,
        width: KEY.size,
        height: KEY.size,
        radius: 24,
        depth: 0,
        color: GOLD,
        edge: CORAL,
        level: 0.55
    })
    const well = disc(0, 6 + KEY.size / 2, 52)
    backing(pen, well)
    pen.paint(well, GOLD, 2.4, 0.9)
    pen.arc(0, 6 + KEY.size / 2, 60, CORAL, 1.8, 0.7)
    if (name === 'k') {
        pen.lettering('K', 0, 6 + KEY.size / 2 + 3, 68, IVORY)
        return
    }
    pen.g.save()
    pen.g.translate(-31.2, 6 + KEY.size / 2 - 31.2)
    pen.g.scale(2.6, 2.6)
    pen.line(COMMAND, IVORY, 2)
    pen.g.restore()
}

function palette(pen: Pen) {
    const bar = roundBox(-206, 6, 412, 76, 16)
    backing(pen, bar)
    pen.paint(bar, JADE, 3, 0.95)
    pen.paint(roundBox(-214, 0, 428, 88, 22), GOLD, 1.6, 0.6)
    pen.arc(-164, 42, 12, IVORY, 3.4)
    pen.segment(-155, 51, -144, 62, IVORY, 3.4)
    pen.lettering('Open command palette', 24, 45, 24, IVORY)
}

/**
 * @name createDesign
 * @description The use-shortcut card plate: two engraved keycaps press mod and then K, and the command palette drops in. A key also goes down under the pointer, and a click types the shortcut.
 * @example await mountPlate(canvas, font, createDesign(), signal)
 */
export function createDesign(): Design {
    const sprites: Record<string, HTMLCanvasElement> = {}
    let origin = 0

    function parts(pen: Pen) {
        sprites.base = sprite(pen, BOX.width, BOX.height, () => base(pen))
        for (const { name } of KEYS) {
            sprites[name] = sprite(pen, BOX.width, BOX.height, () => face(pen, name))
        }
        sprites.palette = sprite(pen, 440, 92, () => palette(pen))
    }

    function backdrop(pen: Pen) {
        card(pen, [JADE, GOLD, CORAL], 5113)
        plaque(pen, 'mod + k', 0, 442, 25, JADE)
    }

    function live({ pen, time, pointer }: Frame) {
        const at = (time - origin) % CYCLE
        const release = 1 - smooth((at - 2) / 0.2)
        for (const key of KEYS) {
            const typed = smooth((at - key.at) / 0.12) * release
            const touched =
                pointer.active &&
                Math.abs(pointer.x - key.x) < KEY.size / 2 &&
                pointer.y > KEY.top &&
                pointer.y < KEY.top + KEY.size + KEY.depth
            const press = Math.max(typed, touched ? 1 : 0)
            stamp(pen, sprites.base, key.x, KEY.top - 6, BOX.width, BOX.height)
            if (press > 0.01) {
                pen.g.globalCompositeOperation = 'lighter'
                pen.glow(key.x, KEY.top + KEY.size, 130, JADE, press * 0.55)
                pen.g.globalCompositeOperation = 'source-over'
            }
            stamp(pen, sprites[key.name], key.x, KEY.top - 6 + press * 24, BOX.width, BOX.height)
        }
        const shown = smooth((at - 1.05) / 0.3) * (1 - smooth((at - 3.4) / 0.4))
        if (shown <= 0) return
        pen.g.save()
        pen.g.globalAlpha *= shown
        const top = 44 + shown * 22
        stamp(pen, sprites.palette, 0, top, 440, 92)
        if (Math.floor(time * 2) % 2 === 0) pen.segment(-129, top + 28, -129, top + 60, JADE, 3)
        pen.g.restore()
    }

    function act(time: number) {
        origin = time - 0.45
    }

    return { seed: 5113, glow: JADE, start: 2.6, steps: [parts, backdrop], live, act }
}
