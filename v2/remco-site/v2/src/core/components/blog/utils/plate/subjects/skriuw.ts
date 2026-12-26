import { CORAL, GOLD, INK, IVORY, JADE, WINE } from '../../../data/portrait-scene'
import { clamp } from '../../portrait/math'
import type { Pen } from '../../portrait/pen'
import type { Design, Frame } from '../design'
import { backing, hatch, light, type Shade } from '../engrave'
import { rosette } from '../ornament'
import { disc, hashed, polygon } from '../shapes'

const { abs, atan2, cos, exp, floor, max, min, sin, sqrt } = Math

const TIP = { x: 206, y: 252 }
const ANGLE = atan2(-172, 166)
const AXIS = { x: cos(ANGLE), y: sin(ANGLE) }
const SIDE = { x: -sin(ANGLE), y: cos(ANGLE) }
const SHOULDER = 168
const GRIP = 360
const EDGE = 262
const LINES = [194, 212, 230, 248, 266, 284] as const
const START = 46
const END = 238
const LINE_SECONDS = 3.4
const WRITING = 0.86
const HISTORY = 7

const sag = (() => {
    const xs: number[] = []
    const ys: number[] = []
    for (let i = 0; i <= 64; i++) {
        const t = i / 64
        xs.push(-EDGE * (1 - t) ** 2 - 240 * t * (1 - t))
        ys.push(150 * (1 - t) ** 2 + 276 * t * (1 - t) + 172 * t * t)
    }
    return (x: number) => {
        const target = -min(abs(x), EDGE)
        let i = 0
        while (i < 63 && xs[i + 1] < target) i++
        const t = clamp((target - xs[i]) / (xs[i + 1] - xs[i] || 1))
        return ys[i] + (ys[i + 1] - ys[i]) * t - 150
    }
})()

function half(u: number) {
    if (u <= 0) return 0
    if (u <= 150) return max(1.2, 34 * (u / 150) ** 0.8)
    if (u <= SHOULDER) return 34 + ((u - 150) / (SHOULDER - 150)) * 6
    return 31
}

function local(x: number, y: number) {
    const dx = x - TIP.x
    const dy = y - TIP.y
    return { u: dx * AXIS.x + dy * AXIS.y, v: dx * SIDE.x + dy * SIDE.y }
}

function at(u: number, v: number) {
    return [TIP.x + AXIS.x * u + SIDE.x * v, TIP.y + AXIS.y * u + SIDE.y * v] as const
}

function rounded(width: (u: number) => number, ambient: number): Shade {
    return (x, y) => {
        const { u, v } = local(x, y)
        const t = clamp(v / max(width(u), 1), -1, 1)
        return light(SIDE.x * t, SIDE.y * t, sqrt(1 - t * t), ambient)
    }
}

function outline(from: number, to: number, width: (u: number) => number) {
    const left: number[] = []
    const right: number[] = []
    for (let u = from; u <= to; u += 3) {
        left.push(...at(u, width(u)))
        right.unshift(...at(u, -width(u)))
    }
    const points: number[] = []
    for (let i = 0; i < right.length; i += 2) points.push(right[i], right[i + 1])
    return polygon([...left, ...points])
}

function page(sign: number) {
    const path = new Path2D()
    path.moveTo(sign * EDGE, 150)
    path.quadraticCurveTo(sign * 120, 138, 0, 172)
    path.lineTo(0, 328)
    path.quadraticCurveTo(sign * 120, 306, sign * EDGE, 314)
    path.closePath()
    return path
}

function backdrop(pen: Pen) {
    rosette(pen, {
        cx: 0,
        cy: 196,
        inner: 150,
        outer: 400,
        colors: [GOLD, CORAL, JADE],
        seed: 1700,
        petals: 14
    })
}

function book(pen: Pen) {
    for (const sign of [-1, 1]) {
        for (let k = 4; k >= 1; k--) {
            pen.g.save()
            pen.g.translate(sign * k * 1.6, k * 2.4)
            pen.paint(page(sign), GOLD, 0.6, 0.5, INK)
            pen.g.restore()
        }
        const sheet = page(sign)
        backing(pen, sheet)
        hatch(pen, {
            clip: sheet,
            left: sign < 0 ? -EDGE : 0,
            top: 130,
            right: sign < 0 ? 0 : EDGE,
            bottom: 330,
            spacing: 4.4,
            width: 1.2,
            color: IVORY,
            lift: sag,
            shade: (x) =>
                0.22 + 0.62 * clamp(abs(x) / 80) ** 0.6 * (1 - 0.3 * clamp((abs(x) - 200) / 62))
        })
        pen.paint(sheet, GOLD, 1, 0.85)
    }
    pen.segment(0, 172, 0, 328, CORAL, 1.2, 0.9)
    pen.g.beginPath()
    for (let y = 150; y <= 312; y += 4) pen.g.lineTo(34, y + sag(34) + 8)
    pen.stroke(CORAL, 0.7, 0.55)
    pen.g.beginPath()
    for (let y = 170; y <= 316; y += 4) pen.g.lineTo(-226, y + sag(-226))
    pen.stroke(CORAL, 1.1, 0.7)
}

function nib(sheet: { nib: HTMLCanvasElement | null }) {
    return (pen: Pen) => {
        const canvas = pen.sheet()
        pen.begin(canvas)
        const grip = outline(SHOULDER - 4, GRIP, () => 31)
        backing(pen, grip)
        const [gx, gy] = at((SHOULDER + GRIP) / 2, 0)
        hatch(pen, {
            clip: grip,
            left: gx - 140,
            top: gy - 140,
            right: gx + 140,
            bottom: gy + 140,
            spacing: 2.8,
            width: 1.9,
            color: JADE,
            angle: ANGLE,
            shade: rounded(() => 31, 0.1)
        })
        for (const u of [SHOULDER + 6, SHOULDER + 14, GRIP - 40]) {
            pen.segment(...at(u, -31), ...at(u, 31), u > SHOULDER + 20 ? CORAL : GOLD, 1.4, 0.9)
        }
        pen.paint(grip, GOLD, 1, 0.8)

        const body = outline(0, SHOULDER, half)
        backing(pen, body)
        const [cx, cy] = at(SHOULDER / 2, 0)
        hatch(pen, {
            clip: body,
            left: cx - 100,
            top: cy - 100,
            right: cx + 100,
            bottom: cy + 100,
            spacing: 2.6,
            width: 2,
            color: GOLD,
            angle: ANGLE,
            shade: rounded(half, 0.14)
        })
        pen.segment(TIP.x, TIP.y, ...at(96, 0), INK, 1.8, 1)
        pen.segment(...at(4, 0.8), ...at(94, 0.8), IVORY, 0.5, 0.7)
        const [hx, hy] = at(100, 0)
        backing(pen, disc(hx, hy, 5.5))
        pen.arc(hx, hy, 5.5, GOLD, 1, 0.9)
        pen.g.save()
        pen.g.translate(...at(132, 0))
        pen.g.rotate(ANGLE)
        pen.lettering('SKRIUW', 0, 0, 6.5, WINE)
        pen.g.restore()
        pen.paint(body, CORAL, 1, 0.85)
        sheet.nib = canvas
    }
}

function words(line: number) {
    const spans: number[] = []
    let x = START
    let k = 0
    while (x < END - 10) {
        const length = 16 + hashed(line * 31 + k) * 32
        spans.push(x, min(END, x + length))
        x += length + 8
        k++
    }
    return spans
}

function ink(line: number, x: number) {
    const a = hashed(line * 7 + 1) * 6
    const b = hashed(line * 7 + 2) * 6
    const stem = floor(x / 19)
    const tall = hashed(stem * 5 + line) > 0.62 ? 6 * exp(-((((x % 19) - 9) / 2.2) ** 2)) : 0
    return -3 - 2.4 * sin(x * 0.52 + a) - 1.1 * sin(x * 1.31 + b) - tall
}

function inked(line: number, x: number) {
    const spans = words(line)
    for (let i = 0; i < spans.length; i += 2) if (x >= spans[i] && x <= spans[i + 1]) return true
    return false
}

function baseline(slot: number, x: number) {
    return LINES[slot] + sag(x)
}

function write(pen: Pen, line: number, slot: number, until: number) {
    const g = pen.g
    g.beginPath()
    let drawing = false
    for (let x = START; x <= until; x += 0.8) {
        if (!inked(line, x)) {
            drawing = false
            continue
        }
        const y = baseline(slot, x) + ink(line, x)
        if (drawing) g.lineTo(x, y)
        else g.moveTo(x, y)
        drawing = true
    }
    pen.stroke(CORAL, 1.3, 0.95)
}

function hash(commit: number) {
    return ((Math.imul(commit + 1, 2654435761) >>> 0).toString(16) + '0000000').slice(0, 7)
}

function history(pen: Pen, commits: number, fresh: number) {
    const x = -226
    let previous: readonly [number, number] | null = null
    for (let i = 0; i < HISTORY; i++) {
        const commit = commits - 1 - i
        if (commit < 0) break
        const y = 186 + i * 18 + sag(x)
        if (previous) pen.segment(previous[0], previous[1], x, y, CORAL, 1.2, 0.8)
        if (hashed(commit * 3) > 0.72) {
            pen.g.beginPath()
            pen.g.moveTo(x, y)
            pen.g.quadraticCurveTo(x + 12, y + 2, x + 12, y + 9)
            pen.stroke(JADE, 0.9, 0.7)
            pen.dot(x + 12, y + 9, 2, JADE, 0.9)
        }
        const newest = i === 0
        pen.arc(x, y, 3.4, newest ? JADE : GOLD, 1.2, 1, INK)
        if (newest && fresh > 0) {
            pen.g.globalCompositeOperation = 'lighter'
            pen.glow(x, y, 26, JADE, fresh * 0.8)
            pen.g.globalCompositeOperation = 'source-over'
        }
        pen.g.save()
        pen.g.fillStyle = INK
        pen.g.fillRect(x + 12, y - 5, 37, 10)
        pen.g.globalAlpha *= newest ? 0.95 : 0.75
        pen.lettering(hash(commit), x + 30, y, 7, newest ? JADE : IVORY)
        pen.g.restore()
        pen.segment(x + 52, y, x + 72 + hashed(commit) * 80, y, GOLD, 1.5, 0.45)
        previous = [x, y]
    }
}

/**
 * @name createDesign
 * @description The Skriuw plate: an engraved gold nib that writes across an open notebook. Every finished line becomes a commit in the Git history on the left page. A click finishes and saves the line at once.
 * @example await mountPlate(canvas, font, createDesign(), signal)
 */
export function createDesign(): Design {
    const sheet: { nib: HTMLCanvasElement | null } = { nib: null }
    let boost = 0

    function progress(time: number) {
        const clock = time + boost
        const line = floor(clock / LINE_SECONDS)
        const phase = (clock % LINE_SECONDS) / LINE_SECONDS
        return { line, phase }
    }

    function live({ pen, time }: Frame) {
        const { line, phase } = progress(time)
        const slot = line % LINES.length
        for (let i = 0; i < slot; i++) write(pen, line - slot + i, i, END)
        const writing = clamp(phase / WRITING)
        const head = START + writing * (END - START)
        write(pen, line, slot, head)
        let x = head
        let y = baseline(slot, head) + (inked(line, head) ? ink(line, head) : -4)
        if (phase > WRITING) {
            const back = clamp((phase - WRITING) / (1 - WRITING))
            const ease = back * back * (3 - 2 * back)
            const next = (slot + 1) % LINES.length
            x = END + (START - END) * ease
            y =
                baseline(slot, END) -
                4 +
                (baseline(next, START) - baseline(slot, END)) * ease -
                sin(ease * Math.PI) * 14
        }
        const fresh = clamp(1 - (phase * LINE_SECONDS) / 0.8)
        history(pen, line, line > 0 ? fresh : 0)
        if (!sheet.nib) return
        const g = pen.g
        g.save()
        g.setTransform(1, 0, 0, 1, 0, 0)
        g.drawImage(sheet.nib, (x - TIP.x) * pen.density, (y - TIP.y) * pen.density)
        g.restore()
        g.globalCompositeOperation = 'lighter'
        pen.glow(x, y, 10, CORAL, phase < WRITING ? 0.5 : 0.15)
        g.globalCompositeOperation = 'source-over'
    }

    function act(time: number) {
        const { phase } = progress(time)
        if (phase < WRITING) boost += (WRITING - phase) * LINE_SECONDS
    }

    return {
        seed: 1700,
        glow: CORAL,
        start: LINE_SECONDS * 9 + 0.6,
        steps: [backdrop, book, nib(sheet)],
        live,
        act
    }
}
