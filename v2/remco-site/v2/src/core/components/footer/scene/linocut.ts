import type { HostMessage } from './lemmer-protocol'
import type { createLemmerScene as originalScene } from './lemmer-scene'
import { calm, previews, toConditions } from './lemmer-weather'
import {
    BOXES,
    createRandom,
    HEIGHT,
    INKS,
    paintPlates,
    WATERLINE,
    type PlateRequest,
    type Plates
} from './linocut-plates'
import {
    createPress,
    draftProgram,
    toInk,
    type Ink,
    type PlateName,
    type Press
} from './linocut-press'
import { createWeather } from './linocut-weather'

type Options = Parameters<typeof originalScene>[0]
type Glint = { x: number; y: number; width: number; alpha: number; phase: number; ink: Ink }
type Image = OffscreenCanvas | ImageBitmap

const WATER_SEED = 97
const TOWER_X = -103
const LAMP_Y = 102
const MAX_PIXELS = 3_000_000
const MAX_WIDTH = 4096
const REPAINT_DELAY_MS = 150
const PLATES = ['shore', 'grain', 'atlas'] as const
const HOT = toInk(INKS.hot)
const SOFT = toInk(INKS.soft)
const WALL = toInk(INKS.wall)
const LIGHT = toInk(INKS.light)

function createPainter(done: (plates: Plates<Image>) => void) {
    let worker: Worker | null = null

    function paintHere(request: PlateRequest) {
        worker?.terminate()
        worker = null
        done(paintPlates(request))
    }

    function paint(request: PlateRequest) {
        if (!worker) {
            if (typeof Worker === 'undefined') return paintHere(request)
            worker = new Worker(new URL('./linocut.worker.ts', import.meta.url), { type: 'module' })
            worker.onmessage = ({ data }: MessageEvent<Plates<ImageBitmap>>) => done(data)
        }
        worker.onerror = () => paintHere(request)
        worker.postMessage(request)
    }

    function stop() {
        worker?.terminate()
        worker = null
    }

    return { paint, stop }
}

function createWater(w: number) {
    const rand = createRandom(WATER_SEED)
    const glints: Glint[] = Array.from({ length: Math.round(w * 1.7) }, () => {
        const x = rand() * w - w / 2
        const y = rand() * 132
        const warm = Math.abs(x + 105) < 8 + y * 0.15 || Math.abs(x - 104) < 30
        return {
            x,
            y: 218 + y,
            width: 2 + rand() * 19,
            alpha: (1 - y / 135) * rand(),
            phase: y * 0.34 + x * 0.045,
            ink: warm ? HOT : SOFT
        }
    })
    const lamp = Array.from({ length: 26 }, (_, i) => ({
        y: i * 3,
        x: -115 + rand() * 14,
        width: rand()
    }))

    return (press: Press, t: number, glow: number) => {
        for (const { x, y, width, alpha, phase, ink } of glints) {
            const wave = Math.sin(phase - t * 2.1)
            press.box(x + wave * 4, y + 0.65 * wave, width, 1, ink, alpha * (0.63 + wave * 0.32))
        }
        for (const { x, y, width } of lamp) {
            const sway = Math.sin(y * 0.26 - t * 2.4) * (2 + y * 0.055)
            press.box(x + sway, 219 + y, width * (15 + glow * 12), 1.5, y % 2 ? LIGHT : HOT)
        }
    }
}

function drawTower(press: Press, t: number) {
    const angle = t * 0.68
    const reach = -Math.cos(angle)
    const glow = Math.max(0, Math.sin(angle)) ** 14
    const [, beamY, beamW, beamH] = BOXES.beam
    press.tilt('beam', TOWER_X, LAMP_Y + beamY, beamW * reach, 0, 0, beamH)
    const r = ((19 + glow * 42) * 64) / 62
    press.stamp('halo', TOWER_X - r, LAMP_Y - r, r * 2, r * 2)
    const [x, y, w, h] = BOXES.tower
    press.stamp('tower', TOWER_X + x, y, w, h)
    return glow
}

function drawBoat(press: Press, t: number) {
    const angle = 0.028 * Math.cos(t * 1.72) + 0.009 * Math.sin(t * 2.7)
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const atX = -194 + 12 * Math.sin(t * 0.34)
    const atY = 237 + 1.9 * Math.sin(t * 1.72) + 0.6 * Math.sin(t * 3.1)
    const [x, y, w, h] = BOXES.boat
    press.tilt(
        'boat',
        atX + x * cos - y * sin,
        atY + x * sin + y * cos,
        w * cos,
        w * sin,
        -h * sin,
        h * cos
    )
    const [flagX, flagY, flagW, flagH] = BOXES.flag
    const flutter = (2 * Math.sin(t * 6)) / 21
    const pinY = flagY + (flagX + 2) * flutter
    press.tilt(
        'flag',
        atX + flagX * cos - pinY * sin,
        atY + flagX * sin + pinY * cos,
        flagW * (cos - flutter * sin),
        flagW * (sin + flutter * cos),
        -flagH * sin,
        flagH * cos
    )
}

function drawBirds(press: Press, t: number) {
    for (let i = 0; i < 3; i++) {
        const x = -10 + i * 22 + 37 * Math.sin(t * 0.25)
        const y = 98 - (i % 2) * 13 + 5 * Math.sin(t * 0.8 + i)
        const wing = 3 * Math.sin(t * 4 + i * 1.5)
        press.line(x - 7, y - 3 + wing, x, y, 1.5, WALL)
        press.line(x, y, x + 5, y - 5 + wing, 1.5, WALL)
    }
}

function drawStill(canvas: Options['canvas'], { shore, grain }: Plates<Image>) {
    canvas.width = shore.width
    canvas.height = shore.height
    const brush = canvas.getContext('2d')
    brush?.drawImage(shore, 0, 0)
    brush?.drawImage(grain, 0, 0)
}

/**
 * @name createLemmerScene
 * @description Runs the linocut of Lemmer with its live weather. A worker paints the plates once per size, the graphics card moves the loose parts, and frames follow the refresh rate of the screen while the footer is visible. Without WebGL it shows the town as a still.
 * @example createLemmerScene({ canvas, weather, reduced, post })
 */
export function createLemmerScene({ canvas, weather, reduced, post }: Options) {
    const live = weather ? toConditions(weather) : calm
    const painter = createPainter(print)
    let air = live
    let plates: Plates<Image> | null = null
    let gl: WebGL2RenderingContext | null = null
    let draft: ReturnType<typeof draftProgram> | null = null
    let press: Press | null = null
    let sky: ReturnType<typeof createWeather> | null = null
    let water: ReturnType<typeof createWater> | null = null
    let frame = 0
    let setup = 0
    let last = 0
    let elapsed = 0
    let visible = false
    let hidden = false
    let unit = 1
    let lastRipple = -1
    let painted = false
    let asked = ''
    let repaint = 0

    function draw(dt: number) {
        if (!press || !sky || !water) return
        elapsed += dt
        press.cover('shore')
        sky.drawClouds(press, dt, air)
        if (!reduced) sky.drawStorm(press, elapsed, air.thunder)
        const glow = drawTower(press, elapsed)
        water(press, elapsed, glow)
        drawBoat(press, elapsed)
        drawBirds(press, elapsed)
        sky.drawIce(press, elapsed, dt, air.ice)
        sky.drawRain(press, elapsed, dt, air)
        sky.drawSnow(press, elapsed, dt, air)
        sky.drawMist(press, dt, air)
        press.cover('grain')
        press.end()
    }

    function animate(now: number) {
        frame = requestAnimationFrame(animate)
        draw(Math.min(Math.max(now - last, 0), 100) / 1000)
        last = now
    }

    function sync() {
        cancelAnimationFrame(frame)
        if (!visible || hidden || !press) return
        draw(0)
        if (!painted) post({ type: 'painted' })
        painted = true
        if (reduced) return
        last = performance.now()
        frame = requestAnimationFrame(animate)
    }

    function feed(next: Press, names: readonly PlateName[]) {
        const [name, ...rest] = names
        if (!plates) return
        if (name) {
            next.upload(name, plates[name])
            if (press) feed(next, rest)
            else setup = requestAnimationFrame(() => feed(next, rest))
            return
        }
        press = next
        press.fit(plates)
        sync()
    }

    function load() {
        cancelAnimationFrame(setup)
        if (!plates || !gl) return
        if (press) return feed(press, PLATES)
        draft ??= draftProgram(gl)
        if (draft.ready()) feed(createPress(gl, draft.program), PLATES)
        else setup = requestAnimationFrame(load)
    }

    function print(next: Plates<Image>) {
        if (plates?.width !== next.width) {
            sky = createWeather(next.width)
            water = createWater(next.width)
        }
        plates = next
        gl ??= canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false })
        if (gl) load()
        else drawStill(canvas, next)
    }

    function onLost(event: Event) {
        event.preventDefault()
        cancelAnimationFrame(frame)
        cancelAnimationFrame(setup)
        draft = null
        press = null
    }

    function resize(width: number, height: number, dpr: number) {
        unit = height / HEIGHT
        const w = width / unit
        const scale = Math.min(
            Math.min(2, dpr) * unit,
            Math.sqrt(MAX_PIXELS / (w * HEIGHT)),
            MAX_WIDTH / w
        )
        const key = `${w} ${scale}`
        if (key === asked) return
        clearTimeout(repaint)
        repaint = window.setTimeout(
            () => painter.paint({ width: w, scale }),
            asked ? REPAINT_DELAY_MS : 0
        )
        asked = key
    }

    function receive(message: HostMessage) {
        switch (message.type) {
            case 'size':
                if (message.width && message.height)
                    resize(message.width, message.height, message.dpr)
                return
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
            case 'pointer':
            case 'click': {
                const y = message.y / unit
                const clicked = message.type === 'click'
                if (reduced || !plates || y < WATERLINE) return
                if (!clicked && elapsed - lastRipple < 0.09) return
                const x = message.x / unit - plates.width / 2
                sky?.splash(x, y, elapsed, clicked ? 3 : 1.5)
                lastRipple = elapsed
                return
            }
            default:
                return
        }
        sync()
    }

    function dispose() {
        cancelAnimationFrame(frame)
        cancelAnimationFrame(setup)
        clearTimeout(repaint)
        painter.stop()
        press?.dispose()
        press = null
        canvas.removeEventListener('webglcontextlost', onLost)
        canvas.removeEventListener('webglcontextrestored', load)
    }

    canvas.addEventListener('webglcontextlost', onLost)
    canvas.addEventListener('webglcontextrestored', load)

    return { receive, dispose }
}
