import { CORAL, GOLD, INK, IVORY, JADE, PINK, RING, WIDTH } from '../../data/portrait-scene'
import { clamp, smooth } from './math'
import { context, type Pen, surface } from './pen'
import type { Region, Scene } from './scene'

const { PI, cos, floor, max, sin } = Math

const FRAMES = 36
const PHONE = { w: 44, h: 63 }
const FILM = { w: 61, h: 43 }
const CELL_DETAIL = 1.5
const RIGHT_RAILS = { x: 40, y: 60, w: 360, h: 290 }
const LEFT_RAILS = { ...RIGHT_RAILS, x: -400 }

type Cell = { w: number; h: number }

type Canvases = { art: HTMLCanvasElement; head: HTMLCanvasElement }

/**
 * @name createReel
 * @description Keeps the last frames of the portrait and draws what is made from them: the replay film, the row of phones and the screenshots that join the film.
 * @example const reel = createReel(scene, pen, { art, head })
 * reel.remember()
 */
export function createReel(scene: Scene, pen: Pen, { art, head }: Canvases) {
    const { density, arc, dot, glow, paint, segment, stroke } = pen
    const thumbnail = surface(156, 174)
    const buffer = Array.from({ length: FRAMES }, () => ({
        phone: cellSheet(PHONE),
        film: cellSheet(FILM)
    }))
    const phoneShape = cellShape(PHONE, 7)
    const filmShape = cellShape(FILM, 1.4)
    const pointerShape = new Path2D(
        'M0 0V24H4V20H8V24H10V28H16V24H14V20H12V17H21V15H18V12H15V9H12V6H9V4H6V2H3V0Z'
    )
    const rails = pen.sheet()
    let slot = 0

    function cellSheet({ w, h }: Cell) {
        return pen.sheet(w * CELL_DETAIL, h * CELL_DETAIL)
    }

    function cellShape({ w, h }: Cell, radius: number) {
        const shape = new Path2D()
        shape.roundRect(-w / 2, -h / 2, w, h, radius)
        return shape
    }

    function beginCell(target: HTMLCanvasElement, { w, h }: Cell, shape: Path2D) {
        pen.begin(target)
        pen.g.clearRect(-w, 0, 2 * w, 2 * h)
        pen.g.save()
        pen.g.scale(CELL_DETAIL, CELL_DETAIL)
        pen.g.translate(0, h / 2)
        pen.g.clip(shape)
        pen.g.globalAlpha = 0.87
    }

    function endCell({ w, h }: Cell) {
        pen.g.beginPath()
        for (let y = -h / 2; y < h / 2; y += 3.4) {
            pen.g.moveTo(-w / 2, y)
            pen.g.lineTo(w / 2, y)
        }
        stroke(INK, 0.68, 0.44)
        pen.g.restore()
    }

    function printPhone(target: HTMLCanvasElement) {
        const { w, h } = PHONE
        beginCell(target, PHONE, phoneShape)
        pen.g.drawImage(thumbnail, 10, 0, 136, 174, -w / 2 + 1, -h / 2 + 1, w - 2, h - 2)
        pen.g.fillStyle = INK
        pen.g.beginPath()
        pen.g.roundRect(-8, -h / 2 + 2, 16, 5, 3)
        pen.g.fill()
        dot(5, -h / 2 + 4.5, 1, JADE, 0.88)
        segment(-6, h / 2 - 3, 6, h / 2 - 3, IVORY, 1.3, 0.93)
        endCell(PHONE)
    }

    function printFilm(target: HTMLCanvasElement) {
        const { w, h } = FILM
        beginCell(target, FILM, filmShape)
        pen.g.drawImage(thumbnail, 15, 104, 61, 29, -w / 2, -h / 2, w, h)
        endCell(FILM)
    }

    function remember() {
        slot = (slot + 1) % buffer.length
        const dest = context(thumbnail)
        dest.fillStyle = INK
        dest.fillRect(0, 0, 156, 174)
        dest.drawImage(
            head,
            head.width / 2 - 146 * density,
            15 * density,
            292 * density,
            326 * density,
            0,
            0,
            156,
            174
        )
        printPhone(buffer[slot].phone)
        printFilm(buffer[slot].film)
    }

    function fill() {
        for (let i = 0; i < FRAMES; i++) remember()
    }

    function ribbonY(u: number) {
        return 211 - 95 * sin(u * 0.0109) + 0.00034 * u * u
    }

    function engraveRails(side: 1 | -1) {
        pen.g.save()
        pen.g.scale(side, 1)
        const phone = side === 1,
            half = phone ? 36 : 30
        const c = phone ? JADE : GOLD
        for (let j = -1; j <= 1; j++) {
            pen.g.beginPath()
            for (let u = -28; u <= 340; u += 3) pen.g.lineTo(115 + u, ribbonY(u) + j * half)
            if (j === 0) stroke(INK, half * 1.84, 0.92)
            else {
                stroke(INK, 6, 0.87)
                stroke(c, 1.3, 0.94)
            }
        }
        for (let j = 0; j < 4; j++) {
            pen.g.beginPath()
            for (let u = -23; u <= 340; u += 3)
                pen.g.lineTo(115 + u, ribbonY(u) + half + 5 + j * 3.1)
            stroke(j === 2 ? GOLD : phone ? JADE : CORAL, 0.84, 0.83)
        }
        pen.g.restore()
    }

    function drawRibbon(t: number, index: number, age: number, side: 1 | -1) {
        pen.blitRegion(rails, side === 1 ? RIGHT_RAILS : LEFT_RAILS)
        pen.g.save()
        pen.g.scale(side, 1)
        const phone = side === 1,
            pitch = phone ? 49 : 66
        const c = phone ? JADE : GOLD
        const shift = (t * (phone ? 14 : 20)) % pitch
        for (let i = -1; i < 7; i++) {
            const u = i * pitch + shift
            if (u < -24 || u > 316) continue
            const x = 115 + u,
                y = ribbonY(u)
            const slope = -1.0355 * cos(0.0109 * u) + 0.00068 * u
            const delay = floor(max(0, u) / 9)
            const cell = buffer[(slot - delay + buffer.length) % buffer.length]
            const { w, h } = phone ? PHONE : FILM
            pen.g.save()
            pen.g.translate(x, y)
            pen.g.transform(1, slope, 0, 1, 0, 0)
            paint(phone ? phoneShape : filmShape, c, phone ? 1.6 : 1, 0.85, INK)
            if (phone) pen.g.drawImage(cell.phone, -w / 2, -h / 2, w, h)
            else {
                pen.g.save()
                pen.g.scale(-1, 1)
                pen.g.drawImage(cell.film, -w / 2, -h / 2, w, h)
                dot(-w / 2 + 5, -h / 2 + 5.5, 2.25, PINK, 0.75 + 0.11 * cos(t * 5))
                pen.g.restore()
            }
            if (!phone) {
                pen.g.fillStyle = GOLD
                for (let k = 0; k < 8; k++) {
                    pen.g.fillRect(-31 + k * 8.2, -27, 4.2, 3)
                    pen.g.fillRect(-31 + k * 8.2, 24, 4.2, 3)
                }
            }
            pen.g.restore()
            if (phone && index === RING && age > 1.55 && u > 63 && u < 185) {
                const f = (age - 1.55) % 1
                for (let k = 0; k < 3; k++)
                    arc(x, y, 33 + f * 62 + k * 6, JADE, 1.9, (1 - f) * 0.87)
            }
        }
        pen.g.restore()
    }

    function drawSelection({ x, y, w, h }: Region, t: number, alpha: number, automatic: boolean) {
        if (w < 1 || h < 1) return
        pen.g.save()
        pen.g.globalAlpha = alpha
        pen.g.fillStyle = '#59e4cb17'
        pen.g.fillRect(x, y, w, h)
        pen.g.lineWidth = 2.7
        pen.g.strokeStyle = INK
        pen.g.strokeRect(x, y, w, h)
        pen.g.lineWidth = 1.25
        pen.g.strokeStyle = IVORY
        pen.g.setLineDash([5, 3])
        pen.g.lineDashOffset = -t * 20
        pen.g.strokeRect(x, y, w, h)
        pen.g.setLineDash([])
        for (let i = 0; i < 4; i++) {
            const a = x + (i % 2 ? w : 0),
                b = y + (i > 1 ? h : 0)
            pen.g.fillStyle = INK
            pen.g.fillRect(a - 3.6, b - 3.6, 7.2, 7.2)
            pen.g.fillStyle = JADE
            pen.g.fillRect(a - 2.45, b - 2.45, 4.9, 4.9)
        }
        if (automatic) {
            pen.g.translate(x + w - 1, y + h - 2)
            glow(4, 4, 19, JADE, 0.33)
            paint(pointerShape, INK, 3.8, 1, IVORY)
            paint(pointerShape, IVORY, 0.85, 1)
        }
        pen.g.restore()
    }

    function capture(source: HTMLCanvasElement, { x, y, w, h }: Region, custom: boolean) {
        const image = surface(260, 160)
        const brush = context(image)
        brush.fillStyle = INK
        brush.fillRect(0, 0, 260, 160)
        brush.drawImage(
            source,
            (WIDTH / 2 + x) * density,
            y * density,
            w * density,
            h * density,
            0,
            0,
            260,
            160
        )
        scene.shot = { image, x, y, w, h, custom }
        scene.flash = scene.time
    }

    function drawPrint(t: number) {
        const { shot } = scene
        if (!shot) return
        const age = t - scene.flash
        if (age > 6.1) return
        const p = smooth((age - 0.12) / 0.92)
        const u = 82 + max(0, age - 1.04) * 32
        const x = (shot.x + shot.w / 2) * (1 - p) - (115 + u) * p
        const y = (shot.y + shot.h / 2) * (1 - p) + ribbonY(u) * p - 45 * sin(p * PI)
        const w = shot.w * (1 - p) + 61 * p,
            h = shot.h * (1 - p) + 43 * p
        const slope = 1.0355 * cos(0.0109 * u) - 0.00068 * u
        pen.g.save()
        pen.g.translate(x, y)
        pen.g.transform(1, slope * p, 0, 1, 0, 0)
        pen.g.globalAlpha = clamp((6.1 - age) / 1.6)
        pen.g.fillStyle = INK
        pen.g.fillRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4)
        pen.g.drawImage(shot.image, -w / 2, -h / 2, w, h)
        pen.g.strokeStyle = JADE
        pen.g.lineWidth = 1.65
        pen.g.strokeRect(-w / 2, -h / 2, w, h)
        if (age < 0.32) {
            pen.g.fillStyle = 'rgba(255,242,204,' + 0.85 * (1 - age / 0.32) + ')'
            pen.g.fillRect(-w / 2, -h / 2, w, h)
        }
        pen.g.restore()
    }

    function drawKiekje(t: number) {
        const cycle = floor(t / 6.4),
            age = t % 6.4
        const x = cycle % 2 ? 9 : -115,
            y = 203
        if (age < 3.12) {
            const v = smooth((age - 0.4) / 1.47)
            drawSelection({ x, y, w: 11 + 95 * v, h: 9 + 51 * v }, t, smooth(age / 0.36), true)
        } else if (cycle !== scene.autoShot && age < 3.3) {
            scene.autoShot = cycle
            if (t - scene.flash > 2.4) capture(art, { x, y, w: 106, h: 60 }, false)
        }
    }

    pen.begin(rails)
    engraveRails(-1)
    engraveRails(1)

    return { remember, fill, capture, drawRibbon, drawSelection, drawPrint, drawKiekje }
}
