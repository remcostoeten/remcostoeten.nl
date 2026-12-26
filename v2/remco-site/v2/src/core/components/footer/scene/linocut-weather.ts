import { PUFF_H, PUFF_W } from './lemmer-sky'
import { ramp, unit, type Conditions } from './lemmer-weather'
import { BOXES, HEIGHT, SKATER_POSES, WATERLINE, type SpriteName } from './linocut-plates'
import { toInk, type Press } from './linocut-press'

type Cloud = { x: number; y: number; s: number; puff: 0 | 1 | 2; rank: number; depth: number }
type Drop = { x: number; y: number; v: number; len: number; near: boolean }
type Flake = { x: number; y: number; v: number; r: number; p: number }
type Ring = { x: number; y: number; t: number; scale: number }
type Bolt = { paths: number[][]; t: number }
type Skater = { x: number; y: number; v: number; p: number }

const TAU = Math.PI * 2
const MAX_RINGS = 90
const DEPTH = HEIGHT - WATERLINE
const MOON_X = 107
const MOON_Y = 103
const VEIL = toInk('#1e1e21')
const FLASH = toInk('#b0bce8')
const GLOW = toInk('#becdff')
const CORE = toInk('#f4f7ff')
const RAIN = toInk('#ced8e8')
const RIPPLE = toInk('#d6deec')
const SNOW = toInk('#f0f4fa')
const MIST = toInk('#545457')
const ICE = toInk('#e2eaf2')

function anywhere(width: number, spare = 0) {
    return (Math.random() - 0.5) * (width + spare)
}

function strike(w: number, t: number): Bolt {
    const end = WATERLINE - 30 - Math.random() * 40
    let x = anywhere(w * 0.8)
    const main = [x, -4]
    const paths = [main]
    for (let i = 1; i <= 11; i++) {
        x += (Math.random() - 0.5) * 38
        const y = (end * i) / 11
        main.push(x, y)
        if (i < 3 || i > 7 || Math.random() > 0.3) continue
        const lean = Math.random() < 0.5 ? -1 : 1
        const fork = [x, y]
        let fx = x
        for (let j = 1; j <= 4; j++) {
            fx += lean * (8 + Math.random() * 16)
            fork.push(fx, y + ((j * end) / 11) * 0.8)
        }
        paths.push(fork)
    }
    return { paths, t }
}

/**
 * @name createWeather
 * @description Holds the clouds, lightning, rain, snow, fog and skaters of the linocut and prints them in the strength of the current conditions. Positions run from the middle of the picture.
 * @example
 * const weather = createWeather(1190);
 * weather.clouds(press, 0.016, conditions);
 */
export function createWeather(w: number) {
    const count = Math.round(w / 52) + 6
    const clouds: Cloud[] = Array.from({ length: count }, (_, i) => ({
        x: anywhere(w, 500),
        y: -16 + Math.random() * 120,
        s: 0.7 + Math.random() * 0.9,
        puff: (i % 3) as Cloud['puff'],
        rank: i / count,
        depth: 0.55 + Math.random() * 0.45
    }))
    const banks: Cloud[] = Array.from({ length: 5 }, (_, i) => ({
        x: (i / 5 - 0.5) * (w + 600) + Math.random() * 80,
        y: WATERLINE - 92 + i * 13,
        s: 2.4 + Math.random() * 1.4,
        puff: (i % 3) as Cloud['puff'],
        rank: 0,
        depth: 0.5 + Math.random() * 0.5
    }))
    const drops: Drop[] = Array.from({ length: Math.round(w * 0.3) }, (_, i) => {
        const near = i % 5 < 2
        return {
            x: anywhere(w),
            y: Math.random() * HEIGHT,
            v: near ? 720 + Math.random() * 220 : 470 + Math.random() * 140,
            len: near ? 13 + Math.random() * 9 : 6 + Math.random() * 5,
            near
        }
    })
    const flakes: Flake[] = Array.from({ length: Math.round(w * 0.2) }, () => {
        const r = 0.6 + Math.random() ** 2 * 1.5
        return {
            x: anywhere(w),
            y: Math.random() * HEIGHT,
            v: 14 + r * 22 + Math.random() * 8,
            r,
            p: Math.random() * TAU
        }
    })
    const skaters: Skater[] = [
        { x: w * -0.32, y: WATERLINE + 30, v: 33, p: 0 },
        { x: w * 0.16, y: WATERLINE + 58, v: -40, p: 2.1 },
        { x: w * 0.4, y: WATERLINE + 92, v: 45, p: 4.2 }
    ].slice(0, w < 560 ? 2 : 3)
    const scratches = Array.from({ length: Math.round(w / 55) + 8 }, () => {
        const x = anywhere(w)
        const y = WATERLINE + 8 + Math.random() * (DEPTH - 18)
        const span = 50 + Math.random() * 140
        const end = y + (Math.random() - 0.5) * 10
        const bend = (y + end) / 2 + (Math.random() - 0.5) * 7
        return [x, y, x + span / 2, bend, x + span, end, Math.random() > 0.5 ? 0.065 : 0.032]
    })
    const rings: Ring[] = []
    let bolt: Bolt | null = null
    let nextBolt = 0
    let ringDebt = 0
    let rippleDebt = 0

    function wrap(x: number, span: number) {
        if (x > w / 2 + 60) return -w / 2 - span - 60
        if (x + span < -w / 2 - 60) return w / 2 + 60
        return x
    }

    function addRing(x: number, y: number, t: number, scale: number) {
        if (rings.length >= MAX_RINGS) rings.shift()
        rings.push({ x, y, t, scale })
    }

    function splash(x: number, y: number, t: number, scale: number) {
        addRing(x, y, t, scale)
        addRing(x, y, t + 0.1, scale * 0.65)
    }

    function drawClouds(press: Press, dt: number, { cloud: cover, wind, across }: Conditions) {
        const veil = ramp(0.5, 1, cover) * 0.8
        if (cover < 0.01) return
        const drift = wind * across * 0.25 * dt
        press.clip(WATERLINE)
        if (veil > 0.01) press.box(-w / 2, 0, w, WATERLINE, VEIL, veil)
        for (const cloud of clouds) {
            const span = PUFF_W * cloud.s * 1.5
            const tall = PUFF_H * cloud.s * 0.8
            cloud.x = wrap(cloud.x + drift * cloud.depth, span)
            const a = ramp(cloud.rank * 0.9, cloud.rank * 0.9 + 0.12, cover)
            if (a < 0.01) continue
            press.stamp(
                `dark${cloud.puff}`,
                cloud.x,
                cloud.y,
                span,
                tall,
                a * (0.55 + 0.45 * cloud.depth)
            )
            const away = Math.hypot(cloud.x + span / 2 - MOON_X, cloud.y + tall * 0.55 - MOON_Y)
            const near = 1 - away / 240
            if (near < 0.02) continue
            press.stamp(`light${cloud.puff}`, cloud.x, cloud.y, span, tall, a * near * near * 0.48)
        }
        press.clip(HEIGHT)
    }

    function drawStorm(press: Press, t: number, power: number) {
        if (power < 0.5) {
            bolt = null
            nextBolt = 0
            return
        }
        if (!bolt) {
            if (!nextBolt) nextBolt = t + 1 + Math.random() * 2
            if (t < nextBolt) return
            bolt = strike(w, t)
        }
        const age = (t - bolt.t) / 0.42
        if (age >= 1) {
            bolt = null
            nextBolt = t + 3.5 + Math.random() * 7
            return
        }
        const flick = age < 0.12 ? 1 : age < 0.2 ? 0.25 : age < 0.34 ? 0.85 : (1 - age) * 0.9
        press.box(-w / 2, 0, w, WATERLINE, FLASH, 0.26 * flick)
        for (const path of bolt.paths)
            for (let i = 2; i < path.length; i += 2) {
                const [x, y] = [path[i - 2], path[i - 1]]
                press.line(x, y, path[i], path[i + 1], 5, GLOW, 0.25 * flick)
                press.line(x, y, path[i], path[i + 1], 1.3, CORE, 0.95 * flick)
            }
    }

    function drawRain(press: Press, t: number, dt: number, { rain, across }: Conditions) {
        const slant = across * 0.35
        const falling = Math.round(drops.length * unit(rain))
        const span = Math.abs(slant) * HEIGHT
        const lean = Math.hypot(1, slant)
        for (let i = 0; i < falling; i++) {
            const drop = drops[i]
            drop.y += drop.v * dt
            drop.x += drop.v * slant * dt
            if (drop.y - drop.len >= HEIGHT) {
                drop.y = -Math.random() * 80
                drop.x = Math.random() * (w + span) - w / 2 - (slant > 0 ? span : 0)
            }
            const up = drop.len / lean
            press.line(
                drop.x,
                drop.y,
                drop.x - up * slant,
                drop.y - up,
                1,
                RAIN,
                drop.near ? 0.2 : 0.1
            )
        }
        if (falling) {
            ringDebt += rain * w * 0.05 * dt
            for (; ringDebt >= 1; ringDebt--)
                addRing(anywhere(w), WATERLINE + 3 + Math.random() ** 1.5 * (DEPTH - 3), t, 1)
            rippleDebt += rain * 5 * dt
            for (; rippleDebt >= 1; rippleDebt--)
                splash(anywhere(w), WATERLINE + 6 + Math.random() * 70, t, 2.5)
        }
        for (let i = rings.length - 1; i >= 0; i--) {
            const { x, y, scale, t: start } = rings[i]
            const age = (t - start) / (scale > 1 ? 0.95 : 0.55)
            if (age >= 1) {
                rings.splice(i, 1)
                continue
            }
            if (age < 0) continue
            const r = 1 + age * (3 + ((y - WATERLINE) / DEPTH) * 9) * scale
            press.ring(x, y, r, r * 0.32, RIPPLE, (1 - age) * (scale > 1 ? 0.34 : 0.26))
        }
    }

    function drawSnow(press: Press, t: number, dt: number, { snow, wind, across }: Conditions) {
        const falling = Math.round(flakes.length * unit(snow))
        const drift = wind * across * 0.9
        for (let i = 0; i < falling; i++) {
            const flake = flakes[i]
            flake.y += flake.v * dt
            flake.x += (drift + Math.sin(t * 0.9 + flake.p) * 7) * dt
            if (flake.y > HEIGHT + 4) {
                flake.y = -4
                flake.x = anywhere(w)
            }
            if (flake.x > w / 2 + 10) flake.x = -w / 2 - 10
            if (flake.x < -w / 2 - 10) flake.x = w / 2 + 10
            const small = flake.r < 1.1
            const size = flake.r * (small ? 1.5 : 3)
            if (small) press.box(flake.x, flake.y, size, size, SNOW, 0.42)
            else press.stamp('flake', flake.x - size / 2, flake.y - size / 2, size, size, 0.9)
        }
    }

    function drawMist(press: Press, dt: number, { fog, wind, across }: Conditions) {
        if (fog < 0.02) return
        press.box(-w / 2, 0, w, HEIGHT, MIST, 0.14 * fog)
        for (const bank of banks) {
            const span = PUFF_W * bank.s
            bank.x = wrap(bank.x + (wind * across * 0.3 + 3) * bank.depth * dt, span)
            press.stamp(`light${bank.puff}`, bank.x, bank.y, span, PUFF_H * 1.1, 0.085 * fog)
        }
    }

    function drawIce(press: Press, t: number, dt: number, ice: number) {
        if (ice < 0.02) return
        press.stamp('light0', MOON_X - w * 0.22, WATERLINE + 6, w * 0.44, DEPTH * 0.78, 0.065 * ice)
        for (const [x, y, midX, midY, toX, toY, alpha] of scratches) {
            press.line(x, y, midX, midY, 0.7, ICE, alpha * ice)
            press.line(midX, midY, toX, toY, 0.7, ICE, alpha * ice)
        }
        const [left, top, width, tall] = BOXES.skater
        for (const skater of skaters) {
            const stroke = Math.sin(t * 2.6 + skater.p)
            skater.x += skater.v * dt * (0.82 + 0.22 * Math.abs(stroke))
            if (skater.x > w / 2 + 30) skater.x = -w / 2 - 30
            if (skater.x < -w / 2 - 30) skater.x = w / 2 + 30
            const { x, y } = skater
            const facing = Math.sign(skater.v)
            const k = 0.85 + ((y - WATERLINE) / DEPTH) * 0.9
            const trail = facing * 36 * k
            press.line(x, y + 0.5, x - trail / 2, y + 0.5 - stroke, 0.75, ICE, 0.11 * ice)
            press.line(x - trail / 2, y + 0.5 - stroke, x - trail, y + 0.5, 0.75, ICE, 0.11 * ice)
            const pose = Math.round(Math.max(0, stroke) * (SKATER_POSES - 1))
            const name = `skater${pose}` as SpriteName
            const start = x + facing * left * k
            const wide = facing * width * k
            press.tilt(name, start, y + 1 - top * k, wide, 0, 0, -tall * k, 0.16 * ice)
            press.tilt(name, start, y + top * k, wide, 0, 0, tall * k, ice)
        }
    }

    return { splash, drawClouds, drawStorm, drawRain, drawSnow, drawMist, drawIce }
}
