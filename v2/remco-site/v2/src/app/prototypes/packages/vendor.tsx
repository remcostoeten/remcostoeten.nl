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

function vendor(p: Parameters<Scene>[0], layer: Parameters<Scene>[1]) {
    const { arc, dot, line, segment, both, glow, lettering } = p
    const cabinet = layer(() => {
        both(() => {
            for (let j = 0; j < 4; j++) {
                const d = `M108 ${188 + j * 22} C${284 + j * 16} 340 ${198 + j * 22} ${82 - j * 12} ${148 + j * 21} ${119 - j * 14}Q${121 + j * 21} ${150 - j * 14} ${178 + j * 19} ${168 - j * 14}`
                line(d, GOLD, 9)
                line(d, INK, 7)
                line(d, j % 2 ? PINK : JADE, 3)
                arc(178 + j * 19, 168 - j * 14, 9, GOLD, 1, 1, WINE)
                dot(178 + j * 19, 168 - j * 14, 5, IVORY)
            }
        })
        line('M-137 368V143C-137 -4 137 -4 137 143V368Z', IVORY, 2, 1, WINE)
        for (let j = 0; j < 14; j++) {
            const r = 134 - j * 3
            line(
                `M${-r} 364V143 C${-r} ${143 - r * 1.08} ${r} ${143 - r * 1.08} ${r} 143V364`,
                j % 4 ? CORAL : GOLD,
                1.3
            )
        }
        line('M-97 129H97V360H-97Z', GOLD, 2, 1, INK)
        line('M-74 269H74V358H-74Z', JADE, 1, 1, SEA)
        lettering('npm', 0, 93, 33, IVORY)
        both(() => {
            for (let j = 0; j < 13; j++) arc(114, 143 + j * 16, 4, IVORY, 1, 1, INK)
            for (let j = 0; j < 9; j++) segment(20 + j * 8, 378, 23 + j * 8, 387, CORAL, 2)
        })
        for (let i = 0; i < 3; i++) {
            p.g.save()
            p.g.translate((i - 1) * 60, 189)
            p.g.scale(0.54, 0.54)
            parcel(p, 0, 0)
            p.g.restore()
        }
        line('M-95 234H95M-95 240H95M-143 369H143V379H-143Z', GOLD, 2, 1, WINE)
    })
    return (x: number, y: number, a: number, t: number) => {
        cabinet()
        const pos = Math.round(x * 1.45) * 60
        glow(pos, 180, 69, JADE, 0.5)
        line(`M${pos - 25} 137v19l-7 11v28l11 9M${pos + 25} 137v19l7 11v28l-11 9`, IVORY, 2)
        for (const s of [-1, 1])
            for (let i = 0; i < 13; i++) {
                const k = 0.5 + 0.5 * Math.sin(i * 0.57 - t * 4 + s * x + y)
                dot(s * 114, 143 + i * 16, 3.8, JADE, k)
            }
        p.g.save()
        p.g.clip(new Path2D('M-73 270H73V441H-73Z'))
        parcel(p, 0, 234 + 98 * a)
        p.g.restore()
        const h = 87 * (1 - a)
        line(`M-73 269h146v${h}h-146Z`, GOLD, 1, 1, WINE)
        for (let i = 0; i < h; i += 5) segment(-71, 269 + i, 71, 269 + i, CORAL, 1)
        if (a < 0.3) lettering('↓  install', 0, 309, 15, IVORY)
    }
}
export function Vendor() {
    return <Engraving scene={vendor} label='Dispense an npm package' />
}
