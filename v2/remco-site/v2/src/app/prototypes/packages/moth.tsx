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

import { Engraving, parcel, type Scene } from './engraving'

function wings(p: Parameters<Scene>[0], layer: Parameters<Scene>[1]) {
    const { both, line, arc, dot, segment, glow } = p
    const wing = layer(() => {
        const shape =
            'M8 188C62 101 196 57 294 66 Q316 68 289 121 C263 181 240 211 192 221 C247 267 190 325 159 323 Q124 333 166 410 Q90 384 66 302 Q30 292 8 222Z'
        line(shape, GOLD, 2, 1, WINE)
        p.g.save()
        p.g.clip(new Path2D(shape))
        for (let i = 0; i < 184; i++) {
            const a = i / 77 - 0.65
            const u = 345 * Math.cos(a),
                v = 201 + 300 * Math.sin(a)
            line(
                `M0 206 Q${u * 0.55} ${v * 0.36 + 89} ${u} ${v}`,
                i % 9 === 0 ? IVORY : i < 55 ? CORAL : PINK,
                i % 9 === 0 ? 1.9 : 0.85,
                0.8
            )
        }
        for (let i = 0; i < 18; i++) {
            p.g.scale(0.984, 0.984)
            p.g.translate(0, 3.3)
            line(shape, i % 4 ? CORAL : GOLD, i % 4 ? 0.9 : 2, 0.95)
        }
        p.g.restore()
        for (const [x, y, r] of [
            [159, 153, 42],
            [115, 262, 26]
        ]) {
            glow(x, y, r * 1.6, JADE, 0.6)
            arc(x, y, r, GOLD, 2, 1, INK)
            for (let j = 0; j < 74; j++) {
                const a = j * 0.085
                segment(
                    x + r * 0.6 * Math.cos(a),
                    y + r * 0.6 * Math.sin(a),
                    x + r * 0.94 * Math.cos(a),
                    y + r * 0.94 * Math.sin(a),
                    j % 4 ? JADE : GOLD,
                    1.3
                )
            }
            arc(x, y, r * 0.54, IVORY, 1, 1, SEA)
            arc(x, y, r * 0.38, JADE, 1, 1, INK)
            dot(x - r * 0.16, y - r * 0.16, r * 0.1, IVORY)
        }
        for (let i = 0; i < 9; i++) arc(210 + i * 7, 188 - i * 10, 3.8 - i * 0.23, GOLD, 1, 1, INK)
    })
    const body = layer(() => {
        both(() => {
            for (let i = 0; i < 26; i++) {
                const t = i / 26
                const x = 88 * t * t + 12 * t,
                    y = 160 - 191 * t + 85 * t * t
                segment(x, y, x + 13 * t, y - 16, GOLD, 0.9)
                segment(x, y, x - 9 * t, y - 11, JADE, 0.8)
            }
            line('M0 160Q14 61 103 54M10 207L64 241L46 302M10 215L78 286L30 326', GOLD, 1.6)
        })
        for (let i = 16; i >= 0; i--) {
            const r = 21 - i * 0.78
            arc(0, 170 + i * 7, r, CORAL, 1.4, 1, WINE)
            arc(0, 169 + i * 7, r - 3, GOLD, 0.9)
        }
        both(() => {
            arc(11, 154, 8, IVORY, 1, 1, INK)
            dot(11, 154, 4, JADE)
        })
    })
    return (x: number, y: number, a: number, t: number) => {
        p.g.translate(x * 29, y * 21 + Math.sin(t * 2) * 5)
        p.g.rotate(x * 0.11)
        both(() => {
            p.g.scale(0.94 + 0.05 * Math.sin(t * 2.7) - a * 0.65, 1)
            wing()
        })
        body()
        parcel(p, 0, 326 - a * 76)
    }
}

export function Moth() {
    return <Engraving label='Fold the courier moth’s wings' scene={wings} />
}
