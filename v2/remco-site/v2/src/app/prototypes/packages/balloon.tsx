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

function flight(p: Parameters<Scene>[0], layer: Parameters<Scene>[1]) {
    const { both, line, arc, dot, segment, glow } = p
    const silk = layer(() => {
        const outline = 'M0 25C-115 25 -169 124 -79 202L-32 248H32L79 202C169 124 115 25 0 25Z'
        line(outline, GOLD, 2, 1, WINE)
        p.g.save()
        p.g.clip(new Path2D(outline))
        both(() => {
            for (let i = 0; i < 88; i++) {
                const k = Math.sin((i / 87) * Math.PI * 0.5)
                line(
                    `M0 25C${115 * k} 25 ${169 * k} 124 ${79 * k} 202L${32 * k} 248`,
                    Math.floor(i / 14) % 2 ? CORAL : JADE,
                    i % 3 ? 0.7 : 1.6,
                    0.82
                )
            }
            for (let i = 0; i < 64; i++)
                line(`M0 ${i * 3.6 + 40}Q80 ${i * 3.6 + 41} 133 ${i * 3.6}`, GOLD, 0.55, 0.42)
            for (let i = 0; i < 7; i++) {
                const k = Math.sin((i / 6) * Math.PI * 0.5)
                line(`M0 25C${115 * k} 25 ${169 * k} 124 ${79 * k} 202L${32 * k} 248`, IVORY, 1.4)
            }
            line('M0 118Q52 127 129 104L129 139Q75 177 0 169Z', GOLD, 1.5, 1, SEA)
            for (let j = 0; j < 7; j++) {
                const x = j * 18,
                    y = 145 - x * x * 0.0016
                line(`M${x} ${y - 17}l8 17 -8 17 -8 -17Z`, GOLD, 1, 1, WINE)
                dot(x, y, 3, IVORY)
            }
            for (let j = 0; j < 3; j++)
                line(`M0 ${74 + j * 3}Q42 ${132 + j * 3} 76 72Q107 112 118 75`, GOLD, 1)
        })
        p.g.restore()
        arc(0, 144, 36, GOLD, 2, 1, INK)
        for (let i = 0; i < 42; i++) {
            const a = i * 0.15
            segment(
                25 * Math.cos(a),
                144 + 25 * Math.sin(a),
                32 * Math.cos(a),
                144 + 32 * Math.sin(a),
                CORAL,
                1.6
            )
        }
        p.lettering('npm', 0, 144, 18, IVORY)
        line('M-34 240H34L29 254H-29Z', GOLD, 2, 1, WINE)
        for (let i = -28; i <= 28; i += 4) segment(i, 242, i, 252, PINK, 1)
    })
    const clouds = layer(() => {
        both(() => {
            for (let j = 0; j < 3; j++) {
                p.g.translate(j === 0 ? 142 : 37, j === 0 ? 212 : j === 1 ? -96 : 181)
                for (let i = 0; i < 32; i++)
                    line(
                        `M${-35 + i * 0.7} ${i * 1.6}q22 -25 44 -15c17 -57 80 -64 96 -20q57 -30 100 8`,
                        i % 6 ? JADE : GOLD,
                        0.85,
                        0.58
                    )
            }
        })
    })
    return (x: number, y: number, a: number, t: number) => {
        p.g.save()
        p.g.translate(-x * 38, Math.sin(t * 0.6) * 8)
        clouds()
        p.g.restore()
        p.g.translate(77 * x, 28 + 20 * y - 23 * a + 7 * Math.sin(t))
        p.g.rotate(0.09 * x)
        silk()
        const drop = 310 + a * 69
        const drift = -x * 44 + Math.sin(t * 1.8) * 10
        glow(0, 255, 42, CORAL, 0.8)
        for (const s of [-1, 1]) {
            segment(s * 26, 254, drift + s * 41, drop - 19, IVORY, 1.4)
            segment(s * 17, 254, drift, drop - 38, GOLD, 1)
        }
        parcel(p, drift, drop)
    }
}
export function Balloon() {
    return <Engraving label='Lower the package from the balloon' scene={flight} />
}
