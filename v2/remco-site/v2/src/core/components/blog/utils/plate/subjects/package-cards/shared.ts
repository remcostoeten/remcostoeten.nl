import { INK } from '../../../../data/portrait-scene'
import type { Pen } from '../../../portrait/pen'
import { backing, bevel, flat, hatch } from '../../engrave'
import { rosette } from '../../ornament'
import { roundBox } from '../../shapes'

type Slab = {
    left: number
    top: number
    width: number
    height: number
    radius: number
    depth: number
    color: string
    edge: string
    level?: number
}

/**
 * @name card
 * @description The guilloche backdrop behind a package card plate.
 * @example card(pen, [GOLD, CORAL, JADE], 12)
 */
export function card(pen: Pen, colors: readonly [string, string, string], seed: number) {
    rosette(pen, { cx: 0, cy: 250, inner: 185, outer: 400, colors, seed })
}

/**
 * @name slab
 * @description Engraves a raised block with rounded corners, lines coarse enough to read in a card preview.
 * @example slab(pen, { left: -80, top: 40, width: 160, height: 80, radius: 14, depth: 10, color: GOLD, edge: CORAL })
 */
export function slab(pen: Pen, options: Slab) {
    const { left, top, width, height, radius, depth, color, edge, level = 0.55 } = options
    const right = left + width
    const bottom = top + height
    if (depth > 0) {
        const side = roundBox(left, top + depth, width, height, radius)
        backing(pen, side)
        hatch(pen, {
            clip: side,
            left,
            top: top + depth,
            right,
            bottom: bottom + depth,
            spacing: 6,
            width: 3,
            color: edge,
            angle: Math.PI / 2,
            shade: flat(0.7)
        })
        pen.paint(side, edge, 2.4, 0.9)
    }
    const face = roundBox(left, top, width, height, radius)
    backing(pen, face)
    hatch(pen, {
        clip: face,
        left,
        top,
        right,
        bottom,
        spacing: 6.4,
        width: 3.2,
        color,
        angle: -0.45,
        shade: bevel(left, top, right, bottom, Math.max(radius, 14) * 1.3, level)
    })
    pen.paint(face, color, 2.4, 0.95)
}

/**
 * @name plaque
 * @description An inked label with a coloured edge and centred lettering.
 * @example plaque(pen, 'mod + k', 0, 430, 24, JADE)
 */
export function plaque(pen: Pen, text: string, x: number, y: number, size: number, color: string) {
    const width = text.length * size * 0.62 + size * 1.6
    const shape = roundBox(x - width / 2, y - size * 0.95, width, size * 1.9, size * 0.4)
    backing(pen, shape, INK)
    pen.paint(shape, color, 2.2, 0.9)
    pen.lettering(text, x, y + 1, size, color)
}

/**
 * @name sprite
 * @description Engraves a part once on its own sheet, with x measured from its center, so it can move without being engraved again.
 * @example const key = sprite(pen, 200, 220, () => slab(pen, options))
 */
export function sprite(pen: Pen, width: number, height: number, draw: () => void) {
    const sheet = pen.sheet(width, height)
    pen.begin(sheet)
    draw()
    return sheet
}

/**
 * @name stamp
 * @description Places a sprite of the given size with its top center at x, y.
 * @example stamp(pen, key, -110, 160, 200, 220)
 */
export function stamp(
    pen: Pen,
    image: HTMLCanvasElement,
    x: number,
    y: number,
    width: number,
    height: number
) {
    pen.g.drawImage(image, x - width / 2, y, width, height)
}
