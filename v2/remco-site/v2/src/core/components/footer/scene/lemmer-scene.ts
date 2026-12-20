import type { LemmerWeather } from '@/types/semantics'

import { SCENE_H, type HostMessage, type SceneMessage } from './lemmer-protocol'
import { createLemmerSky } from './lemmer-sky'
import {
    calm,
    easeConditions,
    moonPhase,
    previews,
    ramp,
    toConditions,
    type Conditions
} from './lemmer-weather'

type SceneOptions = {
    canvas: OffscreenCanvas
    weather: LemmerWeather | null
    reduced: boolean
    post: (message: SceneMessage) => void
}

type HouseType = 'klok' | 'tuit' | 'lijst' | 'zadel' | 'step'
type WindowTone = 'warm' | 'soft' | 'cool' | 'tv'

type Pane = {
    x: number
    y: number
    w: number
    h: number
    on: boolean
    a: number
    lv: number
    f: number
    c: number
    rank: number
    mine: boolean
    tone: WindowTone
    phase: number
}

type Shape = {
    x: number
    w: number
    h: number
    gh: number
    type: HouseType
}

type House = Shape & {
    shade: string
    wins: Pane[]
    doorX: number
    chimney: number
}

type BackPane = {
    x: number
    y: number
    w: number
    h: number
    a: number
    rank: number
}

type BackHouse = Shape & {
    shade: string
    wins: BackPane[]
}

type Star = { x: number; y: number; a: number; p: number }
type Turbine = { x: number; s: number; hub: number; blade: number; phase: number; rate: number }
type Racer = { x: number; v: number; h: number }
type Dash = { x: number; y: number; w: number; p: number }
type Boat = { x: number; len: number; mast: number }
type Ripple = { x: number; y: number; t: number; amp: number }
type Puff = { x: number; y: number; t: number; scale: number; rise: number; bright: number }
type Shooting = { x: number; y: number; t: number; vx: number; vy: number }
type Sailer = {
    sprite: OffscreenCanvas
    len: number
    mast: number
    width: number
    height: number
    wl: number
    ox: number
}

const H = SCENE_H
const BASE = 262
const EDGE = 278
const ROAD = EDGE - 3
const LANE = EDGE + 76
const OPEN = 1.2
const PORTAL = 44
const HORIZON = BASE - 12
const HOUSE_TYPES: HouseType[] = [
    'klok',
    'tuit',
    'lijst',
    'zadel',
    'klok',
    'zadel',
    'step',
    'tuit',
    'zadel'
]
const FRAME_MS = 1000 / 60
const SMOOTH_COST_MS = 4
const SCROLL_SETTLE_MS = 400
const WEATHER_SETTLE_MS = 3000
const RIPPLE_MS = 2400
const LIVE_FROM = 0.35
const MAX_PIXELS = 750_000
const BACK_TYPES: HouseType[] = ['klok', 'tuit', 'zadel', 'lijst', 'zadel', 'step']

function makeGlow(radius: number, rgb: string) {
    const size = radius * 2
    const sprite = new OffscreenCanvas(1, 1)
    sprite.width = size
    sprite.height = size
    const c = sprite.getContext('2d')
    if (!c) return sprite
    const grad = c.createRadialGradient(radius, radius, 0, radius, radius, radius)
    grad.addColorStop(0, `rgba(${rgb},1)`)
    grad.addColorStop(1, `rgba(${rgb},0)`)
    c.fillStyle = grad
    c.fillRect(0, 0, size, size)
    return sprite
}

function makeRand(seed: number) {
    let state = seed
    return () => {
        state |= 0
        state = (state + 0x6d2b79f5) | 0
        let value = Math.imul(state ^ (state >>> 15), 1 | state)
        value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
        return ((value ^ (value >>> 14)) >>> 0) / 4294967296
    }
}

function clamp(value: number) {
    return Math.max(0, Math.min(1, value))
}

function smooth(from: number, to: number, value: number) {
    const k = clamp((value - from) / (to - from))
    return k * k * (3 - 2 * k)
}

type Rgb = readonly [number, number, number]

function blendRgb(a: Rgb, b: Rgb, k: number): Rgb {
    const t = clamp(k)
    return [
        Math.round(a[0] + (b[0] - a[0]) * t),
        Math.round(a[1] + (b[1] - a[1]) * t),
        Math.round(a[2] + (b[2] - a[2]) * t)
    ]
}

function rgbCss(color: Rgb) {
    return `rgb(${color[0]},${color[1]},${color[2]})`
}

/**
 * @name createLemmerScene
 * @description Runs the hand-drawn Lemmer night scene on an OffscreenCanvas inside a worker. It renders only while the host reports the footer on screen and the tab visible, holds still until a third of it has been revealed, follows display refresh while drawing is cheap, draws a single still frame under reduced motion and draws the weather Lemmer has right now. The host forwards scroll, size, pointer and weather preview changes through `receive`.
 * @example
 * const scene = createLemmerScene({ canvas, weather, reduced, post });
 * scene.receive({ type: "visible", value: true });
 * scene.dispose();
 */
export function createLemmerScene({ canvas, weather, reduced: startReduced, post }: SceneOptions) {
    const ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: true })
    const off = new OffscreenCanvas(1, 1)
    const oc = off.getContext('2d', { alpha: false })
    if (!ctx || !oc)
        return { receive: (_message: HostMessage) => undefined, dispose: () => undefined }
    const frame: (callback: FrameRequestCallback) => number =
        typeof requestAnimationFrame === 'function'
            ? requestAnimationFrame
            : (callback) => self.setTimeout(() => callback(performance.now()), 16)
    const cancelFrame: (id: number) => void =
        typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame : self.clearTimeout

    const glowMine = makeGlow(40, '255,214,150')
    const glowGemaal = makeGlow(95, '255,214,170')
    const glowLamp = makeGlow(30, '250,250,250')
    const glowLight = makeGlow(22, '255,236,190')
    const glowFlag = makeGlow(36, '255,255,255')
    const glowTop = makeGlow(16, '250,250,250')
    const glowRed = makeGlow(7, '239,68,68')
    const glowGreen = makeGlow(7, '74,222,128')
    const glowChurch = makeGlow(46, '255,196,120')
    const glowSteam = makeGlow(28, '216,222,230')
    const glowWarm = makeGlow(26, '255,216,158')
    const hazeGrad = oc.createLinearGradient(0, BASE - 160, 0, BASE)
    hazeGrad.addColorStop(0, 'rgba(24,23,23,0)')
    hazeGrad.addColorStop(1, 'rgba(24,23,23,0.6)')
    let cachedSkyKey = -1
    let backdropGrad: CanvasGradient = oc.createLinearGradient(0, 0, 0, EDGE)
    backdropGrad.addColorStop(0, '#111010')
    backdropGrad.addColorStop(1, '#191818')
    let cachedMurkKey = -1
    let cachedAtmoGrad: CanvasGradient = hazeGrad

    let reduced = startReduced
    let hidden = false
    const seed = (Math.random() * 2 ** 32) >>> 0
    const timeFmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Amsterdam',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23'
    })
    const clockNow = { h: 0, m: 0, s: 0, hms: '00:00:00', digits: [0, 0, 0, 0, 0, 0] }
    const bridge = { a: OPEN }
    const bike = { x: 0, pedal: 0, rest: 0 }
    const sailer = { x: 0, wake: 0, speed: 10 }
    const ripples: Ripple[] = []
    const smoke: Puff[] = []
    let W = 0
    let S = 1
    let cssW = 0
    let dpr = 1
    let rand = makeRand(seed)
    let houses: House[] = []
    let backHouses: BackHouse[] = []
    let lampXs: number[] = []
    let stars: Star[] = []
    let turbines: Turbine[] = []
    let moored: Boat[] = []
    let myHouse: House | null = null
    let myWin: Pane | null = null
    let gap: { x: number; w: number } | null = null
    let gemaal = { x: 0, w: 132 }
    let lake: { end: number } | null = null
    let flag: { x: number; tex: OffscreenCanvas } | null = null
    let moon = { x: 0, y: 0 }
    let racers: Racer[] = []
    let shimmer: Dash[] = []
    let church = { x: 0 }
    let sail: Sailer | null = null
    let visible = false
    let raf = 0
    let last = 0
    let revealP = 0
    let homeLit = false
    let bridgeOverride: 'open' | 'closed' | null = null
    let steamSurge = 0
    let stormFlash = 0
    let lighthouseFacing = 0
    let skyOpen = 1
    let flickerTimer = 0
    let smokeAt = 0
    let shooting: Shooting | null = null
    let nextShoot = Number.POSITIVE_INFINITY
    let lift = { far: 0, back: 0, front: 0 }
    let lastRipple = { x: -99, y: -99, t: 0 }
    let splashed = false
    let flipK = 0
    let scrolledAt = Number.NEGATIVE_INFINITY
    let awakeUntil = 0
    let paintedAt = 0
    let cost = 0
    let spaceTop = 0
    let lastScrollY = 0
    let viewH = 0
    let lastCursor = ''
    let wavePoints = new Float32Array(0)
    const sky = createLemmerSky()
    const phase = moonPhase(new Date())
    const moonlight = (1 - Math.cos(phase * Math.PI * 2)) / 2
    const live = weather ? toConditions(weather) : calm
    const drawn: Conditions = { ...live }
    const air = { blow: calm.wind, drift: 0, side: 1, spin: 0, flap: 0 }
    let target = live
    let preview = -1

    function skyBackdrop(c: OffscreenCanvasRenderingContext2D) {
        const bucket = clockNow.h * 4 + Math.floor(clockNow.m / 15)
        if (bucket === cachedSkyKey) return backdropGrad
        cachedSkyKey = bucket
        const hour = clockNow.h + clockNow.m / 60
        const night: Rgb = [25, 24, 24]
        const twilight: Rgb = [24, 29, 40]
        const day: Rgb = [24, 28, 36]
        const duskWarm: Rgb = [40, 31, 28]
        const dawnWarm: Rgb = [37, 30, 34]
        let mid: Rgb
        let low: Rgb
        if (hour >= 5 && hour < 7.5) {
            const k = Math.sin(((hour - 5) / 2.5) * Math.PI)
            mid = blendRgb(night, twilight, smooth(5, 7, hour))
            low = blendRgb(blendRgb(night, day, (hour - 5) / 2.5), dawnWarm, k * 0.72)
        } else if (hour >= 7.5 && hour < 17) {
            mid = blendRgb(night, twilight, 0.35)
            low = blendRgb(night, day, 0.75)
        } else if (hour >= 17 && hour < 21.5) {
            const k = Math.sin(((hour - 17) / 4.5) * Math.PI)
            mid = blendRgb(twilight, night, smooth(19.5, 21.5, hour))
            low = blendRgb(blendRgb(day, night, (hour - 17) / 4.5), duskWarm, k * 0.85)
        } else {
            mid = [21, 20, 21]
            low = night
        }
        const grad = c.createLinearGradient(0, 0, 0, EDGE)
        grad.addColorStop(0, '#111010')
        grad.addColorStop(0.55, rgbCss(mid))
        grad.addColorStop(1, rgbCss(low))
        backdropGrad = grad
        return backdropGrad
    }

    function readClock() {
        const parts = timeFmt.formatToParts(new Date())
        let hour = '00'
        let minute = '00'
        let second = '00'
        for (const part of parts) {
            if (part.type === 'hour') hour = part.value
            else if (part.type === 'minute') minute = part.value
            else if (part.type === 'second') second = part.value
        }
        clockNow.h = Number(hour)
        clockNow.m = Number(minute)
        clockNow.s = Number(second)
        clockNow.hms = `${hour}:${minute}:${second}`
        clockNow.digits[0] = Math.floor(clockNow.h / 10)
        clockNow.digits[1] = clockNow.h % 10
        clockNow.digits[2] = Math.floor(clockNow.m / 10)
        clockNow.digits[3] = clockNow.m % 10
        clockNow.digits[4] = Math.floor(clockNow.s / 10)
        clockNow.digits[5] = clockNow.s % 10
    }

    function litChance() {
        const hour = clockNow.h
        if (hour >= 18 && hour < 23) return 0.46
        if (hour >= 23 || hour < 1) return 0.26
        if (hour < 6) return 0.08
        if (hour < 9) return 0.3
        return 0.16
    }

    function makeHouse(x: number, w: number, forced?: HouseType, isMine = false): House {
        const type = forced ?? HOUSE_TYPES[Math.floor(rand() * HOUSE_TYPES.length)]
        const floors = isMine ? 3 : 2 + Math.floor(rand() * 2) + (rand() < 0.18 ? 1 : 0)
        const fh = 25
        const h = fh * floors + (isMine ? 6 : Math.floor(rand() * 7))
        const gh = type === 'lijst' ? 0 : type === 'zadel' ? 20 + rand() * 9 : 16 + rand() * 12
        const shade = ['#1a1a1a', '#1d1c1c', '#1b1a1a', '#1f1f1f', '#191818'][
            Math.floor(rand() * 5)
        ]
        const cols = type === 'zadel' ? (w >= 70 ? 4 : 3) : w >= 58 ? 3 : 2
        const chance = litChance()
        const wins: Pane[] = []
        function pickTone(): WindowTone {
            const r = rand()
            if (r < 0.46) return 'warm'
            if (r < 0.8) return 'soft'
            if (r < 0.92) return 'cool'
            return 'tv'
        }
        function win(fields: Pick<Pane, 'x' | 'y' | 'w' | 'h' | 'on' | 'a' | 'f' | 'c'>): Pane {
            return {
                ...fields,
                lv: 0,
                rank: 0,
                mine: false,
                tone: pickTone(),
                phase: rand() * 6.28
            }
        }
        for (let f = 1; f < floors; f++) {
            const spacing = (w - cols * 7) / (cols + 1)
            for (let c = 0; c < cols; c++) {
                const on = !isMine && rand() < chance
                wins.push(
                    win({
                        x: x + spacing + c * (7 + spacing),
                        y: BASE - f * fh - 18,
                        w: 7,
                        h: 12,
                        on,
                        a: 0.2 + rand() * 0.32,
                        f,
                        c
                    })
                )
            }
        }
        if (!isMine && rand() < 0.45) {
            const on = rand() < chance
            wins.push(
                win({
                    x: x + w * 0.52,
                    y: BASE - 17,
                    w: Math.round(Math.min(16, w * 0.3)),
                    h: 10,
                    on,
                    a: 0.16 + rand() * 0.24,
                    f: 0,
                    c: 9
                })
            )
        }
        if (type === 'zadel') {
            const on = rand() < chance * 0.7
            wins.push(
                win({
                    x: x + w / 2 - 3,
                    y: BASE - h - gh * 0.66,
                    w: 6,
                    h: 6,
                    on,
                    a: 0.16 + rand() * 0.2,
                    f: floors,
                    c: 0
                })
            )
        } else if (gh > 20) {
            const on = rand() < chance * 0.6
            wins.push(
                win({
                    x: x + w / 2 - 3,
                    y: BASE - h - gh * 0.6,
                    w: 6,
                    h: 8,
                    on,
                    a: 0.16 + rand() * 0.2,
                    f: floors,
                    c: 0
                })
            )
        }
        return {
            x,
            w,
            h,
            gh,
            type,
            shade,
            wins,
            doorX: x + w * 0.18,
            chimney: x + w * (rand() < 0.5 ? 0.3 : 0.7)
        }
    }

    function build() {
        rand = makeRand(seed)
        houses = []
        const mw = 60
        const mine = makeHouse(Math.round(W / 2 - mw / 2), mw, 'klok', true)
        myHouse = mine
        myWin = mine.wins.find((win) => win.f === 2 && win.c === 1) ?? null
        if (myWin) {
            myWin.mine = true
            myWin.on = homeLit
        }
        houses.push(mine)
        lake = W >= 560 ? { end: Math.round(W * 0.2) } : null
        gemaal = { x: lake ? lake.end + 4 : 6, w: 132 }
        const townStart = gemaal.x + gemaal.w + 4
        let x = mine.x
        while (x > townStart) {
            let w = 42 + Math.floor(rand() * 34)
            if (x - w < townStart) w = x - townStart
            if (w < 24) break
            x -= w
            houses.unshift(makeHouse(x, w))
        }
        x = mine.x + mine.w
        gap = null
        let placed = 0
        const before = W < 560 ? 1 : 3
        while (x < W + 60) {
            if (!gap && placed === before) {
                gap = { x, w: 96 }
                x += gap.w
                continue
            }
            const w = 42 + Math.floor(rand() * 34)
            houses.push(makeHouse(x, w))
            x += w
            placed++
        }
        backHouses = []
        for (let bx = -W * 0.2; bx < W * 1.2;) {
            const w = 34 + Math.floor(rand() * 30)
            const floors = 3 + Math.floor(rand() * 3)
            const h = floors * 25
            const wins: BackPane[] = []
            for (let f = 1; f < floors; f++) {
                for (let c = 0; c < 2; c++) {
                    if (rand() > litChance() * 0.5) continue
                    wins.push({
                        x: bx + w * (c ? 0.6 : 0.22),
                        y: BASE - f * 25 - 15,
                        w: 6,
                        h: 9,
                        a: 0.08 + rand() * 0.14,
                        rank: Math.min(1, Math.abs(bx - W / 2) / Math.max(1, W / 2))
                    })
                }
            }
            if (W / 2 + (bx + w - W / 2) * 0.8 < townStart - 20) {
                bx += w
                continue
            }
            backHouses.push({
                x: bx,
                w,
                h,
                gh: 14 + rand() * 12,
                type: BACK_TYPES[Math.floor(rand() * BACK_TYPES.length)],
                shade: ['#141313', '#151414', '#131212'][Math.floor(rand() * 3)],
                wins
            })
            bx += w
        }
        stars = Array.from({ length: Math.round(W / 24) }, () => ({
            x: rand() * W,
            y: 40 + rand() * 110,
            a: 0.06 + rand() * 0.26,
            p: rand() * 6.28
        }))
        church = { x: Math.round(W * (W < 560 ? 0.8 : 0.7)) }
        turbines = []
        racers = []
        shimmer = []
        moon = lake ? { x: Math.round(lake.end * 0.4), y: 70 } : { x: Math.round(W * 0.42), y: 128 }
        if (lake) {
            const count = Math.max(3, Math.round(lake.end / 58))
            for (let i = 0; i < count; i++) {
                const s = 0.66 - i * 0.03
                turbines.push({
                    x: 16 + (i * (lake.end - 74)) / (count - 1),
                    s,
                    hub: -76 * s,
                    blade: 27 * s,
                    phase: rand() * 6.28,
                    rate: 0.85 + rand() * 0.18
                })
            }
            for (let i = 0; i < 4; i++) {
                racers.push({
                    x: rand() * lake.end,
                    v: (rand() < 0.5 ? -1 : 1) * (3 + rand() * 4),
                    h: 13 + rand() * 8
                })
            }
            for (let i = 0; i < Math.round(lake.end / 9); i++) {
                shimmer.push({
                    x: rand() * lake.end,
                    y: rand(),
                    w: 3 + rand() * 9,
                    p: rand() * 6.28
                })
            }
        }
        flag = { x: lake ? lake.end - 24 : gemaal.x + gemaal.w + 10, tex: makeFlag() }
        moored =
            W < 560
                ? [{ x: 6, len: 92, mast: 132 }]
                : [
                      { x: Math.round(W * 0.33), len: 104, mast: 150 },
                      { x: Math.round(W * 0.545), len: 90, mast: 134 }
                  ]
        const centre = mine.x + mine.w / 2
        for (const house of houses) {
            for (const win of house.wins) {
                win.rank = win.mine
                    ? 0
                    : Math.min(1, Math.abs(win.x - centre) / Math.max(1, W / 2)) * 0.9
            }
        }
        bike.x = gap ? gap.x - 150 : -40
        sailer.x = W * 0.12
        sail = makeSailer()
        const quayStart = lake ? lake.end - 40 : 0
        lampXs = []
        for (let x = (W / 2 + 90) % 210; x < W; x += 210) {
            if (x < quayStart + 40 || (gap && x > gap.x - 12 && x < gap.x + gap.w + 10)) continue
            lampXs.push(x)
        }
    }

    function facade(c: OffscreenCanvasRenderingContext2D, house: Shape) {
        const { x, w, gh } = house
        const top = BASE - house.h
        c.moveTo(x, BASE)
        c.lineTo(x, top)
        if (house.type === 'step') {
            const sw = w / 6
            const sh = gh / 3
            c.lineTo(x, top - sh)
            c.lineTo(x + sw, top - sh)
            c.lineTo(x + sw, top - sh * 2)
            c.lineTo(x + sw * 2, top - sh * 2)
            c.lineTo(x + sw * 2, top - gh)
            c.lineTo(x + w - sw * 2, top - gh)
            c.lineTo(x + w - sw * 2, top - sh * 2)
            c.lineTo(x + w - sw, top - sh * 2)
            c.lineTo(x + w - sw, top - sh)
            c.lineTo(x + w, top - sh)
        } else if (house.type === 'klok') {
            c.bezierCurveTo(
                x + w * 0.06,
                top - gh * 0.6,
                x + w * 0.3,
                top - gh * 0.45,
                x + w * 0.3,
                top - gh
            )
            c.lineTo(x + w * 0.7, top - gh)
            c.bezierCurveTo(x + w * 0.7, top - gh * 0.45, x + w * 0.94, top - gh * 0.6, x + w, top)
        } else if (house.type === 'tuit') {
            c.lineTo(x + w * 0.4, top - gh)
            c.lineTo(x + w * 0.6, top - gh)
        } else if (house.type === 'zadel') {
            c.lineTo(x - 3, top)
            c.lineTo(x + w * 0.24, top - gh)
            c.lineTo(x + w * 0.76, top - gh)
            c.lineTo(x + w + 3, top)
        } else {
            c.lineTo(x - 2, top)
            c.lineTo(x - 2, top - 6)
            c.lineTo(x + w + 2, top - 6)
            c.lineTo(x + w + 2, top)
        }
        c.lineTo(x + w, top)
        c.lineTo(x + w, BASE)
        c.closePath()
    }

    function snowCap(
        c: OffscreenCanvasRenderingContext2D,
        house: Shape,
        depth: number,
        tone: string
    ) {
        if (drawn.lying < 0.02) return
        c.save()
        c.translate(0, -depth * drawn.lying)
        c.beginPath()
        facade(c, house)
        c.fillStyle = `rgba(${tone},${(0.9 * drawn.lying).toFixed(3)})`
        c.fill()
        c.restore()
    }

    function drawFront(c: OffscreenCanvasRenderingContext2D, k: number, t: number) {
        const edgeStroke =
            stormFlash > 0.04
                ? `rgba(212,226,255,${(0.04 + 0.16 * stormFlash).toFixed(3)})`
                : 'rgba(255,255,255,0.04)'
        for (const house of houses) {
            const top = BASE - house.h
            snowCap(c, house, 2.4, '196,202,214')
            c.beginPath()
            facade(c, house)
            c.fillStyle = house.shade
            c.fill()
            c.strokeStyle = edgeStroke
            c.lineWidth = 1
            c.stroke()
            if (house.type === 'zadel') {
                c.fillStyle = '#151414'
                c.beginPath()
                c.moveTo(house.x - 3, top)
                c.lineTo(house.x + house.w * 0.24, top - house.gh)
                c.lineTo(house.x + house.w * 0.76, top - house.gh)
                c.lineTo(house.x + house.w + 3, top)
                c.closePath()
                c.fill()
                c.fillStyle = house.shade
                c.fillRect(house.x + house.w / 2 - 7, top - house.gh * 0.78, 14, house.gh * 0.4)
                c.fillRect(house.chimney - 2, top - house.gh - 7, 5, 9)
            } else if (house.gh > 0) {
                c.fillStyle = 'rgba(255,255,255,0.05)'
                c.fillRect(house.x + house.w / 2 - 1, top - house.gh + 2, 2, 2)
            }
            c.fillStyle = 'rgba(0,0,0,0.45)'
            c.fillRect(house.doorX, BASE - 15, 8, 15)
            for (const win of house.wins) {
                const target = win.on && revealP >= win.rank ? 1 : 0
                win.lv += (target - win.lv) * k
                c.fillStyle = 'rgba(255,255,255,0.07)'
                c.fillRect(win.x - 1, win.y - 1, win.w + 2, win.h + 2)
                c.fillStyle = '#0c0b0b'
                c.fillRect(win.x, win.y, win.w, win.h)
                if (win.lv < 0.01) continue
                if (win.mine) {
                    c.globalAlpha = 0.3 * win.lv
                    c.drawImage(glowMine, win.x + win.w / 2 - 40, win.y + win.h / 2 - 40, 80, 80)
                    c.globalAlpha = 1
                    c.fillStyle = `rgba(255,236,200,${(0.95 * win.lv).toFixed(3)})`
                    c.fillRect(win.x, win.y, win.w, win.h)
                    continue
                }
                const tvPulse =
                    win.tone === 'tv' && !reduced
                        ? 0.78 +
                          0.22 * Math.sin(t * 5.2 + win.phase) * Math.sin(t * 2.1 + win.phase * 1.7)
                        : 1
                const rgb =
                    win.tone === 'warm'
                        ? '255,232,196'
                        : win.tone === 'cool'
                          ? '224,234,246'
                          : win.tone === 'tv'
                            ? '196,220,248'
                            : '248,246,240'
                const alpha = win.a * tvPulse
                c.fillStyle = `rgba(${rgb},${(alpha * 0.22 * win.lv).toFixed(3)})`
                c.fillRect(win.x - 1.5, win.y - 1.5, win.w + 3, win.h + 3)
                c.fillStyle = `rgba(${rgb},${(alpha * win.lv).toFixed(3)})`
                c.fillRect(win.x, win.y, win.w, win.h)
                c.fillStyle = 'rgba(0,0,0,0.5)'
                c.fillRect(win.x + win.w / 2 - 0.5, win.y, 1, win.h)
            }
        }
    }

    function drawLandmarks(c: OffscreenCanvasRenderingContext2D) {
        const ch = church.x
        const shaft = BASE - 130
        const belfry = shaft - 30
        const lantern = belfry - 18
        c.globalAlpha = 0.14
        c.drawImage(glowChurch, ch - 46, belfry + 14 - 46, 92, 92)
        c.globalAlpha = 1
        c.fillStyle = '#1a1919'
        c.fillRect(ch - 11, shaft, 22, BASE - shaft)
        c.fillStyle = '#232222'
        c.fillRect(ch - 13, shaft - 2, 26, 3)
        c.fillStyle = '#1c1b1b'
        c.fillRect(ch - 8, belfry, 16, 28)
        c.fillRect(ch - 10, belfry - 1, 20, 2)
        c.fillStyle = 'rgba(255,200,130,0.55)'
        for (const dx of [-5, 1.5]) {
            c.beginPath()
            c.rect(ch + dx, belfry + 8, 3.5, 14)
            c.arc(ch + dx + 1.75, belfry + 8, 1.75, Math.PI, 0)
            c.fill()
        }
        c.fillStyle = '#1d1c1c'
        c.fillRect(ch - 5.5, lantern, 11, 18)
        c.fillRect(ch - 7, lantern - 1, 14, 2)
        c.fillStyle = 'rgba(255,210,150,0.5)'
        c.fillRect(ch - 1.5, lantern + 4, 3, 9)
        if (drawn.lying > 0.02) {
            const cap = 1.8 * drawn.lying
            c.fillStyle = `rgba(182,188,200,${(0.82 * drawn.lying).toFixed(3)})`
            c.fillRect(ch - 13, shaft - 2 - cap, 26, cap)
            c.fillRect(ch - 10, belfry - 1 - cap * 0.85, 20, cap * 0.85)
            c.fillRect(ch - 7, lantern - 1 - cap * 0.75, 14, cap * 0.75)
            c.beginPath()
            c.moveTo(ch - 5.5, lantern - 1 - cap * 0.9)
            c.bezierCurveTo(
                ch - 6,
                lantern - 9 - cap,
                ch - 1.5,
                lantern - 9 - cap,
                ch,
                lantern - 15 - cap
            )
            c.bezierCurveTo(
                ch + 1.5,
                lantern - 9 - cap,
                ch + 6,
                lantern - 9 - cap,
                ch + 5.5,
                lantern - 1 - cap * 0.9
            )
            c.closePath()
            c.fill()
        }
        c.fillStyle = '#1d1c1c'
        c.beginPath()
        c.moveTo(ch - 5.5, lantern - 1)
        c.bezierCurveTo(ch - 6, lantern - 9, ch - 1.5, lantern - 9, ch, lantern - 15)
        c.bezierCurveTo(ch + 1.5, lantern - 9, ch + 6, lantern - 9, ch + 5.5, lantern - 1)
        c.closePath()
        c.fill()
        c.fillStyle = '#2a2a2a'
        c.fillRect(ch - 0.5, lantern - 26, 1, 12)
        c.fillRect(ch - 2.5, lantern - 22, 5, 1)
        c.fillStyle = '#0e0d0d'
        c.fillRect(ch - 6, shaft + 34, 3, 11)
        c.fillRect(ch + 3, shaft + 34, 3, 11)
        c.fillRect(ch - 6, shaft + 62, 3, 11)
        c.fillRect(ch + 3, shaft + 62, 3, 11)
        const cy = shaft + 16
        c.fillStyle = 'rgba(235,235,235,0.14)'
        c.beginPath()
        c.arc(ch, cy, 6, 0, Math.PI * 2)
        c.fill()
        c.strokeStyle = 'rgba(235,235,235,0.6)'
        c.lineWidth = 1
        const minute = ((clockNow.m + clockNow.s / 60) / 60) * Math.PI * 2 - Math.PI / 2
        const hour = (((clockNow.h % 12) + clockNow.m / 60) / 12) * Math.PI * 2 - Math.PI / 2
        c.beginPath()
        c.moveTo(ch, cy)
        c.lineTo(ch + Math.cos(minute) * 4.6, cy + Math.sin(minute) * 4.6)
        c.moveTo(ch, cy)
        c.lineTo(ch + Math.cos(hour) * 3, cy + Math.sin(hour) * 3)
        c.stroke()
    }

    function drawLighthouse(c: OffscreenCanvasRenderingContext2D, t: number) {
        if (!lake) {
            lighthouseFacing = 0
            return
        }
        const x = lake.end - 96
        const base = EDGE - 4
        const top = base - 74
        const quayStart = lake.end - 40
        c.fillStyle = '#171616'
        c.fillRect(x - 12, base, quayStart - x + 12, EDGE - base)
        c.fillStyle = '#242424'
        c.fillRect(x - 12, base, quayStart - x + 12, 1)
        if (drawn.lying > 0.02) {
            c.fillStyle = `rgba(196,202,214,${(0.72 * drawn.lying).toFixed(3)})`
            c.fillRect(x - 12, base - 1.2 * drawn.lying, quayStart - x + 12, 1.4 * drawn.lying)
        }
        c.strokeStyle = '#3a3a3a'
        c.lineWidth = 1
        c.beginPath()
        c.moveTo(x - 8, base)
        c.lineTo(x - 3.5, top)
        c.moveTo(x + 8, base)
        c.lineTo(x + 3.5, top)
        const rungs = 6
        for (let i = 0; i < rungs; i++) {
            const y0 = base - (i * (base - top)) / rungs
            const y1 = base - ((i + 1) * (base - top)) / rungs
            const w0 = 8 - (4.5 * i) / rungs
            const w1 = 8 - (4.5 * (i + 1)) / rungs
            c.moveTo(x - w0, y0)
            c.lineTo(x + w1, y1)
            c.moveTo(x + w0, y0)
            c.lineTo(x - w1, y1)
            c.moveTo(x - w1, y1)
            c.lineTo(x + w1, y1)
        }
        c.stroke()
        c.fillStyle = '#2c2c2c'
        c.fillRect(x - 6, top - 2, 12, 2)
        const angle = reduced ? 0.6 : t * 0.9
        const facing = Math.cos(angle)
        lighthouseFacing = Math.max(0, facing)
        const lit = 0.55 + 0.45 * lighthouseFacing
        const peak = smooth(0.72, 1, facing)
        c.fillStyle = `rgba(255,236,190,${(0.6 + 0.4 * lit).toFixed(3)})`
        c.fillRect(x - 3, top - 9, 6, 7)
        if (drawn.lying > 0.02) {
            const cap = 1.6 * drawn.lying
            c.fillStyle = `rgba(196,202,214,${(0.86 * drawn.lying).toFixed(3)})`
            c.beginPath()
            c.moveTo(x - 4.5, top - 9 - cap)
            c.lineTo(x, top - 14 - cap)
            c.lineTo(x + 4.5, top - 9 - cap)
            c.closePath()
            c.fill()
        }
        c.fillStyle = '#222'
        c.beginPath()
        c.moveTo(x - 4.5, top - 9)
        c.lineTo(x, top - 14)
        c.lineTo(x + 4.5, top - 9)
        c.closePath()
        c.fill()
        c.fillRect(x - 0.5, top - 18, 1, 4)
        c.globalAlpha = (0.28 + 0.24 * peak) * lit
        c.drawImage(glowLight, x - 22, top - 28, 44, 44)
        if (peak > 0.02) {
            c.globalAlpha = 0.45 * peak
            c.fillStyle = '#fff4d6'
            const glintW = 9 + peak * 14
            c.fillRect(x - glintW / 2, top - 6, glintW, 1)
            c.fillRect(x - 0.5, top - 5.5 - glintW * 0.35, 1, glintW * 0.7)
        }
        c.globalAlpha = 1
        const reach = 230 * Math.abs(Math.sin(angle))
        const side = Math.sin(angle) >= 0 ? 1 : -1
        if (reach > 8) {
            const beam = c.createLinearGradient(x, 0, x + side * reach, 0)
            const haze = Math.max(drawn.fog, drawn.rain * 0.5, drawn.snow * 0.5)
            beam.addColorStop(
                0,
                `rgba(255,236,190,${((0.16 + 0.34 * haze) * (0.4 + 0.6 * lighthouseFacing)).toFixed(3)})`
            )
            beam.addColorStop(1, 'rgba(255,236,190,0)')
            c.fillStyle = beam
            c.beginPath()
            c.moveTo(x, top - 6)
            c.lineTo(x + side * reach, top - 6 - reach * 0.07)
            c.lineTo(x + side * reach, top - 6 + reach * 0.07)
            c.closePath()
            c.fill()
        }
    }

    function pumpStrength() {
        return clamp(ramp(0.12, 0.85, drawn.rain + drawn.thunder * 0.35) + steamSurge)
    }

    function drawSmoke(c: OffscreenCanvasRenderingContext2D, t: number, cx: number, top: number) {
        const pump = pumpStrength()
        const cadence = 0.42 - pump * 0.2
        if (!reduced && visible && t - smokeAt > cadence) {
            smoke.push({
                x: cx,
                y: top,
                t,
                scale: 1 + pump * 0.55 + Math.random() * 0.25,
                rise: 1 + pump * 0.38,
                bright: 0.09 + pump * 0.09
            })
            smokeAt = t
            if (smoke.length > 36) smoke.shift()
        }
        const reach = air.side * Math.max(0.3, Math.abs(drawn.across)) * (12 + air.blow * 4.2)
        const baseRise = 76 / (1 + air.blow / 40)
        for (const puff of smoke) {
            const age = (t - puff.t) / 11
            if (age > 1 || age < 0) continue
            const alpha = puff.bright * (1 - age) * Math.min(1, age * 7)
            if (alpha < 0.004) continue
            const px = puff.x + age * reach + Math.sin(age * 6.5 + puff.t) * (2.5 + age * 3)
            const py = puff.y - age * baseRise * puff.rise
            const r = (6 + age * 26) * puff.scale
            c.globalAlpha = alpha
            c.drawImage(glowSteam, px - r, py - r, r * 2, r * 2)
        }
        c.globalAlpha = 1
    }

    function drawGemaal(c: OffscreenCanvasRenderingContext2D, t: number) {
        const gx = gemaal.x
        const w = gemaal.w
        const cx = gx + w - 20
        const pump = pumpStrength()
        const warm = 0.85 + pump * 0.22 + (reduced ? 0 : Math.sin(t * 0.9) * 0.08)
        c.fillStyle = '#211915'
        c.beginPath()
        c.moveTo(cx - 8, BASE - 80)
        c.lineTo(cx - 5.5, BASE - 208)
        c.lineTo(cx + 5.5, BASE - 208)
        c.lineTo(cx + 8, BASE - 80)
        c.closePath()
        c.fill()
        c.fillStyle = '#2b201b'
        c.fillRect(cx - 7.5, BASE - 214, 15, 6)
        c.fillRect(cx - 6.5, BASE - 170, 13, 2)
        drawSmoke(c, t, cx, BASE - 216)
        if (drawn.lying > 0.02) {
            c.fillStyle = `rgba(196,202,214,${(0.88 * drawn.lying).toFixed(3)})`
            c.fillRect(gx - 2, BASE - 58 - 2 * drawn.lying, 38, 2.2 * drawn.lying)
        }
        c.fillStyle = '#1f1714'
        c.fillRect(gx, BASE - 54, 34, 54)
        c.fillStyle = '#171110'
        c.fillRect(gx - 2, BASE - 58, 38, 4)
        c.fillStyle = `rgba(255,224,186,${(0.42 * warm).toFixed(3)})`
        c.fillRect(gx + 8, BASE - 42, 6, 11)
        c.fillRect(gx + 20, BASE - 42, 6, 11)
        const hx = gx + 32
        const hw = w - 32
        c.fillStyle = '#261c18'
        c.fillRect(hx, BASE - 92, hw, 92)
        for (const cap of [drawn.lying > 0.02 ? 2.6 * drawn.lying : 0, 0]) {
            c.fillStyle = cap ? `rgba(196,202,214,${(0.9 * drawn.lying).toFixed(3)})` : '#18120f'
            c.beginPath()
            c.moveTo(hx - 4, BASE - 92 - cap)
            c.lineTo(hx + 12, BASE - 106 - cap)
            c.lineTo(hx + hw - 12, BASE - 106 - cap)
            c.lineTo(hx + hw + 4, BASE - 92 - cap)
            c.closePath()
            c.fill()
        }
        c.fillStyle =
            stormFlash > 0.04
                ? `rgba(218,230,255,${(0.08 + 0.14 * stormFlash).toFixed(3)})`
                : 'rgba(255,230,200,0.08)'
        c.fillRect(hx - 3, BASE - 94, hw + 6, 2)
        const span = (hw - 8) / 4
        c.fillStyle = '#2e231e'
        for (let i = 0; i <= 4; i++) c.fillRect(hx + 2 + i * span, BASE - 90, 4, 90)
        for (let i = 0; i < 4; i++) {
            const wx = hx + 8 + i * span
            const ww = span - 8
            const top = BASE - 80
            const bottom = BASE - 20
            c.fillStyle = `rgba(255,222,180,${(0.5 * warm).toFixed(3)})`
            c.beginPath()
            c.moveTo(wx, bottom)
            c.lineTo(wx, top + ww / 2)
            c.arc(wx + ww / 2, top + ww / 2, ww / 2, Math.PI, 0)
            c.lineTo(wx + ww, bottom)
            c.closePath()
            c.fill()
            c.fillStyle = 'rgba(34,24,19,0.85)'
            c.fillRect(wx + ww / 2 - 0.5, top + 2, 1, bottom - top - 2)
            for (let y = top + ww / 2 + 6; y < bottom; y += 9) c.fillRect(wx, y, ww, 1)
        }
        c.fillStyle = '#1a1310'
        c.fillRect(hx, BASE - 13, hw, 13)
        for (let i = 0; i < 3; i++) {
            const ax = hx + hw * (0.25 + i * 0.25)
            c.fillStyle = '#0c0908'
            c.beginPath()
            c.arc(ax, BASE, 7, Math.PI, 0)
            c.fill()
            if (pump > 0.04) {
                c.fillStyle = `rgba(255,196,132,${(0.24 * pump).toFixed(3)})`
                c.beginPath()
                c.arc(ax, BASE, 5, Math.PI, 0)
                c.fill()
            }
        }
        c.globalAlpha = (0.1 + 0.04 * pump) * warm
        c.drawImage(glowGemaal, hx + hw / 2 - 95, BASE - 50 - 95, 190, 190)
        c.globalAlpha = 1
    }

    function drawTurbine(
        c: OffscreenCanvasRenderingContext2D,
        turbine: Turbine,
        baseY: number,
        t: number,
        blink: boolean
    ) {
        const { x, s } = turbine
        const hub = baseY + turbine.hub
        c.fillStyle = '#2a2929'
        c.beginPath()
        c.moveTo(x - 1.6 * s, baseY)
        c.lineTo(x - 0.7 * s, hub)
        c.lineTo(x + 0.7 * s, hub)
        c.lineTo(x + 1.6 * s, baseY)
        c.closePath()
        c.fill()
        c.fillRect(x - 3 * s, hub - 1.6 * s, 6 * s, 3.2 * s)
        const angle = turbine.phase + air.spin * turbine.rate
        c.fillStyle = '#302f2f'
        for (let b = 0; b < 3; b++) {
            const a = angle + b * 2.0944
            const nx = Math.cos(a + 1.5708) * 1.3 * s
            const ny = Math.sin(a + 1.5708) * 1.3 * s
            c.beginPath()
            c.moveTo(x + nx, hub + ny)
            c.lineTo(x + Math.cos(a) * turbine.blade, hub + Math.sin(a) * turbine.blade)
            c.lineTo(x - nx, hub - ny)
            c.closePath()
            c.fill()
        }
        if (!blink) return
        c.globalAlpha = 0.35
        c.drawImage(glowRed, x - 7, hub - 2 * s - 7, 14, 14)
        c.globalAlpha = 1
        c.fillStyle = 'rgba(248,113,113,0.95)'
        c.fillRect(x - 1, hub - 2 * s - 1, 2, 2)
    }

    function drawLake(c: OffscreenCanvasRenderingContext2D, t: number, dt: number) {
        if (!lake) return
        const hy = HORIZON + lift.far * 0.5
        const depth = EDGE - hy
        c.save()
        c.beginPath()
        c.rect(0, 0, lake.end + 8, EDGE)
        c.clip()
        const water = c.createLinearGradient(0, hy, 0, EDGE)
        water.addColorStop(0, '#1d1c1c')
        water.addColorStop(1, '#0f0e0e')
        c.fillStyle = water
        c.fillRect(0, hy, lake.end + 8, depth)
        c.fillStyle = 'rgba(255,255,255,0.09)'
        c.fillRect(0, hy, lake.end + 8, 1)
        const glint =
            (0.15 + 0.85 * moonlight) *
            (1 - drawn.cloud * 0.85) *
            (1 - drawn.fog) *
            (1 - drawn.ice * 0.5)
        for (const dash of shimmer) {
            const a = reduced ? 0.06 : 0.04 + 0.05 * Math.sin(t * 1.4 + dash.p)
            c.fillStyle = `rgba(250,250,250,${a.toFixed(3)})`
            c.fillRect(dash.x, hy + 3 + dash.y * (depth - 5), dash.w, 1)
        }
        for (let y = hy + 2; y < EDGE; y += 2) {
            const k = (y - hy) / depth
            const width = 2 + k * 20
            const a =
                0.32 *
                glint *
                (1 - k * 0.5) *
                (reduced ? 0.7 : 0.55 + 0.45 * Math.sin(t * 2.1 + y * 1.7))
            const jitter = reduced ? 0 : Math.sin(t * 1.3 + y * 0.9) * 2 * k
            c.fillStyle = `rgba(240,240,232,${a.toFixed(3)})`
            c.fillRect(
                moon.x - width / 2 + jitter,
                y,
                width * (0.45 + 0.55 * Math.abs(Math.sin(y * 2.3 + t * 0.8))),
                1
            )
        }
        const blink = reduced || t % 2 < 1
        for (const turbine of turbines) drawTurbine(c, turbine, hy, t, blink)
        for (const boat of racers) {
            if (!reduced) {
                boat.x += boat.v * dt * Math.min(2.6, air.blow / 14) * (1 - drawn.ice)
                if (boat.x > lake.end + 20) boat.x = -20
                if (boat.x < -20) boat.x = lake.end + 20
            }
            const dir = Math.sign(boat.v)
            const by = hy + 3
            c.fillStyle = '#0a0909'
            c.fillRect(boat.x - 7, by - 2, 14, 2.5)
            c.fillStyle = '#4e3c31'
            c.beginPath()
            c.moveTo(boat.x, by - 2)
            c.lineTo(boat.x, by - boat.h)
            c.lineTo(boat.x - dir * boat.h * 0.42, by - boat.h * 0.92)
            c.lineTo(boat.x - dir * boat.h * 0.55, by - 3)
            c.closePath()
            c.fill()
            c.fillStyle = '#574439'
            c.beginPath()
            c.moveTo(boat.x + dir * 0.5, by - boat.h * 0.85)
            c.lineTo(boat.x + dir * 7, by - 2.5)
            c.lineTo(boat.x + dir * 0.5, by - 3)
            c.closePath()
            c.fill()
        }
        c.restore()
    }

    function makeFlag() {
        const fw = 30
        const fh = 20
        const tex = new OffscreenCanvas(1, 1)
        tex.width = Math.round(fw * dpr)
        tex.height = Math.round(fh * dpr)
        const c = tex.getContext('2d')
        if (!c) return tex
        c.setTransform(dpr, 0, 0, dpr, 0, 0)
        c.fillStyle = '#2d5db0'
        c.fillRect(0, 0, fw, fh)
        c.fillStyle = '#e4e4e4'
        for (const band of [1, 3, 5]) {
            const u0 = -1 + (2 * band) / 7
            const u1 = -1 + (2 * (band + 1)) / 7
            c.beginPath()
            c.moveTo(u0 * fw, 0)
            c.lineTo(u1 * fw, 0)
            c.lineTo((u1 + 1) * fw, fh)
            c.lineTo((u0 + 1) * fw, fh)
            c.closePath()
            c.fill()
        }
        c.fillStyle = '#d22f2f'
        for (const [band, count] of [
            [1, 2],
            [3, 3],
            [5, 2]
        ]) {
            const centre = -1 + (2 * band + 1) / 7
            const from = Math.max(0.06, -centre + 0.06)
            const to = Math.min(0.94, 1 - centre - 0.06)
            for (let i = 0; i < count; i++) {
                const v = from + ((i + 0.5) / count) * (to - from)
                const px = (centre + v) * fw
                const py = v * fh
                c.beginPath()
                c.arc(px - 0.75, py - 0.4, 0.95, 0, Math.PI * 2)
                c.arc(px + 0.75, py - 0.4, 0.95, 0, Math.PI * 2)
                c.moveTo(px - 1.7, py)
                c.lineTo(px, py + 1.8)
                c.lineTo(px + 1.7, py)
                c.fill()
            }
        }
        return tex
    }

    function drawFlag(c: OffscreenCanvasRenderingContext2D) {
        if (!flag) return
        const px = flag.x
        const top = ROAD - 70
        const { side } = air
        const fly = ramp(2, 16, air.blow)
        const stretch = 0.52 + 0.48 * fly
        const sag = (1 - fly) * 9
        c.fillStyle = '#8a8a8a'
        c.fillRect(px - 0.75, top - 3, 1.5, ROAD - top + 3)
        c.beginPath()
        c.arc(px, top - 4, 1.6, 0, Math.PI * 2)
        c.fill()
        c.globalAlpha = 0.07
        c.drawImage(glowFlag, px + side * 15 - 36, top + 12 - 36, 72, 72)
        c.globalAlpha = 0.85
        for (let i = 0; i < 30; i += 1.5) {
            const k = i / 30
            const wave = air.flap - i * 0.3
            const x = px + side * (1 + i * stretch) - (side < 0 ? 1.7 : 0)
            const y =
                top + (reduced ? 0 : Math.sin(wave) * 2.4 * k * (0.3 + fly)) + k * 2 + k * k * sag
            const tall = 20 - k * 1.5
            c.drawImage(flag.tex, i * dpr, 0, 1.5 * dpr, 20 * dpr, x, y, 1.7, tall)
            const shade = reduced ? 0 : Math.cos(wave) * 0.24 * k
            if (shade > 0.01) {
                c.fillStyle = `rgba(0,0,0,${shade.toFixed(3)})`
                c.fillRect(x, y, 1.7, tall)
            }
        }
        c.globalAlpha = 1
    }

    function bikeSpawn() {
        return lake ? lake.end - 34 : -40
    }

    function drawBack(c: OffscreenCanvasRenderingContext2D) {
        c.save()
        c.translate(W / 2, BASE + lift.back)
        c.scale(0.8, 0.8)
        c.translate(-W / 2, -BASE)
        for (const house of backHouses) {
            snowCap(c, house, 2, '108,112,120')
            c.beginPath()
            facade(c, house)
            c.fillStyle = house.shade
            c.fill()
            for (const win of house.wins) {
                if (revealP < win.rank) continue
                c.fillStyle = `rgba(250,250,250,${win.a.toFixed(3)})`
                c.fillRect(win.x, win.y, win.w, win.h)
            }
        }
        c.restore()
    }

    function drawBridge(c: OffscreenCanvasRenderingContext2D, span: { x: number; w: number }) {
        const hx = span.x + 3
        const length = span.w - 6
        const a = bridge.a
        c.fillStyle = '#0d0c0c'
        c.beginPath()
        c.moveTo(span.x, EDGE)
        c.lineTo(span.x + 22, BASE - 8)
        c.lineTo(span.x + span.w - 22, BASE - 8)
        c.lineTo(span.x + span.w, EDGE)
        c.closePath()
        c.fill()
        c.strokeStyle = '#222121'
        c.lineWidth = 1
        c.beginPath()
        c.moveTo(span.x + 0.5, EDGE)
        c.lineTo(span.x + 22.5, BASE - 8)
        c.moveTo(span.x + span.w - 0.5, EDGE)
        c.lineTo(span.x + span.w - 22.5, BASE - 8)
        c.stroke()
        c.fillStyle = 'rgba(250,250,250,0.05)'
        for (let i = 0; i < 4; i++) c.fillRect(span.x + 30 + i * 11, BASE - 4 + (i % 2) * 5, 5, 1)
        const white = '#a6a6a6'
        c.fillStyle = white
        c.fillRect(hx - 2, ROAD - PORTAL - 2, 2.5, PORTAL + 2)
        c.fillRect(hx + 3, ROAD - PORTAL - 2, 2, PORTAL + 2)
        c.fillRect(hx - 3, ROAD - PORTAL - 4, 9, 2.5)
        if (drawn.lying > 0.02) {
            c.fillStyle = `rgba(196,202,214,${(0.8 * drawn.lying).toFixed(3)})`
            c.fillRect(hx - 3, ROAD - PORTAL - 4 - 1.5 * drawn.lying, 9, 1.5 * drawn.lying)
        }
        c.save()
        c.translate(hx, ROAD - PORTAL)
        c.rotate(-a)
        c.beginPath()
        c.moveTo(-length * 0.48, -2)
        c.lineTo(length, -0.75)
        c.lineTo(length, 0.75)
        c.lineTo(-length * 0.48, 2)
        c.closePath()
        c.fill()
        c.fillStyle = '#5e5e5e'
        c.fillRect(-length * 0.48 - 2, 2, 10, 9)
        c.restore()
        const ex = hx + Math.cos(a) * length
        const ey = Math.sin(a) * length
        c.fillStyle = '#8c8c8c'
        c.fillRect(ex - 0.5, ROAD - PORTAL - ey, 1, PORTAL)
        c.save()
        c.translate(hx, ROAD)
        c.rotate(-a)
        c.fillStyle = white
        c.fillRect(0, 0, length, 3)
        if (drawn.lying > 0.02) {
            const snowK = drawn.lying * Math.max(0.15, Math.cos(a))
            c.fillStyle = `rgba(196,202,214,${(0.72 * snowK).toFixed(3)})`
            c.fillRect(0, -1.4 * snowK, length, 1.5 * snowK)
        }
        c.fillStyle = '#8c8c8c'
        c.fillRect(0, -8, length, 1)
        for (let i = 0; i <= length; i += 18) c.fillRect(i, -8, 1, 8)
        c.restore()
        if (a > 0.05) {
            c.globalAlpha = 0.5
            c.drawImage(glowRed, hx - 7 - 7, ROAD - 25 - 7, 14, 14)
            c.globalAlpha = 1
            c.fillStyle = 'rgba(239,68,68,0.95)'
            c.fillRect(hx - 8, ROAD - 26, 2, 2)
        }
    }

    function drawQuay(c: OffscreenCanvasRenderingContext2D, t: number) {
        const quayStart = lake ? lake.end - 40 : 0
        function fillQuayStrip(y: number, h: number) {
            if (gap) {
                c.fillRect(quayStart, y, gap.x - quayStart, h)
                c.fillRect(gap.x + gap.w, y, W - gap.x - gap.w, h)
            } else c.fillRect(quayStart, y, W - quayStart, h)
        }
        c.fillStyle = '#161616'
        fillQuayStrip(BASE, EDGE - BASE)
        c.fillStyle = '#262626'
        fillQuayStrip(BASE, 1)
        c.fillRect(quayStart, BASE, 1, EDGE - BASE)
        c.fillStyle = '#202020'
        fillQuayStrip(EDGE - 1, 1)
        if (drawn.lying > 0.02) {
            c.fillStyle = `rgba(176,182,194,${(0.2 * drawn.lying).toFixed(3)})`
            fillQuayStrip(BASE, EDGE - BASE)
            c.fillStyle = `rgba(196,202,214,${(0.7 * drawn.lying).toFixed(3)})`
            fillQuayStrip(BASE - 1, 1.6)
        }
        if (gap) drawBridge(c, gap)
        c.fillStyle = '#2e2e2e'
        for (let x = (W / 2) % 28; x < W; x += 28) {
            if (x < quayStart + 4 || (gap && x > gap.x - 6 && x < gap.x + gap.w + 4)) continue
            c.fillRect(x, EDGE - 7, 3, 6)
            c.fillRect(x - 0.5, EDGE - 8, 4, 1.5)
        }
        const lampAlpha = 0.13 + 0.2 * drawn.fog
        const coneAlpha = 0.02 + 0.036 * drawn.fog + 0.015 * drawn.rain
        const poolAlpha = 0.14 + 0.1 * drawn.rain + 0.08 * drawn.fog
        for (const x of lampXs) {
            c.fillStyle = `rgba(255,244,224,${coneAlpha.toFixed(3)})`
            c.beginPath()
            c.moveTo(x - 1, ROAD - 35)
            c.lineTo(x + 2.5, ROAD - 35)
            c.lineTo(x + 20, ROAD + 1)
            c.lineTo(x - 18, ROAD + 1)
            c.closePath()
            c.fill()
            c.globalAlpha = poolAlpha
            c.drawImage(glowLamp, x + 0.75 - 24, ROAD - 3, 48, 7)
            c.globalAlpha = 1
            c.fillStyle = '#2a2a2a'
            c.fillRect(x, ROAD - 34, 1.5, 34)
            c.globalAlpha = lampAlpha
            c.drawImage(glowLamp, x + 0.75 - 30, ROAD - 37 - 30, 60, 60)
            c.globalAlpha = 1
            c.fillStyle = 'rgba(250,250,250,0.75)'
            c.fillRect(x - 1.5, ROAD - 40, 4.5, 5)
            c.fillStyle = '#2a2a2a'
            c.fillRect(x - 2.5, ROAD - 41.5, 6.5, 1.5)
        }
        drawLighthouse(c, t)
        drawFlag(c)
        c.globalAlpha = clamp((bike.x - bikeSpawn()) / 24)
        drawBike(c, bike.x, bike.pedal, bike.rest)
        c.globalAlpha = 1
        const chop = Math.min(2, 0.35 + air.blow / 24) * (1 - drawn.ice)
        for (let i = 0; i < moored.length; i++) {
            const boat = moored[i]
            const bob = reduced ? 0 : Math.sin(t * 1.15 + i * 2.3) * 0.45 * chop
            drawSkutsje(c, boat.x, EDGE + 1 + bob, boat.len, boat.mast, false)
            drawTop(c, boat.x + boat.len * 0.64, EDGE + 1 + bob - boat.mast)
        }
    }

    function drawBike(
        c: OffscreenCanvasRenderingContext2D,
        bx: number,
        pedal: number,
        rest: number
    ) {
        const wy = ROAD - 4.5
        c.fillStyle = 'rgba(255,246,220,0.09)'
        c.beginPath()
        c.moveTo(bx + 15.5, wy - 7)
        c.lineTo(bx + 44, ROAD + 1)
        c.lineTo(bx + 18, ROAD + 1)
        c.closePath()
        c.fill()
        c.strokeStyle = '#5c5c5c'
        c.lineWidth = 1
        c.beginPath()
        c.arc(bx, wy, 4.5, 0, Math.PI * 2)
        c.moveTo(bx + 19, wy)
        c.arc(bx + 14.5, wy, 4.5, 0, Math.PI * 2)
        c.moveTo(bx, wy)
        c.lineTo(bx + 5, wy - 8)
        c.lineTo(bx + 7, wy)
        c.closePath()
        c.moveTo(bx + 5, wy - 8)
        c.lineTo(bx + 12, wy - 8)
        c.lineTo(bx + 7, wy)
        c.moveTo(bx + 11.5, wy - 10)
        c.lineTo(bx + 14.5, wy)
        c.moveTo(bx + 10.5, wy - 10.5)
        c.lineTo(bx + 13.5, wy - 10.5)
        c.stroke()
        const hipX = bx + 5
        const hipY = wy - 10
        c.strokeStyle = '#6e6e6e'
        c.lineWidth = 1.4
        c.beginPath()
        for (let leg = 0; leg < 2; leg++) {
            const offset = leg === 0 ? 0 : Math.PI
            const pedX = bx + 7 + Math.cos(pedal + offset) * 3
            const pedY = wy + Math.sin(pedal + offset) * 3
            const restX = leg === 0 ? bx + 5.5 : bx + 7.5
            const restY = leg === 0 ? ROAD : wy + 1.5
            const px = pedX + (restX - pedX) * rest
            const py = pedY + (restY - pedY) * rest
            c.moveTo(hipX, hipY)
            c.lineTo((hipX + px) / 2 + 2.5 * (1 - rest * 0.5), (hipY + py) / 2 - 1.5)
            c.lineTo(px, py)
        }
        c.moveTo(hipX, hipY)
        c.lineTo(bx + 8, wy - 19)
        c.lineTo(bx + 12, wy - 11)
        c.stroke()
        c.fillStyle = '#6e6e6e'
        c.beginPath()
        c.arc(bx + 8.8, wy - 22, 2.2, 0, Math.PI * 2)
        c.fill()
        c.fillStyle = 'rgba(255,248,228,0.94)'
        c.fillRect(bx + 14, wy - 7.5, 1.5, 1.5)
        const prev = c.globalAlpha
        c.globalAlpha = prev * 0.4
        c.drawImage(glowRed, bx + 0.5 - 5, wy - 5.5 - 5, 10, 10)
        c.globalAlpha = prev
        c.fillStyle = 'rgba(239,68,68,0.92)'
        c.fillRect(bx - 0.5, wy - 6, 1.5, 1.5)
    }

    function drawSkutsje(
        c: OffscreenCanvasRenderingContext2D,
        x: number,
        wl: number,
        len: number,
        mast: number,
        sailing: boolean
    ) {
        const mx = x + len * 0.64
        c.strokeStyle = '#4a4a4a'
        c.lineWidth = 1
        if (sailing) {
            c.fillStyle = '#3d3029'
            c.beginPath()
            c.moveTo(mx - 1, wl - 11)
            c.lineTo(mx - 1, wl - mast * 0.8)
            c.lineTo(mx - len * 0.36, wl - mast * 0.95)
            c.quadraticCurveTo(mx - len * 0.42, wl - mast * 0.48, mx - len * 0.57, wl - 13)
            c.closePath()
            c.fill()
            c.strokeStyle = 'rgba(0,0,0,0.22)'
            c.beginPath()
            for (let i = 1; i < 4; i++) {
                const y = wl - 13 - (mast * 0.7 * i) / 4
                c.moveTo(mx - 1, y)
                c.lineTo(mx - len * (0.42 + i * 0.01), y - 6 - i * 2)
            }
            c.stroke()
            c.fillStyle = '#463830'
            c.beginPath()
            c.moveTo(mx + 1, wl - mast * 0.76)
            c.lineTo(x + len - 3, wl - 8)
            c.lineTo(mx + 6, wl - 10)
            c.closePath()
            c.fill()
            c.strokeStyle = '#4a4a4a'
            c.beginPath()
            c.moveTo(mx, wl - mast * 0.8)
            c.lineTo(mx - len * 0.37, wl - mast * 0.96)
            c.moveTo(mx, wl - 11)
            c.lineTo(mx - len * 0.6, wl - 13)
            c.stroke()
        } else {
            c.beginPath()
            c.moveTo(mx, wl - 14)
            c.lineTo(mx - len * 0.56, wl - 16)
            c.moveTo(mx, wl - 20)
            c.lineTo(mx - len * 0.34, wl - 23)
            c.stroke()
            c.fillStyle = '#30261f'
            c.beginPath()
            c.moveTo(mx - 2, wl - 14)
            c.quadraticCurveTo(mx - len * 0.28, wl - 23, mx - len * 0.55, wl - 17)
            c.lineTo(mx - len * 0.55, wl - 14.5)
            c.closePath()
            c.fill()
            if (drawn.lying > 0.02) {
                c.strokeStyle = `rgba(196,202,214,${(0.75 * drawn.lying).toFixed(3)})`
                c.lineWidth = 1.4
                c.beginPath()
                c.moveTo(mx - 2, wl - 15.2)
                c.quadraticCurveTo(mx - len * 0.28, wl - 23.6, mx - len * 0.55, wl - 17.6)
                c.stroke()
                c.lineWidth = 1
            }
        }
        c.fillStyle = '#3a3a3a'
        c.fillRect(mx - 0.75, wl - mast, 1.5, mast - 7)
        c.fillStyle = '#0f0f0f'
        c.beginPath()
        c.moveTo(x + 3, wl - 8)
        c.quadraticCurveTo(x + len * 0.5, wl - 5, x + len - 8, wl - 8)
        c.quadraticCurveTo(x + len + 3, wl - 10, x + len + 1, wl - 2)
        c.quadraticCurveTo(x + len - 3, wl + 3, x + len - 14, wl + 3)
        c.lineTo(x + 10, wl + 3)
        c.quadraticCurveTo(x - 2, wl + 2, x + 3, wl - 8)
        c.closePath()
        c.fill()
        c.strokeStyle = '#333'
        c.beginPath()
        c.moveTo(x + 4, wl - 7.5)
        c.quadraticCurveTo(x + len * 0.5, wl - 4.5, x + len - 8, wl - 7.5)
        c.stroke()
        c.fillStyle = '#171717'
        c.fillRect(x + 9, wl - 12, 20, 5)
        if (!sailing && drawn.lying > 0.02) {
            c.fillStyle = `rgba(196,202,214,${(0.75 * drawn.lying).toFixed(3)})`
            c.fillRect(x + 9, wl - 12 - 1.2 * drawn.lying, 20, 1.3 * drawn.lying)
        }
        c.fillStyle = 'rgba(255,220,164,0.68)'
        c.fillRect(x + 13, wl - 11, 3, 2)
        c.fillRect(x + 20, wl - 11, 2.5, 2)
        c.fillStyle = '#151515'
        c.strokeStyle = '#2b2b2b'
        c.beginPath()
        c.ellipse(mx + 3, wl - 2, 10, 4.5, 0.1, 0, Math.PI * 2)
        c.fill()
        c.stroke()
    }

    function drawTop(c: OffscreenCanvasRenderingContext2D, mx: number, top: number) {
        const prev = c.globalAlpha
        c.globalAlpha = prev * 0.16
        c.drawImage(glowTop, mx - 16, top - 16, 32, 32)
        c.globalAlpha = prev
        c.fillStyle = 'rgba(250,250,250,0.92)'
        c.fillRect(mx - 1, top - 1, 2, 2)
        const flap = reduced ? 0 : Math.sin(air.flap * 0.95 + mx) * 1.6
        c.fillStyle = '#4a4a4a'
        c.beginPath()
        c.moveTo(mx, top + 2)
        c.lineTo(mx + air.side * 15, top + 4 + flap)
        c.lineTo(mx, top + 6)
        c.closePath()
        c.fill()
    }

    function makeSailer(): Sailer {
        const len = 112
        const mast = 104
        const width = len + 40
        const height = mast + 16
        const sprite = new OffscreenCanvas(1, 1)
        sprite.width = Math.round(width * dpr)
        sprite.height = Math.round(height * dpr)
        const wl = mast + 8
        const c = sprite.getContext('2d')
        if (c) {
            c.setTransform(dpr, 0, 0, dpr, 0, 0)
            drawSkutsje(c, 14, wl, len, mast, true)
        }
        return { sprite, len, mast, width, height, wl, ox: 14 }
    }

    function drawSailer(
        c: OffscreenCanvasRenderingContext2D,
        t: number,
        dt: number,
        settle: number
    ) {
        if (!sail || drawn.ice > 0.98) return
        const afloat = 1 - drawn.ice
        sailer.speed = Math.min(26, 2 + air.blow * 0.62) * afloat
        if (!reduced) {
            sailer.x += sailer.speed * dt
            if (sailer.x > W + 30) sailer.x = -sail.width - 30
        }
        const swell = Math.min(2.6, 0.5 + air.blow / 24) * afloat
        const wl = LANE + (reduced ? 0 : Math.sin(t * 1.3) * 0.8 * swell)
        const x0 = sailer.x
        if (settle > 0.01) {
            for (let d = 0; d < sail.wl; d += 4) {
                const dy = wl + 3 + d
                if (dy > H) break
                const kd = d / sail.wl
                const dx = reduced ? 0 : Math.sin(d * 0.3 - t * 1.8) * (0.6 + kd * 3.2)
                c.globalAlpha = 0.2 * (1 - kd * 0.6) * settle * afloat
                c.drawImage(
                    sail.sprite,
                    0,
                    Math.max(0, sail.wl - d - 4) * dpr,
                    sail.width * dpr,
                    4 * dpr,
                    x0 + dx,
                    dy,
                    sail.width,
                    4
                )
            }
        }
        const show = smooth(0.3, 0.9, settle) * afloat
        c.globalAlpha = show
        c.save()
        c.translate(x0 + sail.width / 2, wl + 3)
        c.rotate(air.side * Math.min(0.1, air.blow / 420))
        c.translate(-x0 - sail.width / 2, -wl - 3)
        c.drawImage(
            sail.sprite,
            0,
            0,
            sail.width * dpr,
            (sail.wl + 3) * dpr,
            x0,
            wl - sail.wl,
            sail.width,
            sail.wl + 3
        )
        drawTop(c, x0 + sail.ox + sail.len * 0.64, wl - sail.mast)
        const bowX = x0 + sail.ox + sail.len - 6
        const bowY = wl - 7.5
        c.globalAlpha = show * 0.55
        c.drawImage(glowGreen, bowX - 6, bowY - 6, 12, 12)
        c.globalAlpha = show
        c.fillStyle = 'rgba(110,238,155,0.92)'
        c.fillRect(bowX - 0.75, bowY - 0.75, 1.5, 1.5)
        c.fillStyle = 'rgba(255,244,220,0.8)'
        c.fillRect(x0 + sail.ox + 4, wl - 10, 1.5, 1.5)
        c.restore()
        if (show > 0.05 && sailer.speed > 2) {
            const foam = Math.min(1, sailer.speed / 16) * show
            const bowTip = x0 + sail.ox + sail.len
            c.globalAlpha = 0.24 * foam
            c.fillStyle = '#e6eef6'
            c.fillRect(bowTip - 18, wl + 2, 19, 1)
            c.globalAlpha = 0.14 * foam
            const trail = 24 + foam * 26
            const jitter = reduced ? 0 : Math.sin(t * 4.5) * 1.5
            c.fillRect(x0 + sail.ox - trail + jitter, wl + 2.5, trail + 12, 1)
            c.fillRect(x0 + sail.ox - trail * 0.6 - jitter, wl + 4.2, trail * 0.55, 0.8)
        }
        c.globalAlpha = 1
        if (!reduced && afloat > 0.5 && t - sailer.wake > 0.45) {
            addRipple(x0 + sail.ox + 4, wl + 3, 3)
            sailer.wake = t
        }
    }

    function moveBike(dt: number) {
        if (reduced) return
        const speed = Math.max(18, Math.min(42, 30 + drawn.across * air.blow * 0.18))
        const waiting = Boolean(
            gap && bridge.a > 0.06 && bike.x + 20 > gap.x - 30 && bike.x < gap.x - 10
        )
        const restGoal = waiting ? 1 : 0
        bike.rest += (restGoal - bike.rest) * Math.min(1, dt * 8)
        if (waiting) return
        bike.x += speed * dt
        bike.pedal += speed * dt * 0.16
        if (bike.x > W + 30) bike.x = bikeSpawn()
    }

    let homeAutoLit = false

    function drawScene(c: OffscreenCanvasRenderingContext2D, t: number, dt: number) {
        c.setTransform(dpr, 0, 0, dpr, 0, 0)
        c.fillStyle = skyBackdrop(c)
        c.fillRect(0, 0, W, EDGE)
        const rise = reduced ? 0 : 1 - smooth(0, 1, revealP)
        lift = { far: rise * 46, back: rise * 26, front: rise * 8 }
        const open = (1 - ramp(0.1, 0.85, drawn.cloud) * 0.95) * (1 - drawn.fog)
        skyOpen = open
        if (open > 0.01) {
            c.fillStyle = '#fafafa'
            for (const star of stars) {
                c.globalAlpha =
                    open * (reduced ? star.a : star.a * (0.7 + 0.3 * Math.sin(t * 1.1 + star.p)))
                c.fillRect(star.x, star.y + lift.far * 0.3, 1, 1)
            }
            c.globalAlpha = 1
        }
        if (!reduced && visible && !shooting && t > nextShoot && open > 0.6) {
            shooting = {
                x: W * 0.25 + Math.random() * W * 0.6,
                y: 30 + Math.random() * 40,
                t,
                vx: -150,
                vy: 62
            }
            nextShoot = t + 8 + Math.random() * 12
        }
        if (shooting) {
            const age = (t - shooting.t) / 0.85
            if (age >= 1) shooting = null
            else {
                const ease = 1 - Math.pow(1 - age, 3)
                const hx = shooting.x + ease * shooting.vx
                const hy = shooting.y + ease * shooting.vy
                const tx = hx - shooting.vx * 0.31
                const ty = hy - shooting.vy * 0.31
                const trail = c.createLinearGradient(hx, hy, tx, ty)
                trail.addColorStop(0, `rgba(250,250,250,${(0.75 * (1 - age)).toFixed(3)})`)
                trail.addColorStop(1, 'rgba(250,250,250,0)')
                c.strokeStyle = trail
                c.lineWidth = 1
                c.beginPath()
                c.moveTo(hx, hy)
                c.lineTo(tx, ty)
                c.stroke()
            }
        }
        const moonY = moon.y + lift.far * 0.3
        sky.moon(c, moon.x, moonY, phase, 1 - drawn.fog * 0.85)
        sky.clouds(c, reduced ? 0 : dt, drawn, air.drift, {
            x: moon.x,
            y: moonY,
            k: (0.15 + 0.85 * moonlight) * (1 - drawn.fog)
        })
        stormFlash = sky.storm(c, t, drawn.thunder, reduced)
        drawLake(c, t, dt)
        c.save()
        c.translate(0, lift.far)
        drawLandmarks(c)
        c.restore()
        drawBack(c)
        const murk = Math.min(0.8, drawn.fog * 0.62 + drawn.rain * 0.2 + drawn.snow * 0.18)
        if (murk > 0.01) {
            const key = Math.round(murk * 50)
            if (key !== cachedMurkKey) {
                cachedMurkKey = key
                const m = key / 50
                const bottomA = m + 0.6 * (1 - m)
                const r = Math.round((58 * m + 24 * 0.6 * (1 - m)) / bottomA)
                const g = Math.round((58 * m + 23 * 0.6 * (1 - m)) / bottomA)
                const b = Math.round((61 * m + 23 * 0.6 * (1 - m)) / bottomA)
                const grad = c.createLinearGradient(0, 0, 0, EDGE)
                const topStop = (BASE - 160) / EDGE
                const baseStop = BASE / EDGE
                const murkRgba = `rgba(58,58,61,${m.toFixed(3)})`
                grad.addColorStop(0, murkRgba)
                grad.addColorStop(topStop, murkRgba)
                grad.addColorStop(baseStop, `rgba(${r},${g},${b},${bottomA.toFixed(3)})`)
                grad.addColorStop(Math.min(1, baseStop + 0.001), murkRgba)
                grad.addColorStop(1, murkRgba)
                cachedAtmoGrad = grad
            }
            c.fillStyle = cachedAtmoGrad
            c.fillRect(0, 0, W, EDGE)
        } else {
            c.fillStyle = hazeGrad
            c.fillRect(0, BASE - 160, W, 160)
        }
        const k = reduced ? 1 : Math.min(1, dt * 6)
        c.save()
        c.translate(0, lift.front)
        drawGemaal(c, t)
        drawFront(c, k, t)
        c.restore()
        const targetBridge =
            bridgeOverride === 'open'
                ? OPEN
                : bridgeOverride === 'closed'
                  ? 0
                  : OPEN * (1 - smooth(0.4, 0.95, revealP))
        bridge.a = reduced
            ? targetBridge
            : bridge.a + (targetBridge - bridge.a) * Math.min(1, dt * 2.6)
        moveBike(dt)
        drawQuay(c, t)
        if (drawn.fog > 0.01) {
            c.fillStyle = `rgba(70,70,73,${(0.2 * drawn.fog).toFixed(3)})`
            c.fillRect(0, 0, W, EDGE)
        }
    }

    function splash() {
        splashed = true
        for (let i = 0; i < 7; i++) {
            addRipple(((i + Math.random() * 0.6) * W) / 7, EDGE + 4 + Math.random() * 30, 10)
        }
    }

    function drawRising(c: OffscreenCanvasRenderingContext2D, t: number, k: number) {
        const band = 34
        const stepX = 24
        const cols = Math.ceil(W / stepX) + 1
        const base = EDGE - k * (EDGE + band + 12)
        const glow = 0.3 * Math.sin(Math.PI * k)
        if (wavePoints.length < cols) wavePoints = new Float32Array(cols)
        let minFront = EDGE
        let maxFront = 0
        for (let i = 0; i < cols; i++) {
            const x = Math.min(W, i * stepX)
            const wave = reduced
                ? 0
                : Math.sin(x * 0.018 + t * 1.2) * 7 + Math.sin(x * 0.051 - t * 0.8) * 3
            const fy = base + wave
            wavePoints[i] = fy
            if (fy < minFront) minFront = fy
            if (fy > maxFront) maxFront = fy
        }
        c.setTransform(dpr, 0, 0, dpr, 0, 0)
        const minSolid = Math.max(0, minFront + band)
        if (minSolid < EDGE) {
            c.save()
            c.beginPath()
            c.moveTo(0, EDGE)
            for (let i = 0; i < cols; i++) {
                const x = Math.min(W, i * stepX)
                c.lineTo(x, Math.max(0, Math.min(EDGE, wavePoints[i] + band)))
            }
            c.lineTo(W, EDGE)
            c.closePath()
            c.clip()
            c.drawImage(off, 0, 0, off.width, off.height, 0, 0, W, EDGE)
            c.restore()
        }
        const stripH = 4
        for (let offset = 0; offset < band; offset += stripH) {
            const yMin = Math.max(0, Math.floor(minFront + offset))
            const yMax = Math.min(EDGE, Math.ceil(maxFront + offset + stripH))
            if (yMax <= yMin) continue
            const f = (offset + stripH * 0.5) / band
            const dx = reduced ? 0 : Math.sin((minFront + offset) * 0.35 + t * 5) * (1 - f) * 5
            c.save()
            c.beginPath()
            for (let i = 0; i < cols; i++) {
                const x = Math.min(W, i * stepX)
                const y = Math.max(0, Math.min(EDGE, wavePoints[i] + offset))
                if (i === 0) c.moveTo(x, y)
                else c.lineTo(x, y)
            }
            for (let i = cols - 1; i >= 0; i--) {
                const x = Math.min(W, i * stepX)
                c.lineTo(x, Math.max(0, Math.min(EDGE, wavePoints[i] + offset + stripH + 0.5)))
            }
            c.closePath()
            c.clip()
            c.globalAlpha = f * f
            const span = yMax - yMin
            c.drawImage(off, 0, yMin * dpr, off.width, span * dpr, dx, yMin, W, span)
            c.restore()
        }
        c.globalAlpha = 1
        if (glow > 0.01 && maxFront > 0 && minFront < EDGE) {
            c.strokeStyle = `rgba(250,250,250,${glow.toFixed(3)})`
            c.lineWidth = 1
            c.beginPath()
            for (let i = 0; i < cols; i++) {
                const x = Math.min(W, i * stepX)
                const y = wavePoints[i]
                if (i === 0) c.moveTo(x, y)
                else c.lineTo(x, y)
            }
            c.stroke()
        }
    }

    function drawWater(
        c: OffscreenCanvasRenderingContext2D,
        t: number,
        settle: number,
        mirrorStrength: number,
        scrolling: boolean
    ) {
        const edgePx = off.height
        const canvasW = canvas.width
        const canvasH = canvas.height
        c.setTransform(1, 0, 0, 1, 0, 0)
        c.globalAlpha = 1
        c.fillStyle = '#0d0c0c'
        c.fillRect(0, edgePx, canvasW, canvasH - edgePx)
        const rowH = 4
        const rowPx = Math.max(2, Math.round(rowH * dpr))
        const cw = 64
        const depth = H - EDGE
        const chop = Math.min(2.4, 0.35 + air.blow / 22) * (1 - drawn.ice)
        for (let i = ripples.length - 1; i >= 0; i--)
            if (t - ripples[i].t > 2.4) ripples.splice(i, 1)
        const active =
            !reduced && !scrolling && mirrorStrength <= 0.01 && settle > 0.01 && ripples.length > 0
                ? ripples.map((ripple) => {
                      const age = t - ripple.t
                      return {
                          x: ripple.x,
                          y: ripple.y,
                          r: age * 120,
                          amp: ripple.amp * Math.max(0, 1 - age / 2.4)
                      }
                  })
                : null
        for (let yPx = edgePx; yPx < canvasH; yPx += rowPx) {
            const dPx = yPx - edgePx
            const syPx = edgePx - dPx - rowPx
            if (syPx < 0) break
            const d = dPx / dpr
            const y = EDGE + d
            const kd = d / depth
            const waterA = 0.55 * Math.pow(1 - kd, 1.4) * settle
            const mirrorA = mirrorStrength > 0.01 ? 0.72 * (1 - kd * 0.55) * mirrorStrength : 0
            const a = Math.min(1, waterA + mirrorA)
            if (a < 0.01) continue
            c.globalAlpha = a
            const waterDx = reduced
                ? 0
                : (Math.sin(d * 0.35 - t * 1.6) * (0.5 + kd * 3.2) +
                      Math.sin(d * 0.08 + t * 0.7) * kd * 2) *
                  chop
            const mirrorDx = reduced ? 0 : Math.sin(d * 0.3 - t * 1.4) * (0.4 + kd * 2.2)
            const base = mirrorA > 0 ? (waterDx * waterA + mirrorDx * mirrorA) / a : waterDx
            const basePx = Math.round(base * dpr)

            let rowHasRipple = false
            if (active) {
                for (const ripple of active) {
                    if (Math.abs((y - ripple.y) * 2.4) < ripple.r + 28) {
                        rowHasRipple = true
                        break
                    }
                }
            }
            if (!rowHasRipple || !active) {
                c.drawImage(off, 0, syPx, canvasW, rowPx, basePx, yPx, canvasW, rowPx)
                continue
            }
            let spanStart = -1
            for (let x = 0; x < W; x += cw) {
                const cx = x + cw / 2
                let rdx = 0
                for (const ripple of active) {
                    const dy = (y - ripple.y) * 2.4
                    if (Math.abs(dy) >= ripple.r + 28) continue
                    const dd = Math.hypot(cx - ripple.x, dy) - ripple.r
                    if (Math.abs(dd) < 28) {
                        rdx += Math.sin(dd * 0.26) * ripple.amp * (1 - Math.abs(dd) / 28)
                    }
                }
                if (Math.abs(rdx) < 0.6) {
                    if (spanStart < 0) spanStart = x
                } else {
                    if (spanStart >= 0) {
                        const sxPx = Math.round(spanStart * dpr)
                        const swPx = Math.min(Math.round((x - spanStart + 2) * dpr), canvasW - sxPx)
                        if (swPx > 0) {
                            c.drawImage(
                                off,
                                sxPx,
                                syPx,
                                swPx,
                                rowPx,
                                sxPx + basePx,
                                yPx,
                                swPx,
                                rowPx
                            )
                        }
                        spanStart = -1
                    }
                    const sxPx = Math.round(x * dpr)
                    const swPx = Math.min(Math.round((cw + 2) * dpr), canvasW - sxPx)
                    if (swPx > 0) {
                        c.drawImage(
                            off,
                            sxPx,
                            syPx,
                            swPx,
                            rowPx,
                            sxPx + basePx + Math.round(rdx * dpr),
                            yPx,
                            swPx,
                            rowPx
                        )
                    }
                }
            }
            if (spanStart >= 0) {
                const sxPx = Math.round(spanStart * dpr)
                const swPx = canvasW - sxPx
                if (swPx > 0) {
                    c.drawImage(off, sxPx, syPx, swPx, rowPx, sxPx + basePx, yPx, swPx, rowPx)
                }
            }
        }
        c.globalAlpha = 1
        if (stormFlash > 0.04) {
            c.fillStyle = `rgba(182,198,242,${(0.14 * stormFlash * settle).toFixed(3)})`
            c.fillRect(0, edgePx, canvasW, canvasH - edgePx)
        }
        if (drawn.ice > 0.01) {
            c.fillStyle = `rgba(186,202,216,${(0.1 * drawn.ice * settle).toFixed(3)})`
            c.fillRect(0, edgePx, canvasW, canvasH - edgePx)
        }
    }

    function drawWaterGlints(c: OffscreenCanvasRenderingContext2D, t: number, settle: number) {
        const fade = settle * (1 - drawn.ice * 0.72) * (1 - drawn.fog * 0.55)
        if (fade < 0.03) return
        const chop = Math.min(2, 0.4 + air.blow / 26)

        function glintColumn(
            cx: number,
            maxDepth: number,
            width: number,
            rgb: string,
            strength: number,
            speed: number
        ) {
            const steps = Math.max(4, Math.round(maxDepth / 10))
            for (let i = 0; i < steps; i++) {
                const k = i / steps
                const y = EDGE + 4 + k * maxDepth
                if (y >= H - 2) break
                const pulse = reduced
                    ? 0.75
                    : 0.45 + 0.55 * Math.sin(t * speed + i * 1.9 + cx * 0.07)
                const sway = reduced
                    ? 0
                    : Math.sin(t * (speed * 0.8) + i * 1.3 + cx * 0.05) * (1.2 + k * 3) * chop
                const span = width * (0.45 + k * 0.85) * (0.65 + 0.35 * pulse)
                const a = strength * fade * (1 - k * 0.82) * pulse
                if (a < 0.008) continue
                c.fillStyle = `rgba(${rgb},${a.toFixed(3)})`
                c.fillRect(cx - span / 2 + sway, y, span, 1.2)
            }
        }

        for (const x of lampXs) {
            glintColumn(x + 0.75, 58, 6, '250,244,228', 0.2, 2.2)
        }
        const pump = pumpStrength()
        const gemaalCenter = gemaal.x + 32 + (gemaal.w - 32) * 0.5
        glintColumn(gemaalCenter, 92, 26, '255,212,162', 0.16 + 0.08 * pump, 1.7)
        if (pump > 0.05 && drawn.ice < 0.5) {
            const hx = gemaal.x + 32
            const hw = gemaal.w - 32
            for (let i = 0; i < 3; i++) {
                const ax = hx + hw * (0.25 + i * 0.25)
                for (let r = 0; r < 2; r++) {
                    const wave = reduced ? 0.5 : (t * 0.9 + i * 0.33 + r * 0.5) % 1
                    const foamW = 6 + wave * 12
                    c.fillStyle = `rgba(222,230,238,${(0.18 * pump * (1 - wave) * settle).toFixed(3)})`
                    c.fillRect(ax - foamW / 2, EDGE + 2 + wave * 11, foamW, 1)
                }
            }
        }
        if (myWin && myWin.lv > 0.05) {
            const mx = myWin.x + myWin.w / 2
            c.globalAlpha = 0.08 * myWin.lv * fade
            c.drawImage(glowWarm, mx - 26, EDGE - 6, 52, 42)
            c.globalAlpha = 1
            glintColumn(mx, 86, 10, '255,222,166', 0.3 * myWin.lv, 2.0)
        }
        glintColumn(church.x, 54, 7, '255,204,136', 0.12, 1.5)
        if (lake) {
            glintColumn(
                lake.end - 96,
                74,
                6 + lighthouseFacing * 7,
                '255,236,190',
                0.13 + lighthouseFacing * 0.22,
                2.5
            )
        }
    }

    let painted = false

    function render(now: number, scrolling = false) {
        if (!ctx || !oc) return
        const t = now / 1000
        const dt = last ? Math.min(0.1, t - last) : 0.016
        last = t
        readClock()
        reveal(true)
        breathe(t, dt)
        drawScene(oc, t, dt)
        const goal = smooth(0.05, 0.78, revealP)
        flipK += (goal - flipK) * (1 - Math.exp(-dt * 5))
        if (reduced || Math.abs(goal - flipK) < 0.001) flipK = goal
        const k = flipK
        const settle = smooth(0.35, 1, k)
        if (!splashed && k > 0.5) splash()
        if (k < 0.3) splashed = false
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        if (k < 1) {
            ctx.fillStyle = '#111010'
            ctx.fillRect(0, 0, canvas.width, off.height)
        }
        drawWater(ctx, t, settle, k < 1 ? 1 - settle : 0, scrolling)
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        drawWaterGlints(ctx, t, settle)
        if (k < 1) {
            drawRising(ctx, t, k)
        } else {
            ctx.setTransform(1, 0, 0, 1, 0, 0)
            ctx.drawImage(off, 0, 0)
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        drawSailer(ctx, t, dt, settle)
        const step = reduced ? 0 : dt
        const slant = drawn.across * (0.14 + air.blow / 85)
        const moonIceShine = (0.2 + 0.8 * moonlight) * (1 - drawn.cloud * 0.75) * (1 - drawn.fog)
        sky.skate(ctx, t, step, drawn.ice * settle, moon.x, moonIceShine)
        sky.rain(ctx, t, step, drawn.rain, slant, settle, addRipple)
        sky.snow(ctx, t, step, drawn.snow, air.drift, settle)
        sky.mist(ctx, step, drawn.fog, air.drift, settle)
        if (!painted && cssW) {
            painted = true
            post({ type: 'painted' })
        }
    }

    function breathe(t: number, dt: number) {
        easeConditions(drawn, target, reduced ? 1 : 1 - Math.exp(-dt * 1.4))
        if (steamSurge > 0.001) steamSurge *= Math.exp(-dt * 0.35)
        else steamSurge = 0
        const gusting = reduced
            ? 0
            : Math.max(0, Math.sin(t * 0.37) + Math.sin(t * 0.83 + 1.7) - 0.6) / 1.4
        air.blow = drawn.wind + (drawn.gust - drawn.wind) * gusting
        air.side = drawn.across >= 0 ? 1 : -1
        air.drift = air.side * Math.max(0.3, Math.abs(drawn.across)) * (3 + air.blow * 0.55)
        if (reduced) return
        air.spin += dt * (air.blow > 95 ? 0 : Math.min(2.2, 0.04 + air.blow / 15))
        air.flap += dt * Math.min(14, 1 + air.blow * 0.25)
    }

    function loop(now: number) {
        reveal(true)
        const scrolling = now - scrolledAt < SCROLL_SETTLE_MS
        const gap = cost < SMOOTH_COST_MS ? 0 : cost > 16 ? 48 : cost > 8 ? FRAME_MS * 2 : FRAME_MS
        if (now - paintedAt >= gap - 2) {
            paintedAt = now
            const began = performance.now()
            render(now, scrolling)
            const elapsed = performance.now() - began
            cost += (elapsed - cost) * (elapsed > cost ? 0.5 : 0.1)
        }
        const live = revealP >= LIVE_FROM || now < awakeUntil
        raf = visible && live && !reduced && !hidden ? frame(loop) : 0
    }

    function wake(duration: number) {
        awakeUntil = Math.max(awakeUntil, performance.now() + duration)
        if (raf || !visible || reduced || hidden) return
        last = 0
        raf = frame(loop)
    }

    function start() {
        if (reduced) {
            render(performance.now())
            return
        }
        if (raf) return
        last = 0
        reveal()
        flipK = smooth(0.05, 0.78, revealP)
        bridge.a = OPEN * (1 - smooth(0.4, 0.95, revealP))
        splashed = flipK > 0.5
        if (nextShoot === Number.POSITIVE_INFINITY) nextShoot = performance.now() / 1000 + 3
        wake(SCROLL_SETTLE_MS)
    }

    function stop() {
        cancelFrame(raf)
        raf = 0
    }

    function size(width: number, height: number, ratio: number) {
        if (!width || !height) return
        S = height / H
        const rebuilt = width !== cssW
        cssW = width
        W = width / S
        const rawDpr = Math.min(1.5, ratio || 1) * S
        const rawPixels = W * H * rawDpr * rawDpr
        dpr = rawPixels > MAX_PIXELS ? rawDpr * Math.sqrt(MAX_PIXELS / rawPixels) : rawDpr
        canvas.width = Math.round(W * dpr)
        canvas.height = Math.round(H * dpr)
        off.width = Math.round(W * dpr)
        off.height = Math.round(EDGE * dpr)
        sky.resize({ w: W, h: H, edge: EDGE })
        if (rebuilt) build()
        else {
            sail = makeSailer()
            if (flag) flag.tex = makeFlag()
        }
        reveal()
        if (visible || reduced) render(performance.now())
    }

    function flicker() {
        if (!visible) return
        const chance = litChance()
        const pool = houses.flatMap((house) => house.wins).filter((win) => !win.mine)
        const win = pool[Math.floor(Math.random() * pool.length)]
        if (win) win.on = win.on ? Math.random() > 1 - chance * 1.4 : Math.random() < chance * 1.6
        if (reduced) render(performance.now())
    }

    function addRipple(x: number, y: number, amp: number) {
        if (reduced || y < EDGE || drawn.ice > 0.5) return
        ripples.push({ x, y, t: performance.now() / 1000, amp })
        if (ripples.length > 28) ripples.shift()
    }

    function hitZone(x: number, y: number) {
        if (
            gap &&
            x >= gap.x - 10 &&
            x <= gap.x + gap.w + 10 &&
            y >= ROAD - PORTAL - 20 &&
            y <= EDGE + 4
        ) {
            return 'bridge' as const
        }
        if (
            myHouse &&
            x >= myHouse.x &&
            x <= myHouse.x + myHouse.w &&
            y >= BASE - myHouse.h - myHouse.gh - 8 &&
            y <= BASE
        ) {
            return 'home' as const
        }
        if (x >= gemaal.x - 4 && x <= gemaal.x + gemaal.w + 4 && y >= BASE - 216 && y <= BASE + 4) {
            return 'gemaal' as const
        }
        if (y > EDGE && drawn.ice < 0.6) return 'water' as const
        if (y < BASE - 75 && skyOpen > 0.35) return 'sky' as const
        return null
    }

    function onPointerMove(px: number, py: number) {
        if (!S) return
        const x = px / S
        const y = py / S
        const zone = hitZone(x, y)
        const nextCursor =
            zone === 'bridge' || zone === 'home' || zone === 'gemaal' ? 'pointer' : ''
        if (nextCursor !== lastCursor) {
            lastCursor = nextCursor
            post({ type: 'cursor', value: nextCursor })
        }
        const now = performance.now()
        if (
            y > EDGE &&
            now - lastRipple.t > 90 &&
            Math.hypot(x - lastRipple.x, y - lastRipple.y) > 14
        ) {
            addRipple(x, y, 5)
            wake(RIPPLE_MS)
            lastRipple = { x, y, t: now }
        }
    }

    function onCanvasClick(px: number, py: number) {
        if (!S) return
        const x = px / S
        const y = py / S
        const now = performance.now()
        const t = now / 1000
        const zone = hitZone(x, y)
        if (zone === 'bridge') {
            bridgeOverride = bridge.a > 0.25 ? 'closed' : 'open'
            if (reduced) render(now)
            else wake(3200)
            return
        }
        if (zone === 'home' && myWin) {
            homeAutoLit = true
            homeLit = !homeLit
            myWin.on = homeLit
            if (reduced) render(now)
            else wake(1200)
            return
        }
        if (zone === 'gemaal') {
            steamSurge = 1
            const cx = gemaal.x + gemaal.w - 20
            for (let i = 0; i < 3; i++) {
                smoke.push({
                    x: cx + (Math.random() - 0.5) * 4,
                    y: BASE - 216 - i * 4,
                    t: t - i * 0.14,
                    scale: 1.45 + Math.random() * 0.35,
                    rise: 1.35,
                    bright: 0.19
                })
            }
            if (smoke.length > 36) smoke.splice(0, smoke.length - 36)
            if (reduced) render(now)
            else wake(4500)
            return
        }
        if (zone === 'water' && !reduced) {
            addRipple(x, y, 9)
            sky.splashRing(x, y, t, 2.5)
            wake(RIPPLE_MS)
            return
        }
        if (zone === 'sky' && !reduced) {
            const dir = x > W * 0.5 ? -1 : 1
            shooting = { x, y, t, vx: dir * 150, vy: 58 }
            wake(1200)
        }
    }

    function reveal(inFrame = false) {
        const top = spaceTop - lastScrollY
        revealP = S ? clamp((viewH - top) / (H * S)) : 0
        if (revealP > 0.97 && !homeAutoLit && myWin) {
            homeAutoLit = true
            homeLit = true
            myWin.on = true
        }
        if (reduced && visible && !inFrame) render(performance.now())
    }

    function showWeather() {
        const shown = preview < 0 ? null : previews[preview]
        target = shown ? shown.conditions : live
        if (reduced && visible) render(performance.now())
        else wake(WEATHER_SETTLE_MS)
    }

    function setVisible(next: boolean) {
        visible = next
        clearInterval(flickerTimer)
        if (visible) {
            flickerTimer = self.setInterval(flicker, 2400)
            start()
            return
        }
        stop()
        bridgeOverride = null
        if (preview < 0) return
        preview = -1
        showWeather()
    }

    function receive(message: HostMessage) {
        switch (message.type) {
            case 'size':
                size(message.width, message.height, message.dpr)
                break
            case 'view':
                spaceTop = message.spaceTop
                lastScrollY = message.scrollY
                viewH = message.viewH
                if (!raf) reveal()
                break
            case 'scroll':
                lastScrollY = message.scrollY
                scrolledAt = performance.now()
                wake(SCROLL_SETTLE_MS)
                if (!raf) reveal()
                break
            case 'visible':
                setVisible(message.value)
                break
            case 'hidden':
                hidden = message.value
                if (hidden) stop()
                else if (visible) start()
                break
            case 'reduced':
                reduced = message.value
                stop()
                reveal()
                if (visible) start()
                break
            case 'pointer':
                onPointerMove(message.x, message.y)
                break
            case 'click':
                onCanvasClick(message.x, message.y)
                break
            case 'preview':
                preview = message.index
                showWeather()
                break
        }
    }

    readClock()
    showWeather()

    return {
        receive,
        dispose() {
            stop()
            clearInterval(flickerTimer)
        }
    }
}
