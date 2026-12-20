import type { HostMessage } from '@/core/components/footer/scene/lemmer-protocol'
import type { createLemmerScene } from '@/core/components/footer/scene/lemmer-scene'
import { createLemmerSky } from '@/core/components/footer/scene/lemmer-sky'
import { calm, previews, toConditions } from '@/core/components/footer/scene/lemmer-weather'

export const landmarks = ['gemaal', 'beacon', 'sluis'] as const
export type Landmark = (typeof landmarks)[number]
export type Landscape = Landmark | 'panorama'
export type Switches = Record<Landmark, boolean>
type Options = Parameters<typeof createLemmerScene>[0]
const water = 266
const tau = Math.PI * 2
const ink = '#121313'
const gold = '#dcc49e'

function noise(i: number) {
    const value = Math.sin(i * 12.9898 + 77.8) * 43758.5453
    return value - Math.floor(value)
}

/**
 * @name createLandscape
 * @description Connects a Rail landscape to the site's weather, resize and visibility events.
 * @example
 * createLandscape('gemaal', options)
 */
export function createLandscape(scene: Landscape, { canvas, weather, reduced, post }: Options) {
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Canvas 2D unavailable')
    const c = context
    const sky = createLemmerSky()
    const live = weather ? toConditions(weather) : calm
    let air = live
    let width = 0,
        scale = 1,
        ratio = 1
    let visible = false,
        hidden = false,
        frame = 0,
        last = 0,
        t = 0
    let splash = { x: 0, y: 0, start: -5 }
    const combined = scene === 'panorama'
    let active: Switches = { beacon: false, gemaal: false, sluis: false }
    const levels = { beacon: 0, gemaal: 0, sluis: 0 }
    function panoramaScale() {
        return Math.min(1.05, width / 1090)
    }
    function pumpScale() {
        return combined ? panoramaScale() : Math.min(1.13, width / 417)
    }
    function pumpX() {
        return width * (combined ? 0.185 : 0.47)
    }
    let lastWake = -1
    let wakeX = 0
    let wakeY = 0
    const sunset = scene === 'gemaal'

    function box(x: number, y: number, w: number, h: number, color: string) {
        c.fillStyle = color
        c.fillRect(x, y, w, h)
    }
    function disk(x: number, y: number, r: number, color: string) {
        c.fillStyle = color
        c.beginPath()
        c.arc(x, y, r, 0, tau)
        c.fill()
    }
    function glow(x: number, y: number, r: number, color: string) {
        const g = c.createRadialGradient(x, y, 0, x, y, r)
        g.addColorStop(0, color)
        g.addColorStop(1, color.slice(0, 7) + '00')
        c.fillStyle = g
        c.fillRect(x - r, y - r, 2 * r, 2 * r)
    }
    function shape(color: string, ...points: number[]) {
        c.fillStyle = color
        c.beginPath()
        for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
        c.closePath()
        c.fill()
    }
    function line(x: number, y: number, endX: number, endY: number, color: string, weight = 1) {
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(endX, endY)
        c.lineWidth = weight
        c.strokeStyle = color
        c.stroke()
    }
    function trees(start: number, end: number, height: number) {
        for (let x = start; x < end; x += 8) {
            const r = height * (0.18 + 0.32 * noise(x))
            const y = water - r - 4
            disk(x, y, r, ink)
            for (let i = 0; i < 9; i++) {
                const angle = i * 0.7
                disk(
                    x + Math.cos(angle) * r * 0.83,
                    y + Math.sin(angle) * r * 0.8,
                    r * (0.2 + 0.22 * noise(x + i)),
                    i % 3 ? ink : '#1a1b1c'
                )
            }
        }
    }
    function windowPane(x: number, y: number, w: number, h: number, lit = true) {
        box(x - 1, y - 1, w + 2, h + 2, '#131415')
        box(x, y, w, h, lit ? '#b29a78' : '#292a2b')
        if (lit) glow(x + w / 2, y + h / 2, h, '#b5aa9f40')
        box(x + w / 2 - 0.6, y, 1.2, h, ink)
        for (let row = 1; row < 3; row++) box(x, y + (h * row) / 3, w, 1, ink)
    }
    function beacon() {
        const amount = levels.beacon
        const center = width * (combined ? 0.49 : 0.39)
        for (let i = 0; i < width / 9; i++) {
            const x = noise(i) * width
            if (Math.abs(x - center) < 63) continue
            const h = 14 + noise(i + 9) * 46
            const shift = Math.sin(t * 0.8 + i) * 1.3
            line(x, water - 5, x + shift, water - h, ink, 1)
            line(x - 7, water - 8, x + shift, water - h, '#21212388', 0.55)
            box(x - 4, water - h * 0.71, 8, 1, ink)
            if (i % 7 === 0) disk(x + shift, water - h, 1, gold)
        }
        box(0, water - 10, width, 10, '#171819')
        trees(center - 120, center - 40, 28)
        trees(center + 40, center + 106, 20)
        c.save()
        c.translate(center, water - 19)
        shape('#2f2f2f', -68, 11, -45, 0, 45, 0, 68, 11)
        for (let i = 0; i < 90; i++) box(noise(i) * 92 - 46, noise(i + 31) * 9, 3, 1, '#706f6c70')
        const steel = '#9b9180'
        const dark = '#65615c'
        for (let level = 0; level < 4; level++) {
            const y = -level * 32
            const span = 32 - level * 5
            const top = span - 5
            const dir = level % 2 ? 1 : -1
            line(-dir * 11, y, dir * 11, y - 32, ink, 4)
            for (let j = 0; j < 12; j++) box(dir * (j * 2 - 11) - 3, y - j * 2.7, 6, 1, '#6f6c69')
            for (const sign of [-1, 1]) {
                line(sign * span, y, sign * top, y - 32, steel, 2.1)
                line(sign * span * 0.54, y, sign * top * 0.54, y - 32, dark, 1.6)
                line(sign * span * 0.54, y, -sign * top * 0.54, y - 32, steel, 1)
                line(sign * span, y, sign * top * 0.54, y - 32, dark)
                line(sign * span * 0.54, y, sign * top, y - 32, steel)
            }
            box(-top - 1, y - 33, top * 2 + 2, 2, steel)
        }
        if (amount > 0) {
            const sweep = reduced ? 1 : Math.cos(t * 0.75)
            const reach = Math.max(width * 0.65, 340) * sweep
            const beam = c.createLinearGradient(0, -141, reach || 1, -141)
            beam.addColorStop(0, '#ffe6b98c')
            beam.addColorStop(1, '#ffe6b900')
            c.globalAlpha = amount * Math.abs(sweep)
            c.fillStyle = beam
            c.beginPath()
            c.moveTo(-2, -144)
            c.lineTo(reach, -141 - Math.abs(reach) * 0.055)
            c.lineTo(reach, -141 + Math.abs(reach) * 0.12)
            c.lineTo(-2, -138)
            c.fill()
            c.globalAlpha = 1
        }
        box(-15, -131, 30, 3, ink)
        box(-15, -138, 30, 1, ink)
        for (let i = -15; i <= 15; i += 3) box(i, -138, 0.8, 8, ink)
        box(-8, -147, 16, 17, '#171718')
        disk(0, -146, 8, ink)
        box(-10, -148, 20, 2, '#252525')
        box(-1, -159, 2, 6, ink)
        disk(0, -158, 1.8, steel)
        box(-4, -145, 4, 8, '#726d69')
        box(-3, -144, 2, 6, '#c2beb6')
        if (amount > 0) {
            c.globalAlpha = amount
            glow(-2, -141, 55, '#ffdb9899')
            disk(-2, -141, 4, '#fff6db')
            c.globalAlpha = 1
        }
        glow(-2, -141, 14, '#cac5bb55')
        c.restore()
        for (let i = 0; i < width; i += 34) {
            box(i, water - 13, 4, 13, '#111010')
            box(i, water - 14, 4, 2, '#8d8c89')
        }
        const bx = width * (combined ? 0.575 : 0.72)
        const by = water - 2 + Math.sin(t) * 0.8
        shape('#111213', bx - 39, by - 9, bx + 42, by - 9, bx + 30, by, bx - 30, by)
        box(bx - 25, by - 12, 44, 4, '#949390')
        line(bx, by - 11, bx + Math.sin(t), by - 78, '#161617', 2)
        line(bx - 34, by - 10, bx + Math.sin(t), by - 78, '#161617')
        line(bx + 36, by - 10, bx + Math.sin(t), by - 78, '#161617')
        box(bx, by - 20, 31, 2, '#44403e')
        disk(bx, by - 78, 1.4, gold)
    }
    function gemaal() {
        const amount = levels.gemaal
        const center = pumpX()
        const s = pumpScale()
        trees(0, center - 150 * s, 50)
        trees(center + 185 * s, combined ? width * 0.404 : width, 42)
        c.save()
        c.translate(center, water)
        c.scale(s, s)
        const brick = '#443f3d'
        const trim = '#76706b'
        shape(brick, 151, -8, 157, -180, 166, -180, 172, -8)
        shape('#2a2828', 151, -8, 157, -180, 161, -180, 160, -8)
        for (let i = 0; i < 17; i++)
            box(156 - i * 0.32, -178 + i * 10, 11 + i * 0.64, 0.9, '#221f20aa')
        box(156, -181, 11, 3, ink)
        for (let i = 0; i < 30; i++) {
            const age = (i / 30 + t * 0.098) % 1
            const x = 161 + age * (72 + air.wind) + Math.sin(i * 3) * age * 7
            c.globalAlpha = amount * 0.23 * (1 - age)
            disk(x, -181 - 53 * age + Math.sin(i) * age * 5, 4 + age * 18, '#c0bdba')
        }
        c.globalAlpha = 1
        if (amount > 0) {
            c.globalAlpha = amount
            glow(161, -181, 22, '#fff5dc44')
            glow(-18, -31, 128, '#ffd59544')
            c.globalAlpha = 1
        }
        box(-153, -56, 244, 56, brick)
        shape('#201f20', -156, -54, -149, -72, 88, -72, 94, -54)
        for (let i = -147; i < 89; i += 6) line(i, -71, i - 4, -55, '#716e6d44')
        box(-151, -55, 242, 2, trim)
        for (let i = 0; i < 8; i++) {
            const x = -147 + 30 * i
            disk(x + 11, 0, 10, ink)
            box(x - 4, -52, 3, 43, '#2e2b2a')
            windowPane(x + 2, -44, 17, 25, i === 0 || amount > (i + 1) / 10)
            box(x + 1, -18, 19, 1, trim)
        }
        for (const x of [-122, -37, 52]) {
            shape('#4c4544', x - 18, -11, x - 18, -55, x, -68, x + 18, -55, x + 18, -11)
            line(x - 19, -54, x, -68, trim, 2)
            line(x, -68, x + 19, -54, trim, 2)
            windowPane(x - 5, -56, 10, 7)
            windowPane(x - 10, -41, 20, 24, amount > (x + 143) / 270)
        }
        shape('#3a3634', 92, -3, 92, -51, 119, -69, 149, -51, 149, -3)
        line(91, -51, 119, -70, ink, 3)
        line(119, -70, 151, -51, ink, 3)
        for (let i = 0; i < 4; i++) windowPane(98 + i * 12, -43, 9, 23, i === 1 || amount > 0.7)
        box(92, -10, 79, 10, '#222122')
        c.restore()
        trees(center + 170 * s, center + 219 * s, 54 * s)
        trees(center - 231 * s, center - 159 * s, 65 * s)
    }
    function lockHouse(x: number, flag: boolean) {
        c.save()
        c.translate(x, -36)
        box(-31, -47, 62, 47, '#433e3d')
        box(-31, -47, 9, 47, '#2c2a2a')
        box(-34, -4, 68, 5, ink)
        for (let i = 0; i < 6; i++) {
            box(-31, -44 + 7 * i, 8, 2, '#b9b7b2')
            box(23, -44 + 7 * i, 8, 2, '#b9b7b2')
        }
        box(-34, -50, 68, 4, '#b6b3af')
        box(-35, -53, 70, 3, ink)
        c.beginPath()
        c.moveTo(-32, -53)
        c.quadraticCurveTo(-31, -75, -17, -75)
        c.lineTo(17, -75)
        c.quadraticCurveTo(31, -75, 32, -53)
        c.fillStyle = '#212122'
        c.fill()
        for (const side of [-1, 1]) line(side * 17, -74, side * 23, -53, '#585757')
        box(-19, -77, 38, 2, '#9e9b97')
        for (let i = -18; i <= 18; i += 6) box(i - 0.5, -84, 1, 8, ink)
        box(-19, -82, 38, 1, ink)
        for (const y of [-64, -39]) {
            disk(0, y, 3, '#a29f99')
            disk(0, y, 2, ink)
        }
        box(-11, -31, 22, 22, '#aba9a4')
        windowPane(-9, -29, 18, 18, flag)
        box(-13, -10, 26, 2, '#bbb8b3')
        box(-0.6, -135, 1.2, 57, '#989795')
        if (flag) {
            for (let j = 0; j < 29; j++) {
                const y = -133 + Math.sin(j * 0.24 - t * 2) * j * 0.12 + j * 0.22
                box(-j, y, 1.1, 17, '#41444b')
                for (let k = 0; k < 3; k++) {
                    const row = (j * 0.65 + k * 7) % 21
                    if (row < 14) box(-j, y + row, 1.1, 3, '#d3d3d0')
                }
                if (j % 8 === 4) disk(-j, y + ((j * 0.65) % 12) + 2, 1.6, '#604d4d')
            }
        }
        c.restore()
    }
    function sluis() {
        const amount = levels.sluis
        const s = combined ? panoramaScale() : Math.min(1.08, width / 410)
        c.save()
        if (combined) {
            c.beginPath()
            c.rect(width * 0.596, 0, width * 0.404, water)
            c.clip()
        }
        c.translate(width * (combined ? 0.79 : 0.5), water)
        c.scale(s, s)
        const edge = width / (2 * s)
        for (let i = -6; i <= 6; i++) {
            const x = i * 15
            const h = 18 + noise(i) * 17
            box(x, -h, 15, h, '#2d2a2b')
            shape(ink, x - 1, -h, x + 7, -h - 8, x + 16, -h)
            windowPane(x + 5, -h + 3, 5, 8, i % 2 === 0)
        }
        for (const sign of [-1, 1]) {
            c.save()
            c.scale(sign, 1)
            for (let x = 164; x < edge + 50; x += 46) {
                const h = 44 + noise(x) * 26
                box(x, -h - 27, 45, h, '#292828')
                shape('#1a191a', x - 2, -h - 27, x + 22, -h - 51, x + 47, -h - 27)
                for (let j = 0; j < 3; j++)
                    windowPane(x + 5 + j * 13, -h - 19, 8, 14, noise(x + j) > 0.4)
            }
            box(64, -36, edge, 36, '#2a292a')
            box(64, -38, edge, 3, '#817f7c')
            for (let i = 0; i < 4; i++) box(64, -31 + i * 7, edge, 1, '#3c3b3b')
            box(37, -25, 30, 25, '#121213')
            for (let i = 0; i < 5; i++) box(39 + i * 6, -23, 1, 23, '#343232')
            const gap = 37 * amount
            box(gap, -25, 38 - gap, 25, '#171615')
            box(gap, -26, 38 - gap, 2, '#877968')
            for (let i = 0; i < 6; i++) box(gap + ((37 - gap) * i) / 6, -23, 1, 23, '#393531')
            line(gap, -23, 37, 0, '#52483c', 1.8)
            line(51, -28, 57, -86, '#92908e', 1.8)
            line(63, -28, 57, -86, '#92908e', 1.8)
            for (let j = 0; j < 4; j++) line(52 + j, -31 - j * 12, 61 - j, -43 - j * 12, '#807f7d')
            box(54, -91, 6, 7, ink)
            disk(57, -88, 2, gold)
            glow(57, -88, 12, '#b7ae9f55')
            const open = amount > 0.96
            disk(48, -29, 2.6, open ? '#92d5b6' : '#d97b64')
            glow(48, -29, 16, open ? '#84ffc677' : '#ff816455')
            for (let x = 80; x < edge; x += 28) box(x, -17, 4, 17, ink)
            box(66, -15, edge, 3, '#5b5957')
            box(66, -5, edge, 4, ink)
            c.restore()
            lockHouse(sign * 125, sign < 0)
        }
        c.restore()
    }
    function backdrop(dt: number) {
        const gradient = c.createLinearGradient(0, 0, 0, water)
        gradient.addColorStop(0, '#111010')
        gradient.addColorStop(0.38, '#171717')
        gradient.addColorStop(0.78, sunset ? '#383431' : '#2c2d2e')
        gradient.addColorStop(1, sunset ? '#62584c' : '#464648')
        c.fillStyle = gradient
        c.fillRect(0, 0, width, water)
        for (let i = 1; i < width * 0.31; i++) {
            const x = noise(i) * width,
                y = noise(i + 300) * 180 + 22
            c.globalAlpha = (0.4 + 0.24 * Math.cos(i + t * 0.7)) * (sunset ? 0.4 : 1)
            disk(x, y, noise(i + 90) * 0.85, '#dddcd7')
        }
        c.globalAlpha = 1
        const x = width * (combined ? 0.406 : sunset ? 0.18 : 0.68),
            y = sunset ? 220 : 128
        glow(x, y, sunset ? 108 : 64, sunset ? '#dec39e42' : '#e5e5e526')
        disk(x, y, sunset ? 17 : 12, sunset ? '#c1ab8d' : '#cac8c4')
        if (!sunset) disk(x - 4, y - 3, 11, '#272728')
        sky.clouds(c, dt, air, air.across * air.wind * 0.25, { x, y, k: 0.8 })
        sky.storm(c, t, air.thunder, reduced)
        for (let layer = 0; layer < 3; layer++) {
            const height = sunset ? 7 : 9
            const base = water - 6 - height * (1 - layer * 0.32)
            c.fillStyle = ['#19191c44', '#17171980', '#131415cf'][layer]
            c.beginPath()
            c.moveTo(0, water)
            for (let i = 0; i < width + 4; i += 3) {
                const phase = i * 0.012 + layer * 11
                const ridge =
                    height *
                    (Math.sin(phase) * 0.33 +
                        Math.sin(phase * 2.9) * 0.13 +
                        Math.sin(phase * 0.24) * 0.22)
                c.lineTo(i, base + ridge - noise(i + layer) * 4)
            }
            c.lineTo(width, water)
            c.fill()
        }
        for (let i = 0; i < width / 11; i++) {
            const bx = noise(i) * width
            glow(bx, water - 9, 6, '#b3a89b33')
            box(bx, water - 10, noise(i + 17) * 2, 1.3, '#c3bcb299')
        }
        if (combined || scene === 'beacon') beacon()
        if (combined || sunset) gemaal()
        if (combined || scene === 'sluis') sluis()
    }
    function reflection() {
        box(0, water, width, 440 - water, '#121213')
        for (let j = 0; j < 174; j += 2) {
            const offset =
                (Math.sin(j * 0.4 + t * 2) + Math.sin(j * 3.5 - t * 1.3)) * (0.8 + j * 0.04)
            const sourceY = Math.round((water - j - 2) * ratio)
            c.drawImage(
                canvas,
                0,
                sourceY,
                canvas.width,
                Math.ceil(2 * ratio),
                offset,
                water + j,
                width,
                2
            )
        }
        const fade = c.createLinearGradient(0, water, 0, 440)
        fade.addColorStop(0, sunset ? '#1a181a66' : '#0f111373')
        fade.addColorStop(0.58, '#111010db')
        fade.addColorStop(1, '#111010')
        c.fillStyle = fade
        c.fillRect(0, water, width, 174)
        for (let i = 0; i < width * 0.48; i++) {
            const x = noise(i) * width
            const y = water + noise(i + 823) * 85
            const size = 1 + noise(i + 631) * 13
            c.globalAlpha = (1 + Math.sin(t * 1.4 + i)) * 0.14
            box(x + Math.sin(t + i) * 4, y, size, 0.7, sunset ? gold : '#bcc3c5')
        }
        const amount = levels.gemaal
        if (amount > 0) {
            const s = pumpScale()
            for (let i = 0; i < 8; i++) {
                for (let j = 0; j < 20; j++) {
                    const progress = (t * 0.55 + noise(j + i * 31)) % 1
                    c.globalAlpha = amount * (1 - progress) * 0.65
                    box(
                        pumpX() + (-136 + i * 30 + (noise(j) - 0.5) * (18 + progress * 20)) * s,
                        water + progress * 32,
                        2 + progress * 5,
                        1,
                        '#d7cdbb'
                    )
                }
            }
        }
        const age = t - splash.start
        if (age < 2.4) {
            c.globalAlpha = 0.6 * (1 - age / 2.4)
            c.strokeStyle = '#c1c6c6'
            for (let i = 0; i < 3; i++) {
                const r = age * 34 - i * 9
                if (r <= 0) continue
                c.beginPath()
                c.ellipse(splash.x, splash.y, r, r * 0.18, 0, 0, tau)
                c.stroke()
            }
        }
        c.globalAlpha = 1
    }
    function skutsje() {
        const x = ((width * 0.72 + t * 13) % (width + 170)) - 85
        const y = water + 63 + Math.sin(t * 1.35) * 1.3
        c.save()
        c.translate(x, y)
        for (let i = 0; i < 22; i++) {
            const phase = (i / 22 + t * 0.32) % 1
            c.globalAlpha = (1 - phase) * 0.32
            box(-54 - phase * 83, phase * 9 + noise(i) * 3, 6 + noise(i) * 16, 0.85, '#dcd3bf')
        }
        c.globalAlpha = 1
        c.rotate(Math.sin(t * 0.92) * 0.018)
        line(6, -6, 6, -99, ink, 2.4)
        line(-63, -14, -9, -92, '#171617')
        line(6, -94, 60, -11, ink)
        shape('#514640', 3, -85, -19, -74, -54, -21, 3, -17)
        shape('#373334', 10, -79, 49, -17, 10, -20)
        for (let i = 0; i < 5; i++) line(3, -27 - i * 12, -49 + i * 8, -29 - i * 11, '#211d1c66')
        line(5, -86, -20, -75, ink, 2)
        line(5, -17, -57, -20, ink, 2)
        shape('#151413', -67, -14, -44, -10, 40, -10, 66, -16, 56, -4, 40, 0, -49, 0)
        line(-62, -11, 51, -8, '#79644d', 1.4)
        shape('#8f5643', 6, -99, -16, -98 + Math.sin(t * 3) * 2, 6, -95)
        glow(54, -13, 10, '#edc7896e')
        disk(54, -13, 1.5, gold)
        c.restore()
    }
    function paint(dt: number) {
        c.setTransform(ratio, 0, 0, ratio, 0, 0)
        for (const landmark of landmarks) {
            const target = active[landmark] ? 1 : 0
            const speed = landmark === 'beacon' ? 5 : 1.15
            const delta = target - levels[landmark]
            levels[landmark] = reduced
                ? target
                : levels[landmark] + Math.sign(delta) * Math.min(Math.abs(delta), dt * speed)
        }
        backdrop(dt)
        reflection()
        if (combined) skutsje()
        sky.rain(c, t, dt, air.rain, air.across * 0.35, 1, (x, y, size) =>
            sky.splashRing(x, y, t, size)
        )
        sky.snow(c, t, dt, air.snow, air.across * air.wind, 1)
        sky.mist(c, dt, air.fog, air.across * air.wind, 1)
    }
    function tick(now: number) {
        if (now - last >= 1000 / 30) {
            const dt = Math.min(0.1, (now - last) / 1000)
            last = now
            t += dt
            paint(dt)
        }
        frame = requestAnimationFrame(tick)
    }
    function sync() {
        cancelAnimationFrame(frame)
        if (hidden || !visible || !width) return
        paint(0)
        post({ type: 'painted' })
        if (!reduced) {
            last = performance.now()
            frame = requestAnimationFrame(tick)
        }
    }
    function receive(message: HostMessage) {
        switch (message.type) {
            case 'size':
                if (!message.height || !message.width) return
                scale = message.height / 440
                width = message.width / scale
                ratio = Math.min(scale * message.dpr, Math.sqrt(850000 / (width * 440)))
                canvas.width = Math.round(width * ratio)
                canvas.height = Math.round(440 * ratio)
                sky.resize({ w: width, h: 440, edge: water })
                break
            case 'visible':
                visible = message.value
                break
            case 'hidden':
                hidden = message.value
                break
            case 'reduced':
                reduced = message.value
                break
            case 'preview':
                air = previews[message.index]?.conditions ?? live
                break
            case 'pointer': {
                const x = message.x / scale
                const y = message.y / scale
                if (
                    reduced ||
                    y < water ||
                    t - lastWake < 0.075 ||
                    Math.hypot(x - wakeX, y - wakeY) < 9
                )
                    return
                sky.splashRing(x, y, t, 1.8)
                wakeX = x
                wakeY = y
                lastWake = t
                return
            }
            case 'click':
                if (message.y / scale < water || reduced) return
                splash = { x: message.x / scale, y: message.y / scale, start: t }
                return
            default:
                return
        }
        sync()
    }
    return {
        receive,
        setActive(next: Switches) {
            active = next
            if (reduced) sync()
        },
        dispose() {
            cancelAnimationFrame(frame)
        }
    }
}
