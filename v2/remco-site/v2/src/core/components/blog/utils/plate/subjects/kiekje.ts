import { CORAL, GOLD, INK, IVORY, JADE } from '../../../data/portrait-scene'
import { clamp, TAU } from '../../portrait/math'
import type { Pen } from '../../portrait/pen'
import type { Design, Frame } from '../design'
import { backing, bevel, cylinder, flat, hatch, rings, sphere, stipple, torus } from '../engrave'
import { rosette } from '../ornament'
import { disc, roundBox } from '../shapes'

const { cos, exp, hypot, min, PI, sin, sqrt } = Math

const CX = 0
const CY = 190
const GLASS = 52
const BLADES = 7
const SHOT = { left: -206, top: 58, right: 206, bottom: 300 }
const SCALE = ['∞', '10', '5', '3', '2', '1.5', '1'] as const

function backdrop(pen: Pen) {
    pen.glow(CX, 300, 220, INK, 0.6)
    rosette(pen, {
        cx: CX,
        cy: CY,
        inner: 150,
        outer: 400,
        colors: [GOLD, CORAL, JADE],
        seed: 5207
    })
}

function housing(pen: Pen) {
    const hump = roundBox(-150, 70, 112, 44, 8)
    backing(pen, hump)
    hatch(pen, {
        clip: hump,
        left: -150,
        top: 70,
        right: -38,
        bottom: 114,
        spacing: 3,
        width: 2,
        color: GOLD,
        shade: bevel(-150, 70, -38, 114, 10, 0.72)
    })
    pen.paint(hump, CORAL, 1, 0.75)
    const finder = roundBox(-138, 80, 36, 18, 4)
    backing(pen, finder)
    hatch(pen, {
        clip: finder,
        left: -138,
        top: 80,
        right: -102,
        bottom: 98,
        spacing: 2.4,
        width: 1.2,
        color: JADE,
        angle: -0.7,
        shade: flat(0.7)
    })
    pen.paint(finder, GOLD, 0.9, 0.8)

    const stem = roundBox(112, 86, 34, 22, 3)
    backing(pen, stem)
    hatch(pen, {
        clip: stem,
        left: 112,
        top: 86,
        right: 146,
        bottom: 108,
        spacing: 2.6,
        width: 1.9,
        color: GOLD,
        angle: PI / 2,
        shade: cylinder(129, 17)
    })
    const cap = new Path2D()
    cap.ellipse(129, 86, 17, 6.5, 0, 0, TAU)
    backing(pen, cap)
    rings(pen, {
        cx: 129,
        cy: 86,
        from: 1,
        to: 17,
        spacing: 2.2,
        width: 1.3,
        color: IVORY,
        squash: 6.5 / 17,
        shade: sphere(129, 86, 17, 0.3)
    })
    pen.paint(cap, CORAL, 0.8, 0.8)
}

function body(pen: Pen) {
    const shell = roundBox(-172, 104, 344, 172, 22)
    backing(pen, shell)
    hatch(pen, {
        clip: shell,
        left: -172,
        top: 104,
        right: 172,
        bottom: 276,
        spacing: 3.2,
        width: 2.2,
        color: GOLD,
        wobble: 0.25,
        shade: bevel(-172, 104, 172, 276, 22, 0.62)
    })
    const band = roundBox(-172, 148, 344, 96, 0)
    backing(pen, band)
    stipple(pen, {
        clip: shell,
        left: -172,
        top: 148,
        right: 172,
        bottom: 244,
        spacing: 3.6,
        radius: 1.1,
        color: CORAL,
        seed: 31,
        shade: (x, y) => 0.3 + 0.6 * clamp(1 - hypot(x + 140, y - 140) / 360)
    })
    pen.segment(-172, 148, 172, 148, GOLD, 1, 0.8)
    pen.segment(-172, 244, 172, 244, GOLD, 1, 0.6)
    pen.paint(shell, CORAL, 1.2, 0.85)

    const flash = roundBox(-156, 116, 54, 24, 4)
    backing(pen, flash)
    hatch(pen, {
        clip: flash,
        left: -156,
        top: 116,
        right: -102,
        bottom: 140,
        spacing: 2.2,
        width: 1.3,
        color: IVORY,
        angle: 0.6,
        shade: flat(0.75)
    })
    pen.paint(flash, GOLD, 1, 0.9)
    pen.lettering('K I E K J E', 112, 127, 9, IVORY)
    for (const x of [-176, 176]) pen.arc(x, 124, 5, GOLD, 1.2, 0.9, INK)
}

function lens(pen: Pen) {
    const barrel = disc(CX, CY, 94)
    backing(pen, barrel)
    const grip = torus(CX, CY, 80, 94)
    for (let i = 0; i < 144; i++) {
        const a = (TAU * i) / 144
        const level = grip(CX + cos(a) * 87, CY + sin(a) * 87)
        pen.segment(
            CX + cos(a) * 81,
            CY + sin(a) * 81,
            CX + cos(a) * 93,
            CY + sin(a) * 93,
            GOLD,
            0.5 + 1.5 * level,
            0.95
        )
    }
    rings(pen, {
        cx: CX,
        cy: CY,
        from: 66,
        to: 79,
        spacing: 2.4,
        width: 2,
        color: GOLD,
        shade: torus(CX, CY, 64, 80)
    })
    rings(pen, {
        cx: CX,
        cy: CY,
        from: 54,
        to: 64,
        spacing: 2,
        width: 1.6,
        color: IVORY,
        shade: torus(CX, CY, 52, 66, 0.1)
    })
    pen.arc(CX, CY, 94, CORAL, 1.2, 0.85)
    pen.arc(CX, CY, 80, GOLD, 0.8, 0.8)
    pen.arc(CX, CY, 66, CORAL, 0.9, 0.7)
    pen.arc(CX, CY, 53, IVORY, 1, 0.7)
    SCALE.forEach((mark, index) => {
        const a = -2.55 + (index * 1.95) / (SCALE.length - 1)
        pen.g.save()
        pen.g.translate(CX + cos(a) * 72.5, CY + sin(a) * 72.5)
        pen.g.rotate(a + PI / 2)
        pen.lettering(mark, 0, 0, 6.5, INK)
        pen.g.restore()
    })

    const glass = disc(CX, CY, GLASS)
    backing(pen, glass)
    hatch(pen, {
        clip: glass,
        left: CX - GLASS,
        top: CY - GLASS,
        right: CX + GLASS,
        bottom: CY + GLASS,
        spacing: 2.6,
        width: 1.3,
        color: JADE,
        angle: -0.5,
        alpha: 0.8,
        shade: sphere(CX, CY, GLASS, 0.05)
    })
}

function iris(pen: Pen, open: number, turn: number) {
    const corners: number[] = []
    for (let i = 0; i < BLADES; i++) {
        const a = turn + (i * TAU) / BLADES
        corners.push(CX + cos(a) * open, CY + sin(a) * open)
    }
    const leaves = new Path2D()
    leaves.arc(CX, CY, GLASS - 1, 0, TAU)
    leaves.moveTo(corners[0], corners[1])
    for (let i = 2; i < corners.length; i += 2) leaves.lineTo(corners[i], corners[i + 1])
    leaves.closePath()
    const g = pen.g
    g.save()
    g.globalAlpha *= 0.86
    g.fillStyle = INK
    g.fill(leaves, 'evenodd')
    g.restore()
    for (let i = 0; i < BLADES; i++) {
        const px = corners[2 * i]
        const py = corners[2 * i + 1]
        const qx = corners[(2 * i + 2) % corners.length]
        const qy = corners[(2 * i + 3) % corners.length]
        const length = hypot(qx - px, qy - py) || 1
        const dx = (qx - px) / length
        const dy = (qy - py) / length
        const ox = qx - CX
        const oy = qy - CY
        const b = ox * dx + oy * dy
        const reach = -b + sqrt(Math.max(0, b * b - (ox * ox + oy * oy - (GLASS - 1) ** 2)))
        pen.segment(px, py, qx + dx * reach, qy + dy * reach, GOLD, 0.8, 0.75)
    }
}

function glint(pen: Pen, frame: Frame) {
    const { pointer } = frame
    const gx = pointer.active ? clamp((pointer.x - CX) / 300, -1, 1) : -0.4
    const gy = pointer.active ? clamp((pointer.y - CY) / 200, -1, 1) : -0.5
    pen.g.beginPath()
    pen.g.arc(CX - gx * 8, CY - gy * 8, 34, PI * 1.08, PI * 1.42)
    pen.stroke(IVORY, 2.2, 0.6)
    pen.dot(CX - 20 - gx * 12, CY - 22 - gy * 12, 2.4, IVORY, 0.85)
}

function flash(pen: Pen, since: number) {
    const fade = exp(-since * 4)
    pen.g.globalCompositeOperation = 'lighter'
    pen.glow(-129, 128, 90 + since * 120, IVORY, fade * 0.8)
    pen.glow(CX, CY, 280, IVORY, fade * 0.22)
    pen.g.globalCompositeOperation = 'source-over'
}

function selection(pen: Pen, since: number) {
    const age = since - 0.1
    const alpha = min(1, age * 4) * clamp((2.6 - since) / 0.5)
    const pad = 26 * exp(-age * 9)
    const left = SHOT.left - pad
    const top = SHOT.top - pad
    const right = SHOT.right + pad
    const bottom = SHOT.bottom + pad
    const g = pen.g
    const outside = new Path2D()
    outside.rect(-400, 0, 800, 500)
    outside.rect(left, top, right - left, bottom - top)
    g.save()
    g.globalAlpha *= 0.42 * alpha
    g.fillStyle = INK
    g.fill(outside, 'evenodd')
    g.restore()
    const arm = 18
    for (const [x, y, sx, sy] of [
        [left, top, 1, 1],
        [right, top, -1, 1],
        [left, bottom, 1, -1],
        [right, bottom, -1, -1]
    ] as const) {
        pen.segment(x, y, x + arm * sx, y, JADE, 1.8, alpha)
        pen.segment(x, y, x, y + arm * sy, JADE, 1.8, alpha)
    }
    g.save()
    g.globalAlpha *= alpha
    pen.lettering(
        `${Math.round(right - left)} × ${Math.round(bottom - top)}`,
        left + 36,
        top - 10,
        8,
        JADE
    )
    g.restore()
}

function live(frame: Frame) {
    const { pen, time, acted, pointer } = frame
    const since = time - acted
    const near = pointer.active ? clamp(1 - hypot(pointer.x - CX, pointer.y - CY) / 260) : 0
    let open = 24 + 5 * sin(time * 0.9) + near * 14
    if (since < 0.09) open *= 1 - since / 0.09
    else if (since < 0.4) open *= (since - 0.09) / 0.31
    iris(pen, open, time * 0.15)
    glint(pen, frame)
    if (since < 0.9) flash(pen, since)
    if (since > 0.1 && since < 2.6) selection(pen, since)
}

/**
 * @name createDesign
 * @description The Kiekje plate: an engraved camera whose aperture breathes and opens toward the pointer. Every few seconds, or on a click, the shutter fires, the flash goes off and a region selection freezes around it.
 * @example await mountPlate(canvas, font, createDesign(), signal)
 */
export function createDesign(): Design {
    return {
        seed: 5207,
        glow: JADE,
        start: 2,
        auto: 7,
        steps: [backdrop, housing, body, lens],
        live
    }
}
