import {
    CORAL,
    GOLD,
    INK,
    IVORY,
    JADE,
    PINK,
    SEA,
    WINE
} from '@/core/components/blog/data/portrait-scene'
import { createRandom, TAU } from '@/core/components/blog/utils/portrait/math'
import { context, type Pen, surface } from '@/core/components/blog/utils/portrait/pen'

import {
    chin,
    EYE,
    flow,
    HEAD_HALF,
    headShape,
    headTop,
    JAW_HALF,
    jawShape,
    lowerLip,
    trace,
    upperLip
} from './shape'

const { PI, abs, cos, sin } = Math

type Fan = {
    x: number
    y: number
    from: number
    to: number
    inner: number
    rays: number
    reach: (angle: number, index: number) => number
}

export type Layer = { image: HTMLCanvasElement; x: number; y: number; w: number; h: number }

const HEAD_TONES = [GOLD, CORAL, CORAL, PINK, CORAL, GOLD, JADE, JADE]
const JAW_TONES = [GOLD, CORAL, CORAL, GOLD, JADE, JADE, PINK]

function nextTask() {
    return new Promise<void>((resolve) => setTimeout(resolve, 0))
}

/**
 * @name createEngraving
 * @description Draws the still parts of the anglerfish once: the water, the fins, the head, the lower jaw and the paper grain. Lets the page respond between two parts.
 * @example const engraving = await createEngraving(pen)
 * ctx.drawImage(engraving.sky, 0, 0)
 */
export async function createEngraving(pen: Pen) {
    const { begin, paint, line, arc, dot, stroke, segment, glow, both, star } = pen
    const random = createRandom(404404)
    const sky = pen.sheet()
    const crown = layer(-250, 0, 500, 200)
    const fin = layer(150, 205, 190, 230)
    const head = layer(-185, 60, 370, 240)
    const jaw = layer(-200, 245, 400, 210)
    const grain = pen.sheet()

    function layer(x: number, y: number, w: number, h: number): Layer {
        return { image: pen.sheet(w, h), x, y, w, h }
    }

    function open({ image, x, y, w }: Layer) {
        begin(image)
        pen.g.translate(-(x + w / 2), -y)
    }

    function water() {
        begin(sky)
        glow(0, 205, 345, CORAL, 0.16)
        both(() => {
            glow(210, 130, 190, JADE, 0.13)
            glow(190, 330, 170, PINK, 0.12)
            for (let j = 0; j < 30; j++) {
                const y = 70 + j * 13
                const bend = 20 + 14 * sin(j * 0.7)
                line(
                    `M120 ${y} C200 ${y - bend} 250 ${y + bend} 310 ${y} S380 ${y - bend} 430 ${y}`,
                    j % 4 === 0 ? GOLD : j % 3 ? JADE : CORAL,
                    j % 5 ? 0.6 : 1.3,
                    0.26
                )
            }
        })
        pen.g.save()
        pen.g.translate(0, 212)
        for (let i = 0; i < 420; i++) {
            const a = (TAU * i) / 420
            const r = 150 + 20 * sin(17 * a) + random() * 20
            const end = 235 + random() * 200
            segment(
                cos(a) * r,
                sin(a) * r,
                cos(a) * end,
                sin(a) * end,
                i % 5 ? JADE : GOLD,
                i % 7 ? 0.5 : 1.5,
                0.1 + random() * 0.22
            )
        }
        for (let k = 0; k < 26; k++) {
            pen.g.beginPath()
            for (let i = 0; i <= 1000; i++) {
                const a = (TAU * i) / 1000
                const r = 196 + k * 3 + (14 + k) * cos(a * 14 + 0.1 * k) + 6 * sin(28 * a + 0.2 * k)
                pen.g.lineTo(r * cos(a), r * sin(a))
            }
            stroke(
                k % 7 === 0 ? GOLD : k < 10 ? CORAL : k < 18 ? PINK : JADE,
                k % 8 === 0 ? 1.4 : 0.7,
                0.46 - k * 0.009
            )
        }
        for (const r of [236, 239, 268, 305, 308, 350])
            arc(0, 0, r, r === 268 ? CORAL : GOLD, r === 268 ? 1.6 : 0.7, 0.5)
        for (let i = 0; i < 120; i++) {
            const a = (TAU * i) / 120
            const long = i % 10 === 0 ? 14 : 6
            segment(
                cos(a) * 305,
                sin(a) * 305,
                cos(a) * (305 - long),
                sin(a) * (305 - long),
                GOLD,
                0.9,
                0.6
            )
            dot(cos(a) * 253, sin(a) * 253, 1.3, i % 3 ? GOLD : JADE, 0.8)
        }
        pen.g.restore()
        for (let i = 0; i < 1300; i++) {
            const x = random() * 800 - 400
            const y = random() * 480
            if (i % 70 === 0) star(x, y, random() * 4 + 1, GOLD, 0.7)
            else if (i % 23 === 0) arc(x, y, 1.5 + random() * 4, JADE, 0.8, 0.55)
            else dot(x, y, 0.25 + random() * 0.8, i % 3 ? GOLD : JADE, random() * 0.6)
        }
    }

    function noise() {
        const specks = surface(960, 600)
        const ctx = context(specks)
        const pixels = ctx.createImageData(960, 600)
        for (let i = 0; i < pixels.data.length; i += 4) {
            const value = random() * 255
            pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = value
            pixels.data[i + 3] = value > 145 ? 14 : 32
        }
        ctx.putImageData(pixels, 0, 0)
        context(grain).drawImage(specks, 0, 0, grain.width, grain.height)
    }

    function fan({ x, y, from, to, inner, rays, reach }: Fan) {
        const step = (to - from) / rays
        pen.g.save()
        pen.g.translate(x, y)
        for (let i = 0; i < rays; i++) {
            const a = from + step * i
            const b = a + step
            const mid = a + step / 2
            const ra = reach(a, i)
            const rb = reach(b, i + 1)
            const dip = ((ra + rb) / 2) * 0.84
            const web = new Path2D()
            web.moveTo(cos(a) * inner, sin(a) * inner)
            web.lineTo(cos(a) * ra, sin(a) * ra)
            web.quadraticCurveTo(cos(mid) * dip, sin(mid) * dip, cos(b) * rb, sin(b) * rb)
            web.lineTo(cos(b) * inner, sin(b) * inner)
            paint(web, GOLD, 1.5, 1, i % 2 ? WINE : INK)
            pen.g.save()
            pen.g.clip(web)
            for (let j = 1; j < 6; j++) {
                const c = a + (step * j) / 6
                segment(
                    cos(c) * inner,
                    sin(c) * inner,
                    cos(c) * ra,
                    sin(c) * ra,
                    i % 2 ? CORAL : JADE,
                    0.8,
                    0.75
                )
            }
            for (let j = 0; j < 8; j++) {
                const k = 1 - j * 0.07
                const bow = new Path2D()
                bow.moveTo(cos(a) * ra * k, sin(a) * ra * k)
                bow.quadraticCurveTo(
                    cos(mid) * dip * k,
                    sin(mid) * dip * k,
                    cos(b) * rb * k,
                    sin(b) * rb * k
                )
                paint(bow, j % 3 ? PINK : GOLD, j % 3 ? 0.8 : 1.5, 0.85)
            }
            pen.g.restore()
        }
        for (let i = 0; i <= rays; i++) {
            const a = from + step * i
            const r = reach(a, i)
            segment(cos(a) * inner, sin(a) * inner, cos(a) * r, sin(a) * r, INK, 5, 1)
            segment(cos(a) * inner, sin(a) * inner, cos(a) * r, sin(a) * r, GOLD, 2.2, 1)
            arc(cos(a) * r, sin(a) * r, 3.4, GOLD, 1.3, 1, i % 2 ? CORAL : JADE)
            for (let j = 0; j < 4; j++) {
                const k = r * (0.9 - j * 0.07)
                dot(cos(a) * k, sin(a) * k, 1.7 - j * 0.25, IVORY, 0.95)
            }
        }
        pen.g.restore()
    }

    function fins() {
        open(crown)
        fan({
            x: 0,
            y: 196,
            from: -PI + 0.12,
            to: -0.12,
            inner: 90,
            rays: 16,
            reach: (a, i) => 168 + 48 * abs(cos(a)) + (i % 2 ? 0 : 13)
        })
        open(fin)
        fan({
            x: 150,
            y: 320,
            from: -0.62,
            to: 0.62,
            inner: 18,
            rays: 8,
            reach: (a, i) => 168 - 46 * abs(a + 0.1) + (i % 2 ? 0 : 9)
        })
    }

    function fang(x: number, y: number, width: number, length: number, lean: number) {
        const tip = `${x + lean} ${y + length}`
        const w = width / 2
        line(
            `M${x - w} ${y} Q${x - w * 0.7 + lean * 0.1} ${y + length * 0.6} ${tip} Q${x + w * 1.1 + lean * 0.2} ${y + length * 0.5} ${x + w} ${y}Z`,
            INK,
            4.5,
            1
        )
        line(
            `M${x - w} ${y} Q${x - w * 0.7 + lean * 0.1} ${y + length * 0.6} ${tip} Q${x + w * 1.1 + lean * 0.2} ${y + length * 0.5} ${x + w} ${y}Z`,
            GOLD,
            1.3,
            1,
            IVORY
        )
        for (let j = 1; j < 4; j++)
            line(
                `M${x + w * (1 - j * 0.28)} ${y} Q${x + w * (1 - j * 0.28) + lean * 0.2} ${y + length * 0.5} ${x + lean * 0.8} ${y + length * 0.84}`,
                j === 1 ? CORAL : WINE,
                j === 1 ? 1.6 : 0.7,
                0.75
            )
    }

    function spots(count: number, at: (index: number) => readonly [number, number, number]) {
        for (let i = 0; i < count; i++) {
            const [x, y, r] = at(i)
            glow(x, y, r * 5, JADE, 0.5)
            arc(x, y, r + 1.6, INK, 2, 1)
            arc(x, y, r, GOLD, 1, 1, i % 2 ? JADE : IVORY)
        }
    }

    function skull() {
        open(head)
        for (const x of [12, 43, 78, 110, 138]) {
            const length = [24, 32, 40, 56, 28][[12, 43, 78, 110, 138].indexOf(x)]
            both(() => fang(x, upperLip(x) - 7, length * 0.34 + 4, length, -x * 0.05))
        }
        const shape = headShape()
        paint(shape, INK, 8, 1, INK)
        pen.g.save()
        pen.g.clip(shape)
        glow(0, 110, 130, WINE, 1)
        both(() => {
            glow(128, 205, 88, CORAL, 0.42)
            glow(40, 100, 70, PINK, 0.24)
        })
        for (let k = 0; k <= 46; k++) {
            const t = k / 46
            const bend = trace(
                HEAD_HALF,
                (x) => {
                    const low = upperLip(x)
                    const high = headTop(x)
                    const ripple = 2.4 * sin(abs(x) * 0.11 + k * 0.55)
                    return flow(x, high + (low - high) * t + ripple)
                },
                220
            )
            paint(bend, HEAD_TONES[k % HEAD_TONES.length], k % 6 === 0 ? 2 : 0.95, 0.85)
        }
        for (let k = 0; k < 11; k++) {
            const w = 25 - k * 2.2
            line(
                `M0 ${78 + k * 2} Q${w} ${112 + k} ${w * 0.55} ${158 - k} Q${w * 0.3} ${184 - k * 2} 0 ${198 - k * 3} Q${-w * 0.3} ${184 - k * 2} ${-w * 0.55} ${158 - k} Q${-w} ${112 + k} 0 ${78 + k * 2}Z`,
                k % 3 === 0 ? GOLD : k % 2 ? JADE : PINK,
                k ? 1 : 2.4,
                1,
                k ? undefined : INK
            )
        }
        both(() => {
            line('M14 203 Q21 192 32 201 Q26 212 14 203Z', GOLD, 1.6, 1, INK)
            for (let j = 0; j < 5; j++)
                line(
                    `M${EYE.x - 42 - j * 1.5} ${EYE.y + 2 - j * 5} Q${EYE.x - 8} ${EYE.y - 46 - j * 5} ${EYE.x + 42 + j * 3} ${EYE.y - 14 - j * 3}`,
                    j % 2 ? PINK : GOLD,
                    j ? 1.4 : 3,
                    1,
                    j ? undefined : INK
                )
        })
        pen.g.restore()
        for (let k = 0; k < 6; k++)
            paint(
                trace(HEAD_HALF - k * 0.6, (x) => [x, upperLip(x) - k * 2.5]),
                k === 0 || k === 5 ? GOLD : k % 2 ? CORAL : PINK,
                k === 0 ? 2.6 : 1.8,
                1
            )
        paint(shape, GOLD, 2.7, 1)
        both(() => {
            spots(7, (i) => [118 + 7 * i - i * i * 0.5, 112 + i * 19, 2.2 + (i % 3) * 0.7])
            const { x, y, r } = EYE
            glow(x, y, 54, JADE, 0.35)
            arc(x, y, r + 6, INK, 0, 1, INK)
            arc(x, y, r + 5, CORAL, 1.6)
            arc(x, y, r + 2, GOLD, 2.6, 1, IVORY)
        })
    }

    function mandible() {
        open(jaw)
        const shape = jawShape()
        paint(shape, INK, 8, 1, INK)
        pen.g.save()
        pen.g.clip(shape)
        glow(0, 420, 150, SEA, 1)
        both(() => glow(120, 340, 90, CORAL, 0.4))
        for (let k = 0; k <= 26; k++) {
            const t = k / 26
            paint(
                trace(
                    JAW_HALF,
                    (x) => [
                        x,
                        lowerLip(x) +
                            (chin(x) - lowerLip(x)) * t +
                            2.2 * sin(x * 0.13 * (x < 0 ? -1 : 1) - k * 0.6)
                    ],
                    200
                ),
                JAW_TONES[k % JAW_TONES.length],
                k % 5 === 0 ? 2 : 1,
                0.88
            )
        }
        both(() => {
            for (let j = 0; j < 9; j++)
                line(
                    `M${8 + j * 15} ${chin(8 + j * 15) + 2} q${-4 - j} -20 ${4 + j * 1.2} -${34 - j}`,
                    j % 2 ? JADE : GOLD,
                    1.5,
                    0.9
                )
        })
        pen.g.restore()
        for (let k = 0; k < 6; k++)
            paint(
                trace(JAW_HALF - k * 0.4, (x) => [x, lowerLip(x) + k * 2.6]),
                k === 0 || k === 5 ? GOLD : k % 2 ? CORAL : PINK,
                k === 0 ? 2.6 : 1.9,
                1
            )
        paint(shape, GOLD, 2.7, 1)
        for (const [index, x] of [27, 61, 94, 126, 154].entries()) {
            const length = [18, 24, 42, 62, 30][index]
            both(() => fang(x, lowerLip(x) + 5, length * 0.34 + 5, -length, x * 0.04))
        }
        both(() => {
            spots(6, (i) => [18 + i * 26, lowerLip(18 + i * 26) + 31 - i * 1.5, 2.4 + (i % 2)])
            for (let j = 0; j < 5; j++) {
                const x = 12 + j * 27
                const y = chin(x)
                line(
                    `M${x} ${y} q${5 + j * 2} 13 ${-2 + j * 3} ${30 - j * 3}`,
                    j % 2 ? CORAL : JADE,
                    2.2
                )
                dot(x - 2 + j * 3, y + 30 - j * 3, 2.6, IVORY)
            }
        })
    }

    for (const step of [water, noise, fins, skull, mandible]) {
        step()
        await nextTask()
    }

    return { sky, crown, fin, head, jaw, grain }
}
