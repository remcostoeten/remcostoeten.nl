import { CORAL, GOLD, INK, IVORY, JADE, SEA } from '../../../data/portrait-scene'
import { clamp, TAU } from '../../portrait/math'
import type { Pen } from '../../portrait/pen'
import type { Design, Frame, Pointer } from '../design'
import { backing, cylinder, hatch, rings } from '../engrave'
import { rosette } from '../ornament'

const { cos, exp, hypot, max, PI, sin, sqrt } = Math

const RX = 118
const RY = 28
const TALL = 50
const TIERS = [224, 160, 96] as const
const LID = TIERS[2]
const ORBIT = { cx: 0, cy: 198, rx: 300, ry: 104 }
const QUERY_SECONDS = 1.6
const TRAVEL_SECONDS = 0.9
const ENGINES = [
    ['PG', 'PostgreSQL'],
    ['MY', 'MySQL'],
    ['MARIA', 'MariaDB'],
    ['CRDB', 'CockroachDB'],
    ['MSSQL', 'SQL Server'],
    ['LITE', 'SQLite'],
    ['LIBSQL', 'libSQL and Turso'],
    ['D1', 'Cloudflare D1'],
    ['DUCK', 'DuckDB'],
    ['REDIS', 'Redis'],
    ['VALKEY', 'Valkey'],
    ['FILES', 'CSV, JSON and Parquet']
] as const

function arc(x: number) {
    return RY * sqrt(max(0, 1 - (x / RX) ** 2))
}

function wall(top: number) {
    const path = new Path2D()
    path.moveTo(-RX, top)
    path.lineTo(-RX, top + TALL)
    path.ellipse(0, top + TALL, RX, RY, 0, PI, 0, true)
    path.lineTo(RX, top)
    path.ellipse(0, top, RX, RY, 0, 0, PI, false)
    path.closePath()
    return path
}

function lid(top: number) {
    const path = new Path2D()
    path.ellipse(0, top, RX, RY, 0, 0, TAU)
    return path
}

const stack = new Path2D()
for (const top of TIERS) {
    stack.addPath(wall(top))
    stack.addPath(lid(top))
}

function orbitPath(from: number, to: number) {
    const path = new Path2D()
    path.ellipse(ORBIT.cx, ORBIT.cy, ORBIT.rx, ORBIT.ry, 0, from, to)
    return path
}

function backdrop(pen: Pen) {
    rosette(pen, {
        cx: 0,
        cy: 190,
        inner: 160,
        outer: 400,
        colors: [GOLD, JADE, CORAL],
        seed: 4811,
        petals: 12
    })
    pen.glow(0, 300, 190, SEA, 0.35)
    pen.paint(orbitPath(0, TAU), GOLD, 0.6, 0.35)
    for (let i = 0; i < 180; i++) {
        const a = (TAU * i) / 180
        pen.dot(
            ORBIT.cx + cos(a) * (ORBIT.rx + 7),
            ORBIT.cy + sin(a) * (ORBIT.ry + 3),
            0.9,
            GOLD,
            0.4
        )
    }
}

function tier(top: number) {
    return (pen: Pen) => {
        const side = wall(top)
        backing(pen, side)
        hatch(pen, {
            clip: side,
            left: -RX,
            top: top - RY,
            right: RX,
            bottom: top + TALL + RY,
            spacing: 3.1,
            width: 2.3,
            color: GOLD,
            lift: arc,
            shade: cylinder(0, RX, 0.12)
        })
        for (let row = 1; row < 4; row++) {
            const y = top + (row * TALL) / 4
            pen.g.beginPath()
            for (let x = -RX; x <= RX; x += 3) pen.g.lineTo(x, y + arc(x))
            pen.stroke(JADE, 0.8, 0.7)
        }
        for (const x of [-RX * 0.42, RX * 0.18]) {
            pen.segment(x, top + arc(x), x, top + TALL + arc(x), CORAL, 0.7, 0.6)
        }
        pen.paint(side, CORAL, 1.1, 0.85)
        const face = lid(top)
        backing(pen, face)
        rings(pen, {
            clip: face,
            cx: 0,
            cy: top,
            from: 2,
            to: RX,
            spacing: 3.2,
            width: 1.5,
            color: GOLD,
            squash: RY / RX,
            shade: (x, y) => 0.4 + 0.45 * clamp(1 - hypot(x + 40, ((y - top) * RX) / RY + 10) / RX)
        })
        pen.paint(face, GOLD, 1.1, 0.85)
    }
}

function front(pen: Pen) {
    pen.paint(orbitPath(0.08, PI - 0.08), GOLD, 0.9, 0.5)
    pen.lettering('D O R A', 0, LID, 10, INK)
}

function place(index: number, time: number) {
    const a = time * 0.05 + (index * TAU) / ENGINES.length
    return {
        x: ORBIT.cx + cos(a) * ORBIT.rx,
        y: ORBIT.cy + sin(a) * ORBIT.ry,
        depth: (sin(a) + 1) / 2
    }
}

function nearest(pointer: Pointer, time: number) {
    if (!pointer.active) return -1
    let best = -1
    let distance = 24
    for (let i = 0; i < ENGINES.length; i++) {
        const { x, y } = place(i, time)
        const d = hypot(x - pointer.x, y - pointer.y)
        if (d < distance) {
            best = i
            distance = d
        }
    }
    return best
}

function medallion(pen: Pen, index: number, time: number, lit: number, hovered: boolean) {
    const { x, y, depth } = place(index, time)
    const r = 13 + 4 * depth
    const alpha = 0.45 + 0.55 * depth
    pen.arc(x, y, r, GOLD, 1.1, alpha, INK)
    pen.arc(x, y, r - 3, CORAL, 0.6, alpha * 0.8)
    if (lit > 0) {
        pen.g.globalCompositeOperation = 'lighter'
        pen.glow(x, y, r * 2.4, JADE, lit * 0.5)
        pen.g.globalCompositeOperation = 'source-over'
    }
    pen.g.save()
    pen.g.globalAlpha *= alpha
    pen.lettering(ENGINES[index][0], x, y + 0.5, 4.6 + depth * 1.6, IVORY)
    pen.g.restore()
    if (!hovered) return
    pen.arc(x, y, r + 4, JADE, 1.2, 1)
    pen.lettering(ENGINES[index][1], x, y + r + 12, 8, JADE)
}

function pulse(pen: Pen, index: number, started: number, time: number) {
    const age = time - started
    const progress = age / TRAVEL_SECONDS
    if (progress < 0 || progress > 1.7) return 0
    const { x, y } = place(index, started)
    const cx = x * 0.4
    const cy = Math.min(y, LID) - 90
    function point(t: number) {
        const u = 1 - t
        return [u * u * x + 2 * u * t * cx, u * u * y + 2 * u * t * cy + t * t * LID] as const
    }
    const g = pen.g
    g.globalCompositeOperation = 'lighter'
    if (progress <= 1) {
        for (let k = 0; k < 12; k++) {
            const t = progress - k * 0.025
            if (t < 0) break
            const [px, py] = point(t)
            pen.dot(px, py, 2.6 - k * 0.18, k ? JADE : IVORY, 1 - k / 12)
        }
        const [hx, hy] = point(progress)
        pen.glow(hx, hy, 18, JADE, 0.6)
    } else {
        const sweep = (progress - 1) / 0.7
        const y0 = LID + sweep * (TIERS[0] + TALL - LID)
        g.save()
        g.clip(stack)
        g.beginPath()
        for (let px = -RX; px <= RX; px += 3) g.lineTo(px, y0 + arc(px))
        pen.stroke(JADE, 2, (1 - sweep) * 0.9)
        g.restore()
        pen.glow(0, LID, 120, JADE, (1 - sweep) * 0.35)
    }
    g.globalCompositeOperation = 'source-over'
    return progress <= 1 ? clamp(1 - progress * 1.4) : 0
}

/**
 * @name createDesign
 * @description The Dora plate: an engraved stack of database disks with twelve engines circling it. Each engine in turn sends a query into the stack, and the result sweeps down its rows. A click sends one from the engine under the pointer.
 * @example await mountPlate(canvas, font, createDesign(), signal)
 */
export function createDesign(): Design {
    let manual = { index: -1, at: -100 }

    function live({ pen, time, pointer }: Frame) {
        const slot = Math.floor(time / QUERY_SECONDS)
        const index = slot % ENGINES.length
        const hovered = nearest(pointer, time)
        const glow = ENGINES.map(() => 0)
        glow[index] = max(glow[index], pulse(pen, index, slot * QUERY_SECONDS, time))
        if (manual.index >= 0) {
            glow[manual.index] = max(glow[manual.index], pulse(pen, manual.index, manual.at, time))
        }
        const behind = new Path2D()
        behind.rect(-400, 0, 800, 500)
        behind.addPath(stack)
        const order = ENGINES.map((_, i) => i).sort(
            (a, b) => place(a, time).depth - place(b, time).depth
        )
        for (const i of order) {
            const back = sin(time * 0.05 + (i * TAU) / ENGINES.length) < 0
            if (back) {
                pen.g.save()
                pen.g.clip(behind, 'evenodd')
            }
            medallion(pen, i, time, glow[i], i === hovered)
            if (back) pen.g.restore()
        }
        if (pointer.active && hovered < 0) {
            const near = clamp(1 - hypot(pointer.x, pointer.y - 190) / 200)
            pen.g.globalCompositeOperation = 'lighter'
            pen.glow(0, LID, 90, GOLD, near * 0.25 * (0.6 + 0.4 * exp(-((time * 2) % 1))))
            pen.g.globalCompositeOperation = 'source-over'
        }
    }

    function act(time: number, pointer: Pointer) {
        const hovered = nearest(pointer, time)
        const next =
            hovered >= 0 ? hovered : (Math.floor(time / QUERY_SECONDS) + 6) % ENGINES.length
        manual = { index: next, at: time }
    }

    return {
        seed: 4811,
        glow: JADE,
        start: 3,
        steps: [backdrop, ...TIERS.map(tier), front],
        live,
        act
    }
}
