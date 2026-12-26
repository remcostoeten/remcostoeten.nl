import { ramp, unit, type Conditions } from './lemmer-weather'

type Frame = { w: number; h: number; edge: number }
type Puff = { dark: OffscreenCanvas; light: OffscreenCanvas }
type Cloud = { x: number; y: number; s: number; puff: number; rank: number; depth: number }
type Drop = { x: number; y: number; v: number; len: number; near: boolean }
type Flake = { x: number; y: number; v: number; r: number; p: number }
type Ring = { x: number; y: number; t: number; scale?: number }
type Bolt = { paths: number[][]; t: number }
type Skater = { x: number; y: number; v: number; p: number }
type Scratch = {
    x0: number
    y0: number
    cx: number
    cy: number
    x1: number
    y1: number
    a: number
}
type Light = { x: number; y: number; k: number }
type Ripple = (x: number, y: number, amp: number) => void

const TAU = Math.PI * 2
const CLOUD_SCALE = 0.25
const CLOUD_STEP_S = 1 / 15
export const PUFF_W = 256
export const PUFF_H = 112
const PUFF_TEX_W = 128
const PUFF_TEX_H = 56
const MOON_HALF = 84

function tintPuff(blobs: number[][], tone: string, warm: boolean) {
    const puff = new OffscreenCanvas(1, 1)
    puff.width = PUFF_TEX_W
    puff.height = PUFF_TEX_H
    const c = puff.getContext('2d')
    if (!c) return puff
    c.scale(PUFF_TEX_W / PUFF_W, PUFF_TEX_H / PUFF_H)
    for (const [x, y, r] of blobs) {
        const blob = c.createRadialGradient(x, y, 0, x, y, r)
        blob.addColorStop(0, 'rgba(255,255,255,0.5)')
        blob.addColorStop(0.55, 'rgba(255,255,255,0.26)')
        blob.addColorStop(1, 'rgba(255,255,255,0)')
        c.fillStyle = blob
        c.fillRect(x - r, y - r, r * 2, r * 2)
    }
    c.globalCompositeOperation = 'source-in'
    c.fillStyle = tone
    c.fillRect(0, 0, PUFF_W, PUFF_H)
    if (!warm) return puff
    c.globalCompositeOperation = 'source-atop'
    const town = c.createLinearGradient(0, 36, 0, PUFF_H - 8)
    town.addColorStop(0, 'rgba(140,112,84,0)')
    town.addColorStop(1, 'rgba(140,112,84,0.26)')
    c.fillStyle = town
    c.fillRect(0, 0, PUFF_W, PUFF_H)
    return puff
}

/**
 * @name makePuff
 * @description Paints one random cloud twice, dark against the night and light for the side the moon reaches.
 * @example const { dark, light } = makePuff();
 */
export function makePuff(): Puff {
    const blobs = Array.from({ length: 11 }, (_, i) => {
        const k = i / 10
        const swell = Math.sin(k * Math.PI)
        const r = 18 + swell * 16 + Math.random() * 8
        return [
            48 + k * 160 + (Math.random() - 0.5) * 20,
            68 - r * 0.2 - swell * Math.random() * 14,
            r
        ]
    })
    return { dark: tintPuff(blobs, '#2c2c30', true), light: tintPuff(blobs, '#d2d2c8', false) }
}

/**
 * @name makeFlake
 * @description Paints the soft round snowflake that snow in the footer is stamped from.
 * @example const flake = makeFlake();
 */
export function makeFlake() {
    const flake = new OffscreenCanvas(1, 1)
    flake.width = 16
    flake.height = 16
    const c = flake.getContext('2d')
    if (!c) return flake
    const dot = c.createRadialGradient(8, 8, 0, 8, 8, 8)
    dot.addColorStop(0, 'rgba(246,248,252,1)')
    dot.addColorStop(0.45, 'rgba(246,248,252,0.9)')
    dot.addColorStop(1, 'rgba(246,248,252,0)')
    c.fillStyle = dot
    c.fillRect(0, 0, 16, 16)
    return flake
}

function makeMoon(phase: number) {
    const sprite = new OffscreenCanvas(1, 1)
    sprite.width = MOON_HALF * 2
    sprite.height = MOON_HALF * 2
    const c = sprite.getContext('2d')
    if (!c) return sprite
    const x = MOON_HALF
    const y = MOON_HALF
    const lit = (1 - Math.cos(phase * TAU)) / 2
    const glow = c.createRadialGradient(x, y, 0, x, y, 80)
    glow.addColorStop(0, `rgba(240,240,230,${(0.02 + 0.09 * lit).toFixed(3)})`)
    glow.addColorStop(1, 'rgba(240,240,230,0)')
    c.fillStyle = glow
    c.fillRect(x - 80, y - 80, 160, 160)
    c.fillStyle = 'rgba(236,236,228,0.07)'
    c.beginPath()
    c.arc(x, y, 8, 0, TAU)
    c.fill()
    if (lit < 0.01) return sprite
    const waxing = phase < 0.5
    const bulge = Math.cos(phase * TAU)
    c.save()
    c.beginPath()
    c.arc(x, y, 8, -Math.PI / 2, Math.PI / 2, !waxing)
    c.ellipse(
        x,
        y,
        8 * Math.abs(bulge),
        8,
        0,
        Math.PI / 2,
        -Math.PI / 2,
        waxing ? bulge > 0 : bulge < 0
    )
    c.closePath()
    c.fillStyle = 'rgba(236,236,228,0.92)'
    c.fill()
    c.clip()
    c.fillStyle = 'rgba(0,0,0,0.09)'
    c.beginPath()
    c.arc(x - 2.5, y - 1.5, 2, 0, TAU)
    c.arc(x + 2.5, y + 2.5, 1.4, 0, TAU)
    c.fill()
    c.restore()
    return sprite
}

/**
 * @name drawSkater
 * @description Draws one skater on the frozen harbour, with `stroke` from 0 to 1 for how far the back leg pushes off.
 * @example drawSkater(context, 40, 300, 1, 1, 0.5);
 */
export function drawSkater(
    c: OffscreenCanvasRenderingContext2D,
    x: number,
    y: number,
    facing: number,
    scale: number,
    stroke: number
) {
    const push = Math.max(0, stroke)
    c.save()
    c.translate(x, y)
    c.scale(facing * scale, scale)
    c.strokeStyle = '#7c7c7c'
    c.lineWidth = 1.5
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.beginPath()
    c.moveTo(0, -9)
    c.lineTo(7, -12.5)
    c.moveTo(6.2, -12.2)
    c.lineTo(1.2, -10.6)
    c.moveTo(0, -9)
    c.lineTo(4.2, -5.2)
    c.lineTo(2.4, -0.8)
    c.moveTo(0, -9)
    c.lineTo(-0.5 - push * 2.2, -4.8 - push * 0.6)
    c.lineTo(-3.5 - push * 5.5, -0.8 - push * 2.8)
    c.stroke()
    c.fillStyle = '#7c7c7c'
    c.beginPath()
    c.arc(9, -13.8, 1.9, 0, TAU)
    c.fill()
    c.strokeStyle = 'rgba(232,238,245,0.85)'
    c.lineWidth = 0.8
    c.beginPath()
    c.moveTo(0.4, 0)
    c.lineTo(5.6, 0)
    c.moveTo(-5.6 - push * 5.5, -push * 2.4)
    c.lineTo(-1.2 - push * 5.5, -push * 3.2)
    c.stroke()
    c.restore()
}

/**
 * @name createLemmerSky
 * @description Builds the weather layer of the Lemmer footer scene: the moon in its real phase, moonlit clouds, lightning, rain and snow, fog banks and skaters on the frozen harbour. The scene calls each part at the right depth of its own drawing order.
 * @example
 * const sky = createLemmerSky();
 * sky.resize({ w: 1150, h: 440, edge: 278 });
 * sky.clouds(context, 0.016, conditions, 12, { x: 90, y: 70, k: 1 });
 */
export function createLemmerSky() {
    const puffs = [makePuff(), makePuff(), makePuff()]
    const dot = makeFlake()
    const cloudLayer = new OffscreenCanvas(1, 1)
    const layer = cloudLayer.getContext('2d')
    const rings: Ring[] = []
    let frame: Frame = { w: 0, h: 0, edge: 0 }
    let clouds: Cloud[] = []
    let banks: Cloud[] = []
    let drops: Drop[] = []
    let flakes: Flake[] = []
    let skaters: Skater[] = []
    let scratches: Scratch[] = []
    let bolt: Bolt | null = null
    let nextBolt = 0
    let ringDebt = 0
    let rippleDebt = 0
    let moonSprite: OffscreenCanvas | null = null
    let moonPhaseCached = -1
    let cloudAcc = 0
    let cloudDirty = true
    let lastCover = -1
    let lastLightK = -1
    let lastLightY = -1

    function resize(next: Frame) {
        const rebuilt = next.w !== frame.w
        frame = next
        if (!rebuilt) return
        const { w, h, edge } = next
        cloudLayer.width = Math.ceil(w * CLOUD_SCALE)
        cloudLayer.height = Math.ceil(Math.min(edge, 250) * CLOUD_SCALE)
        cloudDirty = true
        cloudAcc = 0
        const count = Math.round(w / 52) + 6
        clouds = Array.from({ length: count }, (_, i) => ({
            x: Math.random() * (w + 500) - 250,
            y: -16 + Math.random() * 120,
            s: 0.7 + Math.random() * 0.9,
            puff: i % 3,
            rank: i / count,
            depth: 0.55 + Math.random() * 0.45
        }))
        banks = Array.from({ length: 5 }, (_, i) => ({
            x: (i / 5) * (w + 600) - 300 + Math.random() * 80,
            y: edge - 92 + i * 13,
            s: 2.4 + Math.random() * 1.4,
            puff: i % 3,
            rank: 0,
            depth: 0.5 + Math.random() * 0.5
        }))
        drops = Array.from({ length: Math.round(w * 0.3) }, (_, i) => {
            const near = i % 5 < 2
            return {
                x: Math.random() * w,
                y: Math.random() * h,
                v: near ? 720 + Math.random() * 220 : 470 + Math.random() * 140,
                len: near ? 13 + Math.random() * 9 : 6 + Math.random() * 5,
                near
            }
        })
        flakes = Array.from({ length: Math.round(w * 0.2) }, () => {
            const r = 0.6 + Math.random() ** 2 * 1.5
            return {
                x: Math.random() * w,
                y: Math.random() * h,
                v: 14 + r * 22 + Math.random() * 8,
                r,
                p: Math.random() * TAU
            }
        })
        skaters = [
            { x: w * 0.18, y: edge + 30, v: 33, p: 0 },
            { x: w * 0.66, y: edge + 58, v: -40, p: 2.1 },
            { x: w * 0.9, y: edge + 92, v: 45, p: 4.2 }
        ].slice(0, w < 560 ? 2 : 3)
        const waterH = Math.max(40, h - edge)
        scratches = Array.from({ length: Math.round(w / 55) + 8 }, () => {
            const x0 = Math.random() * w
            const y0 = edge + 8 + Math.random() * (waterH - 18)
            const span = 50 + Math.random() * 140
            const bend = (Math.random() - 0.5) * 14
            return {
                x0,
                y0,
                cx: x0 + span * 0.5,
                cy: y0 + bend,
                x1: x0 + span,
                y1: y0 + (Math.random() - 0.5) * 10,
                a: 0.03 + Math.random() * 0.05
            }
        })
        rings.length = 0
    }

    function moon(
        c: OffscreenCanvasRenderingContext2D,
        x: number,
        y: number,
        phase: number,
        shine: number
    ) {
        if (!moonSprite || moonPhaseCached !== phase) {
            moonSprite = makeMoon(phase)
            moonPhaseCached = phase
        }
        const prev = c.globalAlpha
        c.globalAlpha = prev * (0.3 + 0.7 * shine)
        c.drawImage(moonSprite, x - MOON_HALF, y - MOON_HALF)
        c.globalAlpha = prev
    }

    function drawClouds(
        c: OffscreenCanvasRenderingContext2D,
        dt: number,
        conditions: Conditions,
        drift: number,
        light: Light
    ) {
        const { w } = frame
        const cover = conditions.cloud
        const veil = ramp(0.5, 1, cover) * 0.8
        if (cover < 0.01 && veil < 0.01) return
        if (!layer) return
        cloudAcc += dt
        const needsPaint =
            cloudDirty ||
            cloudAcc >= CLOUD_STEP_S ||
            Math.abs(cover - lastCover) > 0.005 ||
            Math.abs(light.k - lastLightK) > 0.01 ||
            Math.abs(light.y - lastLightY) > 2
        if (needsPaint) {
            const step = cloudAcc
            cloudAcc = 0
            cloudDirty = false
            lastCover = cover
            lastLightK = light.k
            lastLightY = light.y
            layer.setTransform(1, 0, 0, 1, 0, 0)
            layer.clearRect(0, 0, cloudLayer.width, cloudLayer.height)
            if (veil > 0.01) {
                layer.fillStyle = `rgba(30,30,33,${veil.toFixed(3)})`
                layer.fillRect(0, 0, cloudLayer.width, cloudLayer.height)
            }
            layer.setTransform(CLOUD_SCALE, 0, 0, CLOUD_SCALE, 0, 0)
            for (const cloud of clouds) {
                const span = PUFF_W * cloud.s * 1.5
                const tall = PUFF_H * cloud.s * 0.8
                cloud.x += drift * cloud.depth * step
                if (cloud.x > w + 60) cloud.x = -span - 60
                if (cloud.x + span < -60) cloud.x = w + 60
                const a = ramp(cloud.rank * 0.9, cloud.rank * 0.9 + 0.12, cover)
                if (a < 0.01) continue
                const puff = puffs[cloud.puff]
                layer.globalAlpha = a * (0.55 + 0.45 * cloud.depth)
                layer.drawImage(puff.dark, cloud.x, cloud.y, span, tall)
                const near =
                    1 -
                    Math.hypot(cloud.x + span / 2 - light.x, cloud.y + tall * 0.55 - light.y) / 240
                if (near < 0.02 || light.k < 0.02) continue
                layer.globalAlpha = a * near * near * 0.6 * light.k
                layer.drawImage(puff.light, cloud.x, cloud.y, span, tall)
            }
            layer.globalAlpha = 1
        }
        const prevQuality = c.imageSmoothingQuality
        c.imageSmoothingQuality = 'low'
        c.drawImage(
            cloudLayer,
            0,
            0,
            cloudLayer.width / CLOUD_SCALE,
            cloudLayer.height / CLOUD_SCALE
        )
        c.imageSmoothingQuality = prevQuality
    }

    function strike(t: number): Bolt {
        const { w, edge } = frame
        const end = edge - 30 - Math.random() * 40
        const steps = 11
        let x = w * (0.1 + Math.random() * 0.8)
        const main = [x, -4]
        const paths = [main]
        for (let i = 1; i <= steps; i++) {
            x += (Math.random() - 0.5) * 38
            const y = (end * i) / steps
            main.push(x, y)
            if (i < 3 || i > 7 || Math.random() > 0.3) continue
            const lean = Math.random() < 0.5 ? -1 : 1
            const fork = [x, y]
            let fx = x
            for (let j = 1; j <= 4; j++) {
                fx += lean * (8 + Math.random() * 16)
                fork.push(fx, y + ((j * end) / steps) * 0.8)
            }
            paths.push(fork)
        }
        return { paths, t }
    }

    function storm(c: OffscreenCanvasRenderingContext2D, t: number, power: number, still: boolean) {
        if (power < 0.5 || still) {
            bolt = null
            nextBolt = 0
            return 0
        }
        if (!bolt) {
            if (!nextBolt) nextBolt = t + 1 + Math.random() * 2
            if (t < nextBolt) return 0
            bolt = strike(t)
        }
        const age = (t - bolt.t) / 0.42
        if (age >= 1) {
            bolt = null
            nextBolt = t + 3.5 + Math.random() * 7
            return 0
        }
        const flick = age < 0.12 ? 1 : age < 0.2 ? 0.25 : age < 0.34 ? 0.85 : (1 - age) * 0.9
        c.fillStyle = `rgba(176,188,232,${(0.26 * flick).toFixed(3)})`
        c.fillRect(0, 0, frame.w, frame.edge)
        c.lineJoin = 'round'
        for (const [width, colour] of [
            [5, `rgba(190,205,255,${(0.25 * flick).toFixed(3)})`],
            [1.3, `rgba(244,247,255,${(0.95 * flick).toFixed(3)})`]
        ] as const) {
            c.lineWidth = width
            c.strokeStyle = colour
            c.beginPath()
            for (const path of bolt.paths) {
                c.moveTo(path[0], path[1])
                for (let i = 2; i < path.length; i += 2) c.lineTo(path[i], path[i + 1])
            }
            c.stroke()
        }
        return flick
    }

    function splashRing(x: number, y: number, t: number, scale = 2.6) {
        rings.push({ x, y, t, scale })
        rings.push({ x, y, t: t + 0.1, scale: scale * 0.65 })
        if (rings.length > 90) rings.splice(0, rings.length - 90)
    }

    function rain(
        c: OffscreenCanvasRenderingContext2D,
        t: number,
        dt: number,
        strength: number,
        slant: number,
        alpha: number,
        ripple: Ripple
    ) {
        const { w, h, edge } = frame
        const count = Math.round(drops.length * unit(strength))
        if (count > 0 && alpha > 0.02) {
            const span = Math.abs(slant) * h
            for (let i = 0; i < count; i++) {
                const drop = drops[i]
                drop.y += drop.v * dt
                drop.x += drop.v * slant * dt
                if (drop.y - drop.len < h) continue
                drop.y = -Math.random() * 80
                drop.x = Math.random() * (w + span) - (slant > 0 ? span : 0)
            }
            const lean = -Math.atan(slant)
            const cos = Math.cos(lean)
            const sin = Math.sin(lean)
            c.save()
            c.rotate(lean)
            for (const near of [false, true]) {
                c.fillStyle = `rgba(206,216,232,${((near ? 0.2 : 0.1) * alpha).toFixed(3)})`
                for (let i = 0; i < count; i++) {
                    const drop = drops[i]
                    if (drop.near !== near) continue
                    c.fillRect(
                        drop.x * cos + drop.y * sin - 0.5,
                        drop.y * cos - drop.x * sin - drop.len,
                        1,
                        drop.len
                    )
                }
            }
            c.restore()
            ringDebt += strength * w * 0.05 * dt
            for (; ringDebt >= 1; ringDebt--) {
                rings.push({
                    x: Math.random() * w,
                    y: edge + 3 + Math.random() ** 1.5 * (h - edge - 3),
                    t
                })
            }
            if (rings.length > 90) rings.splice(0, rings.length - 90)
            rippleDebt += strength * 5 * dt
            for (; rippleDebt >= 1; rippleDebt--) {
                ripple(Math.random() * w, edge + 6 + Math.random() * 70, 2.5)
            }
        }
        c.lineWidth = 0.8
        for (let i = rings.length - 1; i >= 0; i--) {
            const ring = rings[i]
            const scale = ring.scale ?? 1
            const duration = scale > 1 ? 0.95 : 0.55
            const age = (t - ring.t) / duration
            if (age >= 1) {
                rings.splice(i, 1)
                continue
            }
            if (age < 0) continue
            const r = 1 + age * (3 + ((ring.y - edge) / (h - edge)) * 9) * scale
            const opacity = (1 - age) * (scale > 1 ? 0.34 : 0.26) * alpha
            c.strokeStyle = `rgba(214,222,236,${opacity.toFixed(3)})`
            c.beginPath()
            c.ellipse(ring.x, ring.y, r, r * 0.32, 0, 0, TAU)
            c.stroke()
        }
    }

    function snow(
        c: OffscreenCanvasRenderingContext2D,
        t: number,
        dt: number,
        strength: number,
        drift: number,
        alpha: number
    ) {
        const { w, h } = frame
        const count = Math.round(flakes.length * unit(strength))
        if (count < 1 || alpha < 0.02) return
        for (let i = 0; i < count; i++) {
            const flake = flakes[i]
            flake.y += flake.v * dt
            flake.x += (drift * 0.9 + Math.sin(t * 0.9 + flake.p) * 7) * dt
            if (flake.y > h + 4) {
                flake.y = -4
                flake.x = Math.random() * w
            }
            if (flake.x > w + 10) flake.x = -10
            if (flake.x < -10) flake.x = w + 10
        }
        c.fillStyle = `rgba(240,244,250,${(0.42 * alpha).toFixed(3)})`
        for (let i = 0; i < count; i++) {
            const flake = flakes[i]
            if (flake.r < 1.1) c.fillRect(flake.x, flake.y, flake.r * 1.5, flake.r * 1.5)
        }
        c.globalAlpha = 0.9 * alpha
        for (let i = 0; i < count; i++) {
            const flake = flakes[i]
            if (flake.r < 1.1) continue
            const size = flake.r * 3
            c.drawImage(dot, flake.x - size / 2, flake.y - size / 2, size, size)
        }
        c.globalAlpha = 1
    }

    function mist(
        c: OffscreenCanvasRenderingContext2D,
        dt: number,
        strength: number,
        drift: number,
        alpha: number
    ) {
        if (strength * alpha < 0.02) return
        const { w, h } = frame
        c.fillStyle = `rgba(84,84,87,${(0.14 * strength * alpha).toFixed(3)})`
        c.fillRect(0, 0, w, h)
        c.globalAlpha = 0.085 * strength * alpha
        for (const bank of banks) {
            const span = PUFF_W * bank.s
            bank.x += (drift * 0.3 + 3) * bank.depth * dt
            if (bank.x > w + 60) bank.x = -span - 60
            if (bank.x + span < -60) bank.x = w + 60
            c.drawImage(puffs[bank.puff].light, bank.x, bank.y, span, PUFF_H * 1.1)
        }
        c.globalAlpha = 1
    }

    function skate(
        c: OffscreenCanvasRenderingContext2D,
        t: number,
        dt: number,
        alpha: number,
        moonX: number,
        moonShine: number
    ) {
        if (alpha < 0.02) return
        const { w, h, edge } = frame
        if (moonShine > 0.05) {
            c.save()
            c.globalAlpha = 0.065 * alpha * moonShine
            c.drawImage(puffs[0].light, moonX - w * 0.22, edge + 6, w * 0.44, (h - edge) * 0.78)
            c.restore()
        }
        c.lineWidth = 0.7
        for (const strong of [false, true]) {
            c.strokeStyle = `rgba(226,234,242,${((strong ? 0.065 : 0.032) * alpha).toFixed(3)})`
            c.beginPath()
            for (const s of scratches) {
                if (s.a > 0.055 !== strong) continue
                c.moveTo(s.x0, s.y0)
                c.quadraticCurveTo(s.cx, s.cy, s.x1, s.y1)
            }
            c.stroke()
        }
        for (const skater of skaters) {
            const stroke = Math.sin(t * 2.6 + skater.p)
            skater.x += skater.v * dt * (0.82 + 0.22 * Math.abs(stroke))
            if (skater.x > w + 30) skater.x = -30
            if (skater.x < -30) skater.x = w + 30
            const facing = Math.sign(skater.v)
            const scale = 0.85 + ((skater.y - edge) / (h - edge)) * 0.9
            const trailLen = 36 * scale
            c.strokeStyle = `rgba(226,236,246,${(0.11 * alpha).toFixed(3)})`
            c.lineWidth = 0.75
            c.beginPath()
            c.moveTo(skater.x, skater.y + 0.5)
            c.quadraticCurveTo(
                skater.x - facing * trailLen * 0.5,
                skater.y + 0.5 - stroke * 2.2,
                skater.x - facing * trailLen,
                skater.y + 0.5
            )
            c.stroke()
            c.save()
            c.globalAlpha = alpha * 0.16
            c.translate(0, skater.y * 2 + 1)
            c.scale(1, -1)
            drawSkater(c, skater.x, skater.y, facing, scale, stroke)
            c.restore()
            c.globalAlpha = alpha
            drawSkater(c, skater.x, skater.y, facing, scale, stroke)
        }
        c.globalAlpha = 1
    }

    return { resize, moon, clouds: drawClouds, storm, rain, snow, mist, skate, splashRing }
}
