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

import { Engraving, type Scene } from './engraving'

function snail(p: Parameters<Scene>[0], layer: Parameters<Scene>[1]) {
    const { arc, dot, line, segment, glow } = p
    const home = layer(() => {
        p.g.translate(-41, 194)
        line('M-128 -73L0 -138L128 -73V74L0 139L-128 74Z', IVORY, 2, 1, WINE)
        for (let i = -125; i < 126; i += 3) {
            const y = Math.abs(i) * 0.507
            segment(i, -135 + y, i, -11 - y, GOLD, 1.2)
            segment(i, -5 - y, i, 136 - y, i < 0 ? CORAL : PINK, 1)
        }
        line('M-128 -73L0 -8L128 -73M0 -8V139', GOLD, 2)
        line('M-78 -98L49 -33V29L66 8L81 12V-49L-48 -113Z', IVORY, 1, 1, CORAL)
        p.g.transform(1, 0.51, 0, 1, -64, 31)
        arc(0, 0, 59, IVORY, 2, 1, INK)
        for (let j = 0; j < 170; j++) {
            const a = j * 0.115,
                r = 4 + j * 0.29
            segment(
                r * Math.cos(a),
                r * Math.sin(a),
                (r + 11) * Math.cos(a + 0.045),
                (r + 11) * Math.sin(a + 0.045),
                j % 4 ? JADE : GOLD,
                1.8
            )
        }
        dot(0, 0, 4, GOLD)
    })
    const foot = layer(() => {
        const d =
            'M-275 345C-177 325 -178 263 -92 270S79 325 109 222C146 92 270 172 208 246C151 310 198 352 67 358Q-124 373 -275 345Z'
        line(d, GOLD, 2, 1, SEA)
        p.g.save()
        p.g.clip(new Path2D(d))
        for (let i = 0; i < 53; i++) {
            line(
                `M-273 345 C-81 ${130 + i * 6} 140 ${401 + i * 3} ${125 + i * 2} 140`,
                i % 5 ? JADE : GOLD,
                0.9,
                0.8
            )
        }
        for (let i = -220; i < 152; i += 6) line(`M${i} 365q-8 -14 9 -34`, IVORY, 1, 0.6)
        p.g.restore()
        line('M171 212Q181 226 198 215', GOLD, 2)
        for (let j = 0; j < 18; j++)
            arc(-155 + j * 17, 322 + 8 * Math.sin(j * 0.33), 4, CORAL, 1, 1, WINE)
    })
    return (x: number, y: number, a: number, t: number) => {
        p.g.translate(x * 35, 12 + Math.sin(t) * 3)
        glow(-30, 192, 226, CORAL, 0.25)
        foot()
        for (const s of [-1, 1]) {
            const u = 162 + s * (51 - 31 * a) + x * 32,
                v = 89 + 18 * s + y * 26 + 90 * a + 5 * Math.sin(t * 2 + s)
            const d = `M${161 + s * 17} 184 Q${160 + s * 23} 137 ${u} ${v}`
            line(d, GOLD, 11)
            line(d, SEA, 9)
            line(d, JADE, 3)
            arc(u, v, 26, GOLD, 2, 1, INK)
            for (let i = 0; i < 33; i++)
                arc(u + 20 * Math.cos(i * 0.19), v + 20 * Math.sin(i * 0.19), 2, CORAL)
            arc(u + x * 8, v + y * 7, 12, IVORY, 1, 1, JADE)
            dot(u + x * 9, v + y * 8, 9, INK)
            dot(u + x * 9 - 3, v + y * 8 - 4, 3, IVORY)
        }
        p.g.translate(-41, 303)
        p.g.rotate(-0.16 * a + 0.035 * Math.sin(t * 2))
        p.g.translate(41, -303)
        home()
    }
}
export function Snail() {
    return <Engraving label='Retract the delivery snail’s eyes' scene={snail} />
}
