export const SCENE_HEIGHT = 264

const horizon = 177
const lampY = 68
const moonY = 78
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const orange = '#ff8c3c'

type Options = {
    width: number
    dark: boolean
    storm: boolean
}

type Frame = {
    time: number
    glow: number
}

function createRandom(start: number) {
    let seed = start
    return () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
        return seed / 4294967296
    }
}

function createBrush(context: CanvasRenderingContext2D) {
    function rect(x: number, y: number, width: number, height: number, color: string) {
        context.fillStyle = color
        context.fillRect(Math.round(x), Math.round(y), width, height)
    }

    function line(x: number, y: number, toX: number, toY: number, color: string, size = 1) {
        const steps = Math.max(Math.abs(toX - x), Math.abs(toY - y), 1)
        for (let step = 0; step <= steps; step++) {
            const part = step / steps
            rect(x + (toX - x) * part, y + (toY - y) * part, size, size, color)
        }
    }

    function shape(points: readonly (readonly [number, number])[], color: string) {
        context.fillStyle = color
        context.beginPath()
        for (const [x, y] of points) context.lineTo(x, y)
        context.closePath()
        context.fill()
    }

    return { rect, line, shape }
}

function palette(dark: boolean) {
    return dark
        ? { black: '#111010', silver: '#aaa', white: '#fafafa', off: '#404040', rain: '#ffffff45' }
        : { black: '#303030', silver: '#666', white: '#fff', off: '#8a8a8a', rain: '#00000045' }
}

function drawPier(
    { rect, line, shape }: ReturnType<typeof createBrush>,
    { black, silver }: ReturnType<typeof palette>
) {
    const random = createRandom(17)
    for (let x = 0; x < 143; x += 19) {
        rect(x, 152, 3, 35, black)
        rect(x, 152, 3, 1, silver)
        line(x, 156, x + 19, 156, black)
        line(x, 163, x + 19, 163, black)
        line(x, 174, x + 19, 184, black, 2)
    }
    rect(0, 170, 155, 6, black)
    rect(0, 170, 155, 1, silver)
    shape(
        [
            [0, 179],
            [93, 177],
            [128, 165],
            [184, 162],
            [210, 177],
            [247, 189],
            [212, 191],
            [0, 196]
        ],
        black
    )
    for (let index = 0; index < 190; index++) {
        const x = random() * 232
        const y = 181 + random() * 12 - Math.max(0, 1 - Math.abs(x - 159) / 58) * 14
        rect(x, y, Math.ceil(random() * 6), 1, random() > 0.84 ? silver : black)
    }
}

function drawTower(
    { rect, line, shape }: ReturnType<typeof createBrush>,
    { black, silver, white, off }: ReturnType<typeof palette>,
    lit: boolean
) {
    const random = createRandom(29)
    shape(
        [
            [151, 85],
            [177, 85],
            [187, 172],
            [140, 172]
        ],
        black
    )
    shape(
        [
            [158, 88],
            [176, 88],
            [184, 168],
            [155, 168]
        ],
        silver
    )
    shape(
        [
            [168, 88],
            [176, 88],
            [184, 168],
            [169, 168]
        ],
        white
    )
    for (let y = 90; y < 168; y += 2) {
        for (let x = 153; x < 169; x += 2) {
            if (x < 159 + random() * 10) rect(x, y, 1, 1, black)
        }
    }
    for (const y of [103, 134]) {
        rect(163, y, 5, 10, black)
        rect(164, y + 1, 2, 6, lit ? orange : silver)
        rect(161, y + 10, 9, 2, black)
    }
    rect(171, 151, 8, 17, black)
    rect(138, 168, 52, 5, black)
    shape(
        [
            [143, 81],
            [185, 81],
            [177, 93],
            [150, 93]
        ],
        black
    )
    rect(141, 80, 46, 4, black)
    rect(142, 80, 44, 1, white)
    for (let x = 142; x <= 186; x += 4) rect(x, 72, 1, 9, silver)
    rect(142, 72, 45, 1, silver)
    rect(153, 58, 22, 22, black)
    rect(155, 61, 18, 14, lit ? orange : off)
    for (let x = 156; x <= 172; x += 5) rect(x, 61, 1, 14, black)
    if (lit) {
        rect(160, 63, 9, 10, '#ff9e59')
        rect(162, 64, 5, 8, white)
        rect(157, 67, 26, 2, white)
    }
    shape(
        [
            [148, 59],
            [153, 53],
            [163, 46],
            [175, 53],
            [180, 59]
        ],
        black
    )
    line(163, 46, 178, 57, silver, 2)
    rect(148, 58, 32, 2, black)
    rect(163, 33, 1, 16, silver)
    rect(161, 42, 5, 4, black)
    line(157, 36, 169, 36, silver)
}

/**
 * @name createLighthouse
 * @description Prepares the dithered Lemmer lighthouse for one width, theme and weather. Returns a paint function that only recomputes the beam and the water on each frame.
 * @example
 * const paint = createLighthouse({ width: 670, dark: true, storm: false });
 * paint(context, { time: 0, glow: 1 });
 */
export function createLighthouse({ width, dark, storm }: Options) {
    const lampX = Math.round(Math.min(164, width * 0.245))
    const moonX = Math.round(Math.min(497, width * 0.742))
    const reach = width - lampX + 24
    const colors = palette(dark)
    const random = createRandom(93)
    const noise = Float32Array.from({ length: width * SCENE_HEIGHT }, random)
    const swell = Float32Array.from({ length: SCENE_HEIGHT }, () => random() * 12)
    const sky = new Float32Array(width * horizon)
    const still = new ImageData(width, SCENE_HEIGHT)
    const scene = new ImageData(width, SCENE_HEIGHT)

    const stars = Array.from({ length: Math.round(width * 0.16) }, () => ({
        x: random() * width,
        y: random() * 145,
        bright: random() > 0.8
    })).filter(({ x, y }) => Math.hypot(x - moonX, y - moonY) > 40)
    const gulls = Array.from({ length: 7 }, () => ({
        x: lampX + (moonX - lampX) * (0.48 + random() * 0.3),
        y: 89 + random() * 38,
        size: 2 + random() * 3,
        offset: random() * 6
    }))
    const drops = Array.from({ length: Math.round(width * 0.42) }, () => ({
        x: random() * (width + 70),
        y: random() * 236
    }))

    function plot(data: Uint8ClampedArray, x: number, y: number, ink: number, warm: number) {
        const index = y * width + x
        const threshold = (bayer[(y % 4) * 4 + (x % 4)] + 0.5) / 16
        const grain = ink * 4 + noise[index] * 0.38
        const tone = Math.max(0, Math.floor(grain) + (grain % 1 > threshold ? 1 : 0)) / 4
        const value = Math.min(1, tone * 0.73 + ink * 0.24)
        const base = dark ? 16 + value * 238 : 255 - value * 218
        const heat = Math.min(1, Math.floor(warm * 4 + threshold) / 4)
        const offset = index * 4
        data[offset] = base + (dark ? 1 : 0) + ((dark ? 255 : 190) - base) * heat
        data[offset + 1] = base + ((dark ? 140 : 86) - base) * heat
        data[offset + 2] = base + ((dark ? 60 : 20) - base) * heat
        data[offset + 3] = 255
    }

    for (let y = 0; y < horizon; y++) {
        for (let x = 0; x < width; x++) {
            const grain = noise[y * width + x]
            const distance = Math.hypot(x - moonX, y - moonY)
            const clouds =
                Math.sin(x * 0.021 + y * 0.096) +
                Math.sin(x * 0.049 - y * 0.16) * 0.46 +
                Math.sin(y * 0.34 + x * 0.012) * 0.4
            let ink =
                0.026 +
                0.29 * (y / horizon) ** 3 +
                0.095 * Math.max(0, clouds) * (y / horizon) +
                0.12 * Math.max(0, 1 - distance / 100)
            if (distance < 37) {
                ink = 0.91 - grain * 0.1 - 0.09 * clouds - 0.19 * ((y - moonY) / 37)
            }
            if (storm) {
                ink = ink * 0.6 + Math.max(0, clouds + 0.4) * 0.12
                if (y > 53 && y < 133 && clouds + grain * 0.3 > 0.1) ink *= 0.22
            }
            sky[y * width + x] = ink
            plot(still.data, x, y, ink, 0)
        }
    }

    function createOverlay(lit: boolean) {
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = SCENE_HEIGHT
        const context = canvas.getContext('2d')
        if (!context) return canvas
        const brush = createBrush(context)
        const edge = createRandom(61)
        if (!storm) {
            for (const [index, star] of stars.entries()) {
                if (index % 8)
                    brush.rect(star.x, star.y, 1, 1, star.bright ? colors.white : colors.silver)
            }
        }
        for (let x = 0; x < width; x++) {
            const hills = Math.max(0, Math.sin(x * 0.043) + Math.sin(x * 0.076)) * 3
            const height = Math.round(2 + edge() * 3 + hills)
            brush.rect(x, 178 - height, 1, height, colors.black)
            if (edge() < 0.018) brush.rect(x, 174 - height, 2, 6, colors.black)
        }
        context.translate(lampX - 164, 0)
        drawPier(brush, colors)
        drawTower(brush, colors, lit)
        return canvas
    }

    const overlays = { on: createOverlay(true), off: createOverlay(false) }

    function paintBeam(time: number, glow: number) {
        const slope = 0.034 + 0.077 * Math.sin(time * 0.5)
        for (let x = Math.max(0, lampX - 34); x < width; x++) {
            const dx = x - lampX
            const spread = 4 + dx * 0.145
            const center = dx * slope
            let from = dx > 0 ? lampY + center - spread : horizon
            let to = dx > 0 ? lampY + center + spread : 0
            if (dx < 34) {
                from = Math.min(from, lampY - 34)
                to = Math.max(to, lampY + 34)
            }
            const last = Math.min(horizon - 1, Math.floor(to))
            for (let y = Math.max(0, Math.ceil(from)); y <= last; y++) {
                const dy = y - lampY
                const distance = Math.abs(dy - center)
                let ink = sky[y * width + x]
                let warm = Math.max(0, 1 - Math.hypot(dx, dy) / 34) ** 3
                if (dx > 0 && distance < spread) {
                    const power = Math.max(0, 1 - dx / reach) ** 2
                    ink += power * 0.36 * glow
                    warm += power * (0.54 + 0.26 * (1 - distance / spread))
                }
                plot(scene.data, x, y, ink, warm * glow)
            }
        }
    }

    function paintWater(time: number, glow: number) {
        for (let y = horizon; y < SCENE_HEIGHT; y++) {
            const depth = y - horizon
            const fade = Math.max(0, Math.min(1, (258 - y) / 48))
            const wave = Math.sin(y * 12.7 + time) * 6 + swell[y]
            for (let x = 0; x < width; x++) {
                const grain = noise[y * width + x]
                const ripple = Math.sin(x * 0.13 + wave) + Math.cos(x * 0.053 - wave) + grain
                let ink = (0.12 + 0.05 * ripple) * Math.max(0, 1 - depth / 74)
                let warm = 0
                if (ripple > 1.08 && Math.abs(x - moonX + wave) < 25 + grain * depth * 0.7) {
                    ink += (storm ? 0.17 : 0.61) * (1 - depth / 100)
                }
                if (ripple > 0.95 && Math.abs(x - lampX + wave - 5) < 4 + grain * depth * 0.5) {
                    warm = 0.88 * (1 - depth / 94) * glow
                }
                plot(scene.data, x, y, ink * fade, warm * fade)
            }
        }
    }

    function paintLife(context: CanvasRenderingContext2D, time: number) {
        const { rect, line } = createBrush(context)
        if (storm) {
            const span = width + 70
            for (const drop of drops) {
                const x = ((((drop.x - time * 60) % span) + span) % span) - 32
                const y = (drop.y + time * 160) % 236
                line(x, y, x - 2, y + 5, colors.rain)
            }
            return
        }
        for (let index = 0; index < stars.length; index += 8) {
            const star = stars[index]
            if (Math.sin(time * 0.9 + index) > -0.4) rect(star.x, star.y, 1, 1, colors.white)
        }
        for (const gull of gulls) {
            const x = gull.x + Math.sin(time * 0.14 + gull.offset) * 14
            const y = gull.y + Math.sin(time * 0.31 + gull.offset) * 4
            const lift = Math.sin(time * 2.2 + gull.offset) > 0.2 ? 2 : 0
            line(x - gull.size, y - lift, x, y + 1, colors.black)
            line(x, y + 1, x + gull.size, y - lift - 1, colors.black)
        }
    }

    return (context: CanvasRenderingContext2D, { time, glow }: Frame) => {
        scene.data.set(still.data)
        if (glow > 0) paintBeam(time, glow)
        paintWater(time, glow)
        context.putImageData(scene, 0, 0)
        context.drawImage(glow > 0.3 ? overlays.on : overlays.off, 0, 0)
        paintLife(context, time)
    }
}
