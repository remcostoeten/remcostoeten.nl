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

function ocean(p: Parameters<Scene>[0], layer: Parameters<Scene>[1]) {
    const { both, line, arc, dot, segment, glow } = p
    const mantle = layer(() => {
        const shape =
            'M0 238C-122 229 -70 170 -104 116C-152 -18 152 -18 104 116C70 170 122 229 0 238Z'
        line(shape, GOLD, 2, 1, WINE)
        p.g.save()
        p.g.clip(new Path2D(shape))
        both(() => {
            for (let i = 0; i < 60; i++) {
                const x = i * 2.7
                line(
                    `M${x * 0.3} 5C${x * 1.7} 60 ${x * 0.34} 128 ${x} 250`,
                    i % 5 ? CORAL : GOLD,
                    1,
                    0.85
                )
            }
            for (let i = 0; i < 44; i++) line(`M0 ${i * 5 + 17}q55 0 110 43`, PINK, 0.8, 0.58)
        })
        p.g.restore()
        both(() => {
            for (let i = 0; i < 14; i++) arc(59, 168, 28 + i * 1.7, i % 3 ? CORAL : GOLD, 0.9, 0.95)
            arc(59, 168, 29, IVORY, 2, 1, SEA)
            for (let i = 0; i < 64; i++) {
                const a = i * 0.098
                segment(
                    59 + 14 * Math.cos(a),
                    168 + 14 * Math.sin(a),
                    59 + 26 * Math.cos(a),
                    168 + 26 * Math.sin(a),
                    JADE,
                    1.3
                )
            }
        })
    })
    const arms = layer(() => {
        both(() => {
            for (const d of [
                'M28 199C145 274 111 99 192 108S275 211 229 196Q202 183 224 165',
                'M27 218C187 340 234 169 296 232S264 336 252 292Q248 274 267 270',
                'M33 227C87 225 130 378 195 343S163 278 170 317'
            ]) {
                line(d, INK, 37)
                for (let i = 16; i >= 1; i--)
                    line(d, i % 3 === 0 ? GOLD : i % 2 ? CORAL : WINE, i * 2, 0.94)
                p.g.setLineDash([0.1, 12])
                line(d, INK, 8)
                line(d, JADE, 4)
                p.g.setLineDash([])
            }
        })
    })
    return (x: number, y: number, a: number, t: number) => {
        const lift = 65 * a
        p.g.translate(x * 16, 29 + Math.sin(t * 1.5) * 5 + y * 9)
        p.g.save()
        p.g.translate(0, 200)
        p.g.scale(1 + 0.025 * Math.sin(t * 1.9), 1 + 0.035 * Math.cos(t * 1.9))
        p.g.translate(0, -200)
        arms()
        p.g.restore()
        mantle()
        for (const s of [-1, 1]) {
            const u = s * 59 + x * 11,
                v = 168 + y * 10 + 5 * a
            arc(u, v, 15, JADE, 1, 1, INK)
            dot(u - 5, v - 6, 4, IVORY)
        }
        glow(0, 307 - lift, 104, CORAL, 0.34)
        parcel(p, 0, 324 - lift)
        both(() => {
            const d = `M20 220C135 231 102 ${370 - lift} 32 ${335 - lift}Q9 ${323 - lift} 30 ${309 - lift}`
            line(d, INK, 28)
            for (let i = 12; i > 0; i--) line(d, i % 3 ? CORAL : GOLD, i * 2, 0.65)
            p.g.setLineDash([0.1, 11])
            line(d, INK, 7)
            line(d, IVORY, 3)
            p.g.setLineDash([])
        })
    }
}
export function Octopus() {
    return <Engraving label='Have the octopus pull the parcel closer' scene={ocean} />
}
