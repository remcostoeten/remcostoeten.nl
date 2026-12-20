import {
    CORAL,
    GOLD,
    IVORY,
    JADE,
    PINK,
    SEA,
    WINE
} from '@/core/components/blog/data/portrait-scene'

import { Engraving, parcel, type Scene } from './engraving'

function shell(p: Parameters<Scene>[0], layer: Parameters<Scene>[1]) {
    const { both, arc, dot, line, glow, segment } = p
    const fan = layer(() => {
        both(() => {
            for (let j = 6; j >= 0; j--) {
                p.g.save()
                p.g.translate(0, 296)
                p.g.rotate(j * 0.225)
                const r = 244 - j * j * 2.9
                const rib = `M0 0 Q-30 ${-r * 0.7} -29 ${-r + 15} Q-25 ${-r - 17} 0 ${-r - 18} Q25 ${-r - 17} 29 ${-r + 15} Q30 ${-r * 0.7} 0 0`
                line(rib, IVORY, 1.8, 1, WINE)
                for (let i = -13; i <= 13; i++) {
                    const h = r + 14 - i * i * 0.15
                    line(
                        `M0 0 Q${i * 2.9} ${-h * 0.73} ${i * 2} ${-h}`,
                        i % 5 === 0 ? GOLD : i < 0 ? PINK : CORAL,
                        1.1,
                        0.85
                    )
                }
                for (let i = 0; i < 32; i++) {
                    const y = -r + 10 + i * 5,
                        w = 26 - i * 0.5
                    line(
                        `M${-w} ${y}q${w} -19 ${w * 2} 0`,
                        i % 6 ? IVORY : JADE,
                        i % 6 ? 0.6 : 1.6,
                        0.6
                    )
                }
                arc(0, -r + 18, 11, GOLD, 1, 1, SEA)
                dot(0, -r + 18, 6, JADE)
                dot(-2, -r + 20, 2, IVORY)
                p.g.restore()
            }
        })
    })
    const base = layer(() => {
        for (let i = 0; i < 38; i++) {
            const w = 198 - i * 3
            line(
                `M${-w} ${283 + i * 2}Q0 ${335 + i * 2} ${w} ${283 + i * 2}`,
                i % 5 ? CORAL : GOLD,
                1.4
            )
        }
        both(() => {
            for (let j = 0; j < 12; j++) {
                const u = j * 17,
                    v = 310 - j * j * 0.2
                arc(u, v, 8, GOLD, 1.2, 1, SEA)
                dot(u, v, 4, JADE)
                dot(u - 1, v - 1, 2, IVORY)
            }
        })
    })
    return (x: number, y: number, a: number, t: number) => {
        p.g.translate(x * 16, 15 + y * 6)
        p.g.save()
        p.g.translate(0, 296)
        p.g.transform(1, 0, x * 0.12, 1 - 0.94 * a, 0, 0)
        p.g.translate(0, -296)
        fan()
        p.g.restore()
        const h = 211 + Math.sin(t * 2) * 6 + a * 96
        glow(0, h, 153, JADE, 0.95)
        p.g.save()
        p.g.translate(0, h)
        p.g.rotate(x * 0.36)
        p.g.scale(1.43 - a, 1.43 - a)
        for (let i = 0; i < 56; i++) {
            const b = i * 0.112 + t * 0.15,
                r = 60 + 6 * Math.sin(i * 7 + t)
            segment(54 * Math.cos(b), 54 * Math.sin(b), r * Math.cos(b), r * Math.sin(b), IVORY, 1)
        }
        parcel(p, 0, 0)
        p.g.restore()
        base()
    }
}
export function Shell() {
    return <Engraving scene={shell} label='Close the shell over the pearl package' />
}
