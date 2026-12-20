import { CORAL, GOLD, INK, IVORY, JADE, PINK, SEA, WINE } from '../../data/portrait-scene'
import { createRandom, TAU } from './math'
import { context, type Pen, surface } from './pen'

const { PI, cos, sin } = Math

const GRAIN_WIDTH = 320
const GRAIN_HEIGHT = 200
const GRAIN_TILES = 3

type Key = { x: number; y: number; angle: number; ch: string; c: string }
type Nerve = { p: Path2D; c: string; w: number; phase: number; matrix: DOMMatrix }

/**
 * @name createEngraving
 * @description Prepares the parts that never change: the radiating field, the bust, the brain with its keyboard, the irises and the paper grain. Each step draws one of them, so the caller can spread the work over several tasks.
 * @example const engraving = createEngraving(pen)
 * for (const step of engraving.steps) step()
 */
export function createEngraving(pen: Pen) {
    const { sheet, begin, paint, line, arc, dot, stroke, segment, glow, both, star, lettering } =
        pen
    const random = createRandom(261218)
    const sky = sheet()
    const engraving = sheet()
    const grain = sheet()
    const nerves: Nerve[] = []
    const keys: Key[] = []
    const irises: HTMLCanvasElement[] = []

    function firmament() {
        begin(sky)
        glow(0, 193, 338, CORAL, 0.17)
        both(() => {
            glow(172, 170, 172, PINK, 0.135)
            glow(158, 288, 120, JADE, 0.14)
            for (let j = 0; j < 20; j++) {
                const y = 172 + j * 6.4
                line(
                    'M80 ' +
                        y +
                        ' C211 ' +
                        (y + 78) +
                        ' 230 ' +
                        (140 + j * 12) +
                        ' 430 ' +
                        (38 + j * 15),
                    j % 4 ? JADE : GOLD,
                    0.7,
                    0.24
                )
            }
            for (let j = 0; j < 28; j++) {
                line(
                    'M68 ' +
                        (238 + j * 3) +
                        'C208 ' +
                        (423 - j * 4) +
                        ' 227 ' +
                        (149 + j * 5) +
                        ' 436 ' +
                        (265 + j * 6),
                    j % 5 ? CORAL : GOLD,
                    j % 6 ? 0.8 : 1.75,
                    0.34
                )
            }
        })
        pen.g.save()
        pen.g.translate(0, 203)
        for (let i = 0; i < 516; i++) {
            const a = (TAU * i) / 516,
                r = 143 + 24 * sin(19 * a) + random() * 20,
                end = 241 + random() * 195
            segment(
                cos(a) * r,
                sin(a) * r,
                cos(a) * end,
                sin(a) * end,
                i % 5 ? GOLD : CORAL,
                i % 7 ? 0.52 : 1.7,
                0.12 + random() * 0.27
            )
        }
        for (let k = 0; k < 32; k++) {
            pen.g.beginPath()
            for (let i = 0; i <= 1200; i++) {
                const a = (TAU * i) / 1200
                const r =
                    168 +
                    k * 3.1 +
                    (17 + k * 0.98) * cos(a * 16 + 0.08 * k) +
                    7 * sin(32 * a + 0.18 * k)
                pen.g.lineTo(r * cos(a), r * sin(a))
            }
            stroke(
                k % 7 === 0 ? GOLD : k < 12 ? PINK : k < 24 ? CORAL : JADE,
                k % 8 === 0 ? 1.5 : 0.78,
                0.5 - k * 0.008
            )
        }
        for (const r of [157, 162, 165, 180, 185, 188, 216, 219, 251, 260, 307]) {
            arc(
                0,
                0,
                r,
                r === 180 || r === 219 ? CORAL : GOLD,
                r === 180 || r === 216 ? 1.9 : 0.7,
                0.52
            )
        }
        for (let i = 0; i < 48; i++) {
            pen.g.save()
            pen.g.rotate((TAU * i) / 48)
            const long = i % 3 === 0
            const h = long ? 330 : 259
            for (let j = 0; j < 6; j++) {
                const b = 17 - j * 2
                line(
                    'M0 166 Q' + b + ' 227 0 ' + (h - j * 7) + ' Q' + -b + ' 227 0 166',
                    long ? GOLD : JADE,
                    j ? 0.55 : 1.3,
                    long ? 0.36 : 0.28
                )
            }
            arc(0, 185, 2.4, GOLD, 0.8, 0.8, INK)
            if (long) {
                star(0, 275, 7, GOLD, 0.84)
                arc(0, 275, 10, GOLD, 0.7, 0.62)
                for (let j = 0; j < 8; j++) dot(0, 296 + 5 * j, 1.3 - j * 0.1, CORAL, 0.9)
            }
            pen.g.restore()
        }
        for (let j = 0; j < 150; j++) {
            const a = (j * TAU) / 150
            dot(cos(a) * 211, sin(a) * 211, 1.4, j % 3 ? GOLD : JADE, 0.81)
            segment(cos(a) * 191, sin(a) * 191, cos(a) * 199, sin(a) * 199, GOLD, 0.9, 0.51)
        }
        pen.g.restore()
        for (let i = 0; i < 2000; i++) {
            const x = random() * 800 - 400,
                y = random() * 465
            if (i % 69 === 0) star(x, y, random() * 4 + 1, GOLD, 0.8)
            else dot(x, y, 0.23 + random() * 0.81, i % 3 ? GOLD : JADE, random() * 0.65)
        }
    }

    function texture() {
        const speck = surface(GRAIN_WIDTH, GRAIN_HEIGHT)
        const noise = context(speck)
        const pixels = noise.createImageData(GRAIN_WIDTH, GRAIN_HEIGHT)
        for (let i = 0; i < pixels.data.length; i += 4) {
            const value = random() * 255
            pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = value
            pixels.data[i + 3] = value > 145 ? 16 : 37
        }
        noise.putImageData(pixels, 0, 0)
        const brush = context(grain)
        const tile = brush.createPattern(speck, 'repeat')
        if (!tile) return
        const scale = grain.width / GRAIN_WIDTH / GRAIN_TILES
        brush.scale(scale, scale)
        brush.fillStyle = tile
        brush.fillRect(0, 0, GRAIN_WIDTH * GRAIN_TILES, GRAIN_HEIGHT * GRAIN_TILES)
    }

    function fiber(d: string, c: string, w: number, phase: number) {
        const p = new Path2D(d)
        paint(p, INK, w + 3, 1)
        paint(p, c, w, 0.71)
        nerves.push({ p, c, w, phase, matrix: pen.g.getTransform() })
    }

    function portrait() {
        begin(engraving)
        both(() => {
            line('M0 277L76 283 Q68 353 95 368 C133 389 234 386 317 503H0', GOLD, 2, 1, INK)
            for (let i = 0; i < 25; i++) {
                line(
                    'M' +
                        (75 - 2.8 * i) +
                        ' 299 Q' +
                        (58 - i * 2.7) +
                        ' ' +
                        (360 + i * 4) +
                        ' ' +
                        (129 + i * 3) +
                        ' ' +
                        (381 + i * 4) +
                        ' T326 506',
                    i % 4 ? CORAL : GOLD,
                    i % 6 ? 0.92 : 2.1,
                    0.8
                )
            }
            for (let i = 0; i < 19; i++) {
                line(
                    'M1 ' +
                        (356 + i * 6) +
                        ' Q' +
                        (51 + i * 3) +
                        ' ' +
                        (419 + i * 4) +
                        ' ' +
                        (153 + i * 5) +
                        ' ' +
                        (397 + i * 6),
                    JADE,
                    1,
                    0.62
                )
            }
            for (let j = 0; j < 4; j++)
                fiber(
                    'M' +
                        (26 + j * 12) +
                        ' 319 C32 420 ' +
                        (196 - j * 28) +
                        ' 378 257 ' +
                        (479 + j * 17),
                    j % 2 ? JADE : GOLD,
                    1.7,
                    j * 0.18
                )
            line(
                'M0 49 C116 37 151 121 125 212 C153 189 146 248 128 267 Q124 278 110 275 C102 307 77 326 38 351 Q23 361 0 360',
                GOLD,
                2.9,
                1,
                INK
            )
            glow(78, 245, 80, CORAL, 0.28)
            for (let j = 0; j < 7; j++) {
                line(
                    'M117 ' +
                        (226 + 4 * j) +
                        ' C' +
                        (153 - j * 3) +
                        ' ' +
                        (170 + j * 7) +
                        ' 140 ' +
                        (265 - j * 3) +
                        ' ' +
                        (114 + j) +
                        ' ' +
                        (270 - j * 3),
                    j % 2 ? CORAL : GOLD,
                    1.3,
                    0.89
                )
            }
            line('M119 255Q137 226 122 236Q116 239 122 246', JADE, 2)
            for (let i = 0; i < 16; i++) {
                line(
                    'M' +
                        (128 - i * 1.55) +
                        ' 180 Q' +
                        (113 - i * 1.2) +
                        ' ' +
                        (281 - i * 2) +
                        ' ' +
                        (88 - i * 1.7) +
                        ' ' +
                        (302 - i) +
                        ' Q' +
                        (27 - i * 0.6) +
                        ' ' +
                        (361 - i * 1.2) +
                        ' 0 ' +
                        (356 - i * 1.29),
                    i % 4 === 0 ? CORAL : GOLD,
                    i % 6 ? 0.9 : 1.7,
                    0.65
                )
            }
            for (let i = 0; i < 19; i++) {
                line(
                    'M' +
                        (8 + i * 1.07) +
                        ' ' +
                        (216 + i * 0.87) +
                        ' Q' +
                        (55 + i * 0.92) +
                        ' ' +
                        (155 + i * 2.9) +
                        ' ' +
                        (123 - i * 0.94) +
                        ' ' +
                        (194 + i * 1.76),
                    i % 3 ? GOLD : CORAL,
                    i % 5 ? 1 : 2,
                    0.83
                )
            }
            line('M17 228 Q49 183 114 218 Q69 201 17 228', GOLD, 1, 0.97, CORAL)
            line('M16 235 Q48 193 111 223 Q99 255 74 260 Q46 264 16 235', CORAL, 1.5, 1, INK)
            for (let i = 0; i < 14; i++) {
                line(
                    'M' +
                        (25 + i * 0.82) +
                        ' ' +
                        (244 + i * 2.5) +
                        ' Q' +
                        (76 + i) +
                        ' ' +
                        (284 + i * 2.9) +
                        ' ' +
                        (107 - i * 0.9) +
                        ' ' +
                        (229 + i * 2.63),
                    i % 4 === 0 ? JADE : GOLD,
                    i % 4 ? 0.83 : 1.67,
                    0.81
                )
            }
            for (let i = 0; i < 17; i++) {
                line(
                    'M' +
                        (105 - i * 1.22) +
                        ' ' +
                        (252 + i * 2.17) +
                        ' Q' +
                        (90 - i * 0.93) +
                        ' ' +
                        (274 + i * 1.5) +
                        ' ' +
                        (53 - i * 0.68) +
                        ' ' +
                        (289 + i * 1.57),
                    i % 5 ? CORAL : GOLD,
                    0.85,
                    0.77
                )
            }
            for (let i = 0; i < 9; i++) {
                line(
                    'M' +
                        (7 + i * 2.12) +
                        ' 229 Q' +
                        (6 + i * 1.2) +
                        ' 256 ' +
                        (19 + i * 2.55) +
                        ' ' +
                        (280 + i * 0.4) +
                        ' Q' +
                        (21 + i * 2.5) +
                        ' ' +
                        (293 + i * 0.68) +
                        ' 0 ' +
                        (289 + i * 0.9),
                    i % 3 ? GOLD : CORAL,
                    1,
                    0.86
                )
            }
            line('M0 287Q7 287 15 282Q32 279 30 290 Q22 286 16 291Q8 298 0 296', GOLD, 1.65, 1, INK)
            line('M9 293Q23 278 26 288Q18 287 9 293', CORAL, 1, 0.92, CORAL)
            for (let i = 0; i < 9; i++) {
                line(
                    'M' +
                        (32 + i * 2) +
                        ' ' +
                        (275 + i * 0.56) +
                        ' Q' +
                        (38 + i * 2.2) +
                        ' ' +
                        (292 + i) +
                        ' ' +
                        (49 + i * 1.77) +
                        ' ' +
                        (311 - i * 0.8),
                    i % 2 ? CORAL : GOLD,
                    1,
                    0.65
                )
            }
            for (let i = 0; i < 5; i++)
                line('M' + (2 + i * 3) + ' 297 L' + (2 + i * 4) + ' 306', GOLD, 0.77, 0.71)
            line('M0 309Q8 304 18 308Q30 314 44 311Q29 328 0 328', CORAL, 1.3, 1, WINE)
            for (let j = 0; j < 6; j++) {
                line(
                    'M0 ' + (309 + j * 3.1) + 'Q' + (10 + j) + ' ' + (302 + j * 5.2) + ' 41 312',
                    j === 2 ? IVORY : PINK,
                    j === 2 ? 1.9 : 0.9,
                    0.96
                )
            }
            for (let i = 0; i < 11; i++) {
                line(
                    'M' +
                        (47 + i * 1.85) +
                        ' ' +
                        (316 - i * 0.6) +
                        'Q' +
                        (20 + i) +
                        ' ' +
                        (337 + i * 2) +
                        ' 0 ' +
                        (331 + i * 2),
                    i % 3 ? GOLD : CORAL,
                    0.85,
                    0.76
                )
            }
            fiber('M10 178Q18 199 8 222L8 256Q9 268 16 277', GOLD, 1.2, 0.15)
            fiber(
                'M130 155 Q105 166 113 206 C118 259 87 259 65 270 L45 290 Q50 315 15 339 Q10 370 44 400',
                JADE,
                1.6,
                0.03
            )
            fiber('M103 182Q66 171 30 203 L18 225', PINK, 1.45, 0.65)
            fiber(
                'M125 204 Q122 269 94 283 Q73 288 66 302 L29 340 L17 368 Q22 389 94 430',
                CORAL,
                1.8,
                0.34
            )
            for (let j = 0; j < 7; j++) {
                const x = 75 + j * 5.22,
                    y = 271 - j * 4.7
                dot(x, y, 1.58, GOLD)
                arc(x, y, 2.95, CORAL, 0.68)
            }
            for (let j = 0; j < 72; j++) {
                const a = random() * TAU,
                    r = random()
                dot(68 + 33 * r * cos(a), 229 + 22 * r * sin(a), 0.57, IVORY, 0.74)
            }
        })
        for (let j = 0; j < 16; j++) {
            const r = 3 + sin(j * 0.37) * 2
            arc(0, 359 + j * 7, r + 2, j % 2 ? JADE : GOLD, 1.2, 0.9, INK)
        }
        for (let i = 0; i < 6; i++) {
            line(
                'M0 ' +
                    (178 + i * 6) +
                    ' Q' +
                    (26 - i * 3) +
                    ' ' +
                    (198 + i * 4) +
                    ' 0 ' +
                    (228 - i * 1.4) +
                    ' Q' +
                    (-26 + i * 3) +
                    ' ' +
                    (198 + i * 4) +
                    ' 0 ' +
                    (178 + i * 6),
                i % 2 ? JADE : GOLD,
                1.2,
                1,
                INK
            )
        }
        star(0, 207, 5, IVORY, 1)
    }

    function fold(d: string, c: string) {
        const p = new Path2D(d)
        paint(p, INK, 19, 1)
        paint(p, c, 16, 0.91)
        paint(p, INK, 13, 0.97)
        paint(p, c, 10, 0.7)
        paint(p, WINE, 8, 0.95)
        paint(p, c, 4.8, 0.36)
        paint(p, GOLD, 1.15, 0.88)
        pen.g.setLineDash([0.5, 4.2])
        paint(p, c, 2.4, 0.93)
        pen.g.setLineDash([])
    }

    function cortex() {
        begin(engraving)
        both(() => {
            line(
                'M0 25 C28 14 48 20 60 29 Q92 30 109 56 Q133 63 139 93 Q160 109 151 135 Q166 161 143 179 Q144 203 116 207 C87 189 64 199 43 191 Q18 199 0 189',
                GOLD,
                2.1,
                1,
                INK
            )
            glow(78, 100, 92, PINK, 0.23)
            fold('M10 34C31 19 44 27 53 34S81 33 94 55S122 64 127 92S147 104 142 122', CORAL)
            fold('M7 56 Q4 27 29 30 Q55 34 68 55', PINK)
            fold('M59 86 Q85 72 105 93 C136 121 97 126 116 154 Q132 174 119 188', PINK)
            fold('M111 81 C122 109 151 113 138 142 Q131 153 139 158 Q152 172 123 180', JADE)
            fold(
                'M130 119 C118 137 123 141 129 149 Q132 163 113 166 C100 168 112 193 126 193',
                CORAL
            )
            fold('M65 103 Q96 94 103 113 C109 134 88 135 91 151 Q91 169 105 175', CORAL)
            fold('M18 96 C53 72 79 90 83 117 C85 145 54 142 46 159', JADE)
            fold('M5 172 C25 200 47 171 73 175 Q96 178 101 188', PINK)
            fold('M7 85 Q24 75 55 95 Q74 111 59 129 Q47 148 15 144', CORAL)
            fiber('M9 34 Q45 22 78 54 L121 94 Q148 126 132 147 L140 167 L119 181', GOLD, 1.3, 0.24)
            fiber('M27 130L51 122L68 106Q78 94 91 105Q112 120 93 141L84 165L68 182', JADE, 1.7, 0.7)
            for (let i = 0; i < 8; i++) {
                line(
                    'M0 ' +
                        (133 + i * 3) +
                        ' Q42 ' +
                        (145 + i * 3) +
                        ' ' +
                        (74 + 3 * i) +
                        ' ' +
                        (116 + 2 * i),
                    i % 2 ? GOLD : CORAL,
                    1,
                    0.89
                )
            }
            for (let i = 0; i < 19; i++) {
                const a = (i / 18) * 1.37
                segment(
                    56 * sin(a),
                    117 - 25 * cos(a),
                    67 * sin(a),
                    117 - 37 * cos(a),
                    i % 3 ? GOLD : CORAL,
                    1.3,
                    0.9
                )
            }
        })
        for (let j = 0; j < 2; j++) {
            const chars = j ? 'ASDFGHJKL' : 'QWERTYUIOP'
            const rad = j ? 114 : 136,
                step = j ? 0.187 : 0.169
            pen.g.save()
            pen.g.translate(0, 183)
            pen.g.beginPath()
            pen.g.arc(
                0,
                0,
                rad,
                -PI / 2 - step * chars.length * 0.5,
                -PI / 2 + step * chars.length * 0.5
            )
            stroke(INK, 23)
            pen.g.restore()
            for (let i = 0; i < chars.length; i++) {
                const angle = (i - (chars.length - 1) / 2) * step
                const x = sin(angle) * rad,
                    y = 183 - cos(angle) * rad
                const key = { x, y, angle, ch: chars[i], c: j ? JADE : GOLD }
                keys.push(key)
                cap(key, 0)
            }
        }
        line('M-91 130 Q0 178 91 130 L83 159 Q0 207 -83 159Z', GOLD, 1.6, 1, INK)
        for (let j = 0; j < 3; j++) {
            line(
                'M-83 ' + (159 + j * 3) + ' Q0 ' + (207 + j * 3) + ' 83 ' + (159 + j * 3),
                j % 2 ? CORAL : GOLD,
                1,
                0.76
            )
        }
        line('M-85 135Q0 181 85 135', CORAL, 1.4, 0.97)
        for (let j = 0; j < 5; j++) {
            const h = 32 + j * 3.25,
                b = 49 + j * 4
            line(
                'M-' +
                    b +
                    ' 117 Q0 ' +
                    (117 - h * 1.5) +
                    ' ' +
                    b +
                    ' 117 Q0 ' +
                    (117 + h * 1.42) +
                    ' -' +
                    b +
                    ' 117Z',
                j % 2 ? PINK : GOLD,
                j ? 1.25 : 2.3,
                0.88,
                j ? undefined : INK
            )
        }
        both(() => {
            for (let i = 0; i < 12; i++) {
                const x = 62 + i * 2.5
                dot(x, 128 - i * 1.8, 1.55 - i * 0.075, i % 2 ? IVORY : PINK)
            }
        })
    }

    function cap(key: Key, light: number) {
        pen.g.save()
        pen.g.translate(key.x, key.y + light * 1.8)
        pen.g.rotate(key.angle)
        const p = new Path2D('M-9 -9 Q-11 -9 -10 -6L-8 7Q-8 9 -6 9H6Q8 9 8 7L10 -6Q11 -9 9 -9Z')
        if (light) glow(0, 0, 23, key.c, 0.75 * light)
        paint(p, INK, 4, 1, INK)
        paint(p, key.c, 1.35, 0.86, light > 0.3 ? key.c : INK)
        line('M-7 6H7', key.c, 1, 0.65)
        lettering(key.ch, 0, -0.7, 12.4, light > 0.3 ? INK : IVORY)
        pen.g.restore()
    }

    function eyes() {
        irises.push(makeIris(JADE, CORAL), makeIris(PINK, GOLD))
    }

    function makeIris(c: string, alt: string) {
        const img = sheet(60, 60)
        begin(img)
        pen.g.translate(0, 30)
        arc(0, 0, 21, INK, 3.8, 1, INK)
        arc(0, 0, 19, c, 2, 1, SEA)
        for (let j = 0; j < 110; j++) {
            const a = (j * TAU) / 110,
                r = 8 + random() * 5
            segment(
                cos(a) * r,
                sin(a) * r,
                cos(a + 0.056) * 18,
                sin(a + 0.056) * 18,
                j % 4 ? c : alt,
                0.65 + random() * 0.92,
                0.54 + random() * 0.46
            )
        }
        arc(0, 0, 17.4, IVORY, 0.7, 0.85)
        arc(0, 0, 13, alt, 1.55, 0.97)
        arc(0, 0, 10.6, GOLD, 1, 0.88, INK)
        for (let j = 0; j < 25; j++)
            dot(cos((j * TAU) / 25) * 15, sin((j * TAU) / 25) * 15, 0.76, IVORY, 0.96)
        return img
    }

    return {
        sky,
        bust: engraving,
        grain,
        nerves,
        keys,
        cap,
        irises,
        steps: [firmament, texture, portrait, cortex, eyes]
    }
}

export type Engraving = ReturnType<typeof createEngraving>
