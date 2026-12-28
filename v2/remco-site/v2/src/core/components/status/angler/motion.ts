import {
    CORAL,
    GOLD,
    HEIGHT,
    INK,
    IVORY,
    JADE,
    MAX_DENSITY,
    PINK,
    WIDTH,
    WINE
} from '@/core/components/blog/data/portrait-scene'
import { clamp, smooth, TAU } from '@/core/components/blog/utils/portrait/math'
import { createPen, surface } from '@/core/components/blog/utils/portrait/pen'
import { stillMotion } from '@/core/utils/still-motion'

import { createEngraving, type Layer } from './engraving'
import { EYE } from './shape'
import { createSprites } from './sprites'

const { PI, abs, cos, exp, hypot, sin } = Math

const REST = { x: 236, y: 168 }
const MOUTH = { x: 0, y: 292 }
const RECOIL = { x: 96, y: 66 }
const BITE = 0.34
const CHEW_END = 1.5
const REGROW = 2.1
const DONE = 2.9
const IDLE_BITE = 11
const JAW_TRAVEL = 96
const MIN_FRAME_MS = 30
const MAX_STEP_S = 0.05
const WIDTH_STEP = 16
const PLANKTON = 110
const LEVELS = 8
const TONES = [PINK, GOLD, JADE]
const SIDES = [-1, 1]
const ODDS = [0, 1]
const ROD_DASH = [2, 7]
const RING_DASHES = [
    [1, 5],
    [1, 7],
    [1, 9]
]
const NO_DASH: number[] = []

function sharpWidth(art: HTMLCanvasElement) {
    const pixels = Math.ceil((art.clientWidth * devicePixelRatio) / WIDTH_STEP) * WIDTH_STEP
    return clamp(pixels, WIDTH / 2, WIDTH * MAX_DENSITY)
}

async function createStage(width: number, font: string) {
    const pen = createPen(surface(width, 1), font)
    const layers = await createEngraving(pen)
    return { width, pen, layers, sprites: createSprites(pen) }
}

/**
 * @name mountAngler
 * @description Starts the anglerfish on a canvas at the resolution it is shown at. The page on its line follows the pointer, and a click or Enter makes it bite. Pauses off screen, draws one still frame under reduced motion, and returns a function that tears it down.
 * @example const unmount = await mountAngler(canvas, 'monospace')
 */
export async function mountAngler(art: HTMLCanvasElement, font: string) {
    let stage = await createStage(sharpWidth(art), font)
    let { pen, layers, sprites } = stage
    let { arc, dot, star, stroke } = pen
    let resizing = false
    const listeners = new AbortController()
    const { signal } = listeners
    const page = { x: REST.x, y: REST.y, vx: 0, vy: 0 }
    const target = { x: REST.x, y: REST.y }
    const origin = { x: REST.x, y: REST.y }
    let held = false
    let visible = false
    let frame = 0
    let last = 0
    let time = 1.2
    let bitten = -DONE
    let blink = 3
    let swallowed = true
    const still = stillMotion()
    const gradients = new Map<string, CanvasGradient>()
    const trails = TONES.map(() => Array.from({ length: LEVELS }, (): number[] => []))

    function stamp(image: HTMLCanvasElement) {
        pen.g.drawImage(image, -WIDTH / 2, 0, WIDTH, HEIGHT)
    }

    function stampLayer({ image, x, y, w, h }: Layer) {
        pen.g.drawImage(image, x, y, w, h)
    }

    function adopt() {
        art.width = stage.width
        art.height = (stage.width / WIDTH) * HEIGHT
        ;({ pen, layers, sprites } = stage)
        ;({ arc, dot, star, stroke } = pen)
        gradients.clear()
        draw()
    }

    async function resize() {
        if (resizing || sharpWidth(art) <= stage.width) return
        resizing = true
        const next = await createStage(sharpWidth(art), font)
        resizing = false
        if (signal.aborted) return
        stage = next
        adopt()
        void resize()
    }

    function openness(age: number) {
        if (age < BITE) return 1 + 0.16 * smooth(age / BITE)
        if (age < BITE + 0.08) return 1.16 - 1.16 * ((age - BITE) / 0.08)
        if (age < CHEW_END) return 0.13 * abs(sin((age - BITE) * 11)) * (CHEW_END - age)
        if (age < REGROW) return smooth((age - CHEW_END) / (REGROW - CHEW_END))
        return 1 + 0.045 * sin(time * 1.7)
    }

    function gradient(color: string) {
        const cached = gradients.get(color)
        if (cached) return cached
        const made = pen.g.createRadialGradient(0, 0, 0, 0, 0, 1)
        made.addColorStop(0, color)
        made.addColorStop(0.28, color + '89')
        made.addColorStop(1, color + '00')
        gradients.set(color, made)
        return made
    }

    function glow(x: number, y: number, r: number, color: string, opacity = 1) {
        const { g } = pen
        g.save()
        g.globalAlpha *= clamp(opacity)
        g.translate(x, y)
        g.scale(r, r)
        g.fillStyle = gradient(color)
        g.fillRect(-1, -1, 2, 2)
        g.restore()
    }

    function drawTrail(items: number[], color: string, opacity: number, length: number) {
        const { g } = pen
        g.beginPath()
        for (let i = 0; i < items.length; i += 5) {
            g.moveTo(items[i], items[i + 1])
            g.lineTo(items[i] + items[i + 2] * length, items[i + 1] + items[i + 3] * length)
        }
        stroke(color, 1, 0.6 * opacity)
        g.beginPath()
        for (let i = 0; i < items.length; i += 5) {
            if (!items[i + 4]) continue
            g.moveTo(items[i] + 1.2, items[i + 1])
            g.arc(items[i], items[i + 1], 1.2, 0, TAU)
        }
        g.save()
        g.globalAlpha *= opacity
        g.fillStyle = color
        g.fill()
        g.restore()
    }

    function drawPlankton(power: number) {
        pen.g.save()
        pen.g.globalCompositeOperation = 'lighter'
        pen.g.translate(0, 212)
        for (const levels of trails) for (const items of levels) items.length = 0
        for (let i = 0; i < PLANKTON; i++) {
            const a = (TAU * i) / PLANKTON - time * 0.03
            const u = 1 - ((time * 0.09 + i * 0.38196) % 1)
            const r = 196 + u * 190
            const glare = sin(u * PI)
            const tone = Math.min(i % 4, 2)
            const x = r * cos(a)
            const y = r * sin(a)
            const level = Math.round(glare * LEVELS)
            if (level) trails[tone][level - 1].push(x, y, cos(a), sin(a), i % 8)
            if (i % 8 === 0) star(x, y, 3.2, TONES[tone], glare)
        }
        for (const [tone, levels] of trails.entries())
            for (const [level, items] of levels.entries())
                if (items.length)
                    drawTrail(items, TONES[tone], (level + 1) / LEVELS, 5 + power * 16)
        for (let j = 0; j < 3; j++) {
            pen.g.beginPath()
            pen.g.arc(0, 0, 226 + 20 * j, 0, TAU)
            pen.g.setLineDash(RING_DASHES[j])
            pen.g.lineDashOffset = time * (j % 2 ? -11 : 13)
            stroke(j % 2 ? GOLD : JADE, 1.7, 0.75)
        }
        pen.g.setLineDash(NO_DASH)
        pen.g.restore()
    }

    function drawBubbles(age: number) {
        for (let i = 0; i < 26; i++) {
            const side = i % 2 ? 1 : -1
            const u = (time * (0.05 + (i % 5) * 0.012) + i * 0.618) % 1
            const x = side * (205 + ((i * 37) % 170)) + sin(time + i * 2) * 7
            const y = 470 - u * 450
            const r = 1.8 + (i % 4) * 1.5
            arc(x, y, r, i % 3 ? JADE : GOLD, 1, 0.85 * sin(u * PI))
            dot(x - r * 0.35, y - r * 0.35, r * 0.22, IVORY, 0.9 * sin(u * PI))
        }
        const burst = age - BITE
        if (burst < 0 || burst > 1.7) return
        for (let i = 0; i < 34; i++) {
            const side = i % 2 ? 1 : -1
            const speed = 60 + ((i * 53) % 130)
            const reach = 1 - exp(-burst * 2.4)
            const x = side * (120 + speed * reach * 0.8) + sin(burst * 6 + i) * 5
            const y = 276 + (((i * 29) % 70) - 35) - burst * burst * (40 + speed * 0.5)
            const r = 1.5 + (i % 5) * 1.3
            arc(x, y, r, i % 3 ? JADE : IVORY, 1.2, 1 - burst / 1.7)
        }
    }

    function drawThroat(gape: number, age: number) {
        const flash = age > CHEW_END ? exp(-(((age - REGROW) / 0.5) ** 2)) : 0
        const floor = 408 + Math.min(0, gape - 1) * JAW_TRAVEL
        pen.g.beginPath()
        pen.g.ellipse(0, (192 + floor) / 2, 168, (floor - 192) / 2, 0, 0, TAU)
        pen.g.fillStyle = INK
        pen.g.fill()
        pen.g.save()
        pen.g.clip()
        glow(0, 296, 150, CORAL, 0.5 + flash * 0.4)
        for (const [i, ring] of sprites.rings.entries()) {
            const u = (i / sprites.rings.length + time * 0.035) % 1
            const r = 1 - u
            if (r < 0.04) continue
            pen.g.save()
            pen.g.translate(0, 296)
            pen.g.scale(r, r)
            pen.paint(
                ring,
                i % 3 === 0 ? GOLD : i % 3 === 1 ? CORAL : PINK,
                (0.7 + 2 * r) / r,
                0.75 * sin(u * PI)
            )
            pen.g.restore()
        }
        glow(0, 290, 92, WINE, 1)
        const pulse = 0.5 + 0.5 * sin(time * 2.2)
        glow(0, 290, 74, CORAL, 0.45 + pulse * 0.2 + flash * 0.5)
        pen.g.globalAlpha = clamp(gape * 1.4 - 0.3)
        drawNumerals(flash)
        pen.g.restore()
    }

    function drawNumerals(flash: number) {
        const { g } = pen
        for (const { image, x, y, tilt } of sprites.digits) {
            g.save()
            g.translate(x, y + 1.2 * sin(time * 1.6 + x))
            g.rotate(tilt)
            g.scale(0.86 + flash * 0.08, 0.86 + flash * 0.08)
            sprites.place(image)
            g.restore()
        }
    }

    function drawFins(gape: number) {
        for (const side of SIDES) {
            pen.g.save()
            pen.g.scale(side, 1)
            pen.g.translate(150, 320 + (gape - 1) * JAW_TRAVEL)
            pen.g.rotate(0.07 * sin(time * 1.5 + side * 0.4))
            pen.g.translate(-150, -320)
            stampLayer(layers.fin)
            pen.g.restore()
        }
    }

    function drawEye(side: number, squint: number) {
        const x = EYE.x * side
        const { y, r } = EYE
        const dx = page.x - x
        const dy = page.y - y
        const far = hypot(dx, dy) || 1
        const look = Math.min(1, far / 90) * 9.5
        const px = x + (dx / far) * look
        const py = y + (dy / far) * look
        pen.g.save()
        pen.g.beginPath()
        pen.g.arc(x, y, r, 0, TAU)
        pen.g.clip()
        pen.g.save()
        pen.g.translate(px, py)
        sprites.place(sprites.iris)
        pen.g.restore()
        const lid = -r + r * (0.46 + 1.62 * squint)
        pen.g.beginPath()
        pen.g.moveTo(x - r - 4, y - r - 4)
        pen.g.lineTo(x + r + 4, y - r - 4)
        pen.g.lineTo(x + r + 4, y + lid + side * 5)
        pen.g.quadraticCurveTo(x, y + lid + 7, x - r - 4, y + lid - side * 5)
        pen.g.closePath()
        pen.g.fillStyle = WINE
        pen.g.fill()
        stroke(GOLD, 2.4)
        pen.g.translate(x, y + lid)
        for (const { path, color } of sprites.lids[side < 0 ? 0 : 1]) pen.paint(path, color, 1.2, 1)
        pen.g.restore()
    }

    function drawRod(scale: number) {
        const { g } = pen
        const topX = page.x * 0.42
        const topY = Math.min(22, page.y - 70)
        const endX = page.x
        const endY = page.y - 27 * scale
        const midX = (topX + endX) / 2
        const midY = (topY + endY) / 2 - 12
        g.beginPath()
        g.moveTo(0, 92)
        g.bezierCurveTo(-12 + topX * 0.2, topY + 16, topX, topY - 8, midX, midY)
        g.bezierCurveTo(2 * midX - topX, 2 * midY - (topY - 8), endX, endY - 34, endX, endY)
        stroke(INK, 9)
        stroke(GOLD, 5.4)
        stroke(WINE, 2.8)
        g.save()
        g.setLineDash(ROD_DASH)
        g.lineDashOffset = -time * 16
        stroke(JADE, 2.2)
        g.restore()
        arc(0, 92, 8, GOLD, 2, 1, INK)
        arc(0, 92, 4, CORAL, 1.4, 1, IVORY)
    }

    function drawPage(scale: number) {
        if (scale <= 0.02) return
        const { g } = pen
        const beat = 0.82 + 0.18 * sin(time * 3.1)
        g.save()
        g.globalCompositeOperation = 'lighter'
        glow(page.x, page.y, 96 * scale, GOLD, 0.62 * beat)
        glow(page.x, page.y, 46 * scale, JADE, 0.6 * beat)
        g.restore()
        g.save()
        g.translate(page.x, page.y)
        g.rotate(clamp(page.vx * 0.0011, -0.5, 0.5) + 0.07 * sin(time * 1.4))
        g.scale(scale, scale)
        for (const odd of ODDS) {
            const reach = 5 * odd
            g.beginPath()
            for (let i = odd; i < 18; i += 2) {
                const a = (TAU * i) / 18 + time * 0.2
                g.moveTo(cos(a) * 35, sin(a) * 38)
                g.lineTo(cos(a) * (41 + reach), sin(a) * (44 + reach))
            }
            stroke(odd ? GOLD : JADE, 1.4, 0.9 * beat)
        }
        sprites.place(sprites.paper)
        g.restore()
    }

    function draw() {
        const age = time - bitten
        const gape = openness(age)
        const hit = exp(-((Math.max(0, age - BITE) / 0.22) ** 2)) * (age >= BITE ? 1 : 0)
        pen.begin(art)
        const { g } = pen
        g.clearRect(-WIDTH / 2, 0, WIDTH, HEIGHT)
        g.save()
        g.translate(sin(time * 90) * 3 * hit, 0)
        stamp(layers.sky)
        drawPlankton(hit)
        const bob = 2.6 * sin(time * 0.9)
        g.translate(0, bob)
        drawFins(gape)
        g.save()
        g.translate(0, 196)
        g.scale(1 + 0.012 * sin(time * 1.3), 1 + 0.02 * sin(time * 1.3))
        g.translate(0, -196)
        stampLayer(layers.crown)
        g.restore()
        drawThroat(gape, age)
        const inMouth = age < BITE
        const scale = age < BITE ? 1 - 0.35 * smooth(age / BITE) : smooth((age - REGROW) / 0.6)
        if (inMouth) drawPage(scale)
        stampLayer(layers.head)
        const chewing = age > BITE && age < CHEW_END
        const shut = exp(-(((time - blink) / 0.09) ** 2))
        const squint = clamp(Math.max(shut, chewing ? 0.62 : 0))
        drawEye(-1, squint)
        drawEye(1, squint)
        g.save()
        g.translate(0, (gape - 1) * JAW_TRAVEL)
        stampLayer(layers.jaw)
        g.restore()
        if (!inMouth) {
            drawRod(Math.max(scale, 0.2))
            drawPage(scale)
        }
        if (hit > 0.01)
            for (let i = 0; i < 3; i++)
                arc(0, 285, 120 + (age - BITE) * 420 + i * 9, i === 1 ? JADE : GOLD, 2, hit)
        drawBubbles(age)
        g.restore()
        stamp(layers.grain)
    }

    function advance(seconds: number) {
        time += seconds
        if (time > blink + 0.3) blink = time + 2.4 + ((time * 7.3) % 3)
        const age = time - bitten
        if (age > IDLE_BITE && !held) bite()
        if (age < BITE) {
            const k = smooth(age / BITE)
            page.x = origin.x + (MOUTH.x - origin.x) * k
            page.y = origin.y + (MOUTH.y - origin.y) * k
            page.vx = page.vy = 0
            return
        }
        if (!swallowed) {
            swallowed = true
            page.x = RECOIL.x
            page.y = RECOIL.y
        }
        const goalX = held ? target.x : REST.x + 24 * sin(time * 0.8)
        const goalY = held ? target.y : REST.y + 12 * sin(time * 1.25)
        page.vx += ((goalX - page.x) * 46 - page.vx * 7.5) * seconds
        page.vy += ((goalY - page.y) * 46 - page.vy * 7.5) * seconds
        page.x += page.vx * seconds
        page.y += page.vy * seconds
    }

    function tick(now: number) {
        frame = 0
        if (!visible || document.hidden) return
        if (last && now - last < MIN_FRAME_MS) return wake()
        advance(last ? Math.min(MAX_STEP_S, (now - last) / 1000) : 0)
        last = now
        draw()
        wake()
    }

    function wake() {
        if (!frame && visible && !document.hidden && !still.matches)
            frame = requestAnimationFrame(tick)
    }

    function sync() {
        cancelAnimationFrame(frame)
        frame = 0
        last = 0
        wake()
    }

    function bite() {
        if (time - bitten < DONE) return
        origin.x = page.x
        origin.y = page.y
        bitten = time
        swallowed = false
        blink = time + REGROW + 1
    }

    function move(event: PointerEvent) {
        if (!event.isPrimary) return
        const box = art.getBoundingClientRect()
        target.x = clamp(((event.clientX - box.left) / box.width - 0.5) * WIDTH, -330, 330)
        target.y = clamp(((event.clientY - box.top) / box.height) * HEIGHT, 70, 400)
        held = true
    }

    function leave() {
        held = false
    }

    function type(event: KeyboardEvent) {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        if (!event.repeat) bite()
    }

    adopt()
    const views = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        sync()
    })
    views.observe(art)
    document.addEventListener('visibilitychange', sync, { signal })
    still.addEventListener('change', sync, { signal })
    window.addEventListener('resize', resize, { signal })
    art.addEventListener('pointermove', move, { signal })
    art.addEventListener('pointerleave', leave, { signal })
    art.addEventListener('pointercancel', leave, { signal })
    art.addEventListener('click', bite, { signal })
    art.addEventListener('keydown', type, { signal })

    return () => {
        cancelAnimationFrame(frame)
        views.disconnect()
        listeners.abort()
    }
}
