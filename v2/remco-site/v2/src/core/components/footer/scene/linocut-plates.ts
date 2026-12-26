import { drawSkater, makeFlake, makePuff, PUFF_H, PUFF_W } from './lemmer-sky'

type Brush = OffscreenCanvasRenderingContext2D
type Paint = string | CanvasGradient

export type Sprite = readonly [u: number, v: number, width: number, height: number]

export type SpriteName =
    | 'beam'
    | 'halo'
    | 'tower'
    | 'boat'
    | 'flag'
    | 'flake'
    | `dark${0 | 1 | 2}`
    | `light${0 | 1 | 2}`
    | `skater${0 | 1 | 2 | 3 | 4 | 5}`

export type PlateRequest = { width: number; scale: number }

export type Plates<Image> = PlateRequest & {
    shore: Image
    grain: Image
    atlas: Image
    sprites: Record<SpriteName, Sprite>
}

export const HEIGHT = 360
export const WATERLINE = 213
export const SKATER_POSES = 6
export const BOXES = {
    beam: [0, -40, 260, 80],
    halo: [-64, -64, 128, 128],
    tower: [-18, 76, 36, 140],
    boat: [-57, -100, 110, 106],
    flag: [-3, -97, 24, 8],
    skater: [-14, -18, 28, 20]
} as const
export const INKS = {
    ink: '#121313',
    sky: '#1c1d1b',
    soft: '#59594e',
    wall: '#99917c',
    light: '#eee1bf',
    hot: '#ffbf65'
} as const

const ATLAS_WIDTH = 2048
const GAP = 4
const SEED = 451
const { ink, sky, soft, wall, light, hot } = INKS

function plate(width: number, height: number) {
    const canvas = new OffscreenCanvas(width, height)
    const brush = canvas.getContext('2d')
    if (!brush) throw new Error('Canvas 2D unavailable')
    return { canvas, brush }
}

function box(g: Brush, x: number, y: number, a: number, b: number, c: Paint) {
    g.fillStyle = c
    g.fillRect(x, y, a, b)
}

function path(g: Brush, c: Paint, p: number[], weight = 0) {
    g.beginPath()
    for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
    if (weight) {
        g.lineWidth = weight
        g.strokeStyle = c
        g.stroke()
        return
    }
    g.fillStyle = c
    g.fill()
}

/**
 * @name createRandom
 * @description Returns a repeatable random generator, so the town and the water look the same on every visit.
 * @example const random = createRandom(451);
 */
export function createRandom(seed: number) {
    let state = seed
    return () => {
        state = (state * 16807) % 2147483647
        return state / 2147483647
    }
}

function paintShore(g: Brush, w: number, rand: () => number) {
    box(g, -w / 2, 0, w, HEIGHT, sky)
    const fade = g.createLinearGradient(0, 0, 0, 194)
    fade.addColorStop(0, '#111010')
    fade.addColorStop(1, '#11101000')
    box(g, -w / 2, 0, w, 200, fade)
    for (let i = 0; i < w / 5; i++)
        box(g, rand() * w - w / 2, 32 + rand() * 152, rand() * 1.7, 1, soft)
    g.fillStyle = light
    g.beginPath()
    g.arc(107, 103, 30, 0, Math.PI * 2)
    g.fill()

    for (let i = 0; i < 60; i++) {
        const x = rand() * w - w / 2
        const y = 116 + rand() * 80
        path(g, i % 3 ? sky : soft, [x, y, x + rand() * 93, y, x + 25, y - rand() * 1.6])
    }
    for (let y = 78; y < 132; y += 3) path(g, ink, [79, y, 137, y + 1], 0.55)
    for (let i = -w / 2; i < w / 2; i += 6) box(g, i, 199 - rand() * 12, 7, 30, soft)

    function house(x: number, b: number, h: number) {
        const y = 215 - h
        const m = x + b / 2
        box(g, x, y, b, h, ink)
        box(g, x + b - 10, y - 12, 5, 14, ink)
        path(g, ink, [x, y, m, y - b * 0.52, x + b, y])
        path(g, wall, [x, y, m, y - b * 0.52, x + b, y, x + b, 215], 1.6)
        for (let j = 2; j < b - 1; j += 3)
            path(g, soft, [x + j, y + 1, x + j - 1, 211 - rand() * 14], 0.65)
        for (let a = x + 5; a < x + b - 6; a += 10)
            for (let t = y + 6; t < 209; t += 17) {
                box(g, a - 1, t - 1, 7, 12, ink)
                box(g, a, t, 5, 9, rand() > 0.58 ? light : soft)
                box(g, a, t + 3, 5, 1, ink)
            }
        box(g, m - 2, y - 6, 4, 5, hot)
    }

    for (let x = -42; x < w / 2;) {
        const b = 26 + Math.floor(rand() * 26)
        house(x, b, 30 + rand() * 44)
        x += b + 2
    }
    for (let x = -338; x > -w / 2 - 60; x -= 42) house(x, 40, 36 + rand() * 33)
    box(g, -w / 2, WATERLINE, w, 147, ink)
    box(g, -123, 212, w / 2 + 123, 2, wall)
    for (let x = -108; x < w / 2; x += 38) box(g, x, 207, 4, 14, ink)
}

function paintGrain(g: Brush, w: number, rand: () => number) {
    g.globalAlpha = 0.16
    for (let i = 0; i < w * 35; i++)
        box(g, rand() * w - w / 2, rand() * 350, rand() * 1.8, 1, rand() > 0.5 ? ink : light)
    g.globalAlpha = 1
    const base = g.createLinearGradient(0, 255, 0, HEIGHT)
    base.addColorStop(0, '#11101000')
    base.addColorStop(1, '#111010')
    box(g, -w / 2, 255, w, 105, base)
}

function paintBeam(g: Brush) {
    const beam = g.createLinearGradient(0, 0, 260, 0)
    beam.addColorStop(0, '#ffda8870')
    beam.addColorStop(1, '#ffdb8800')
    path(g, beam, [0, -3, 260, -38, 260, 36, 0, 4])
}

function paintHalo(g: Brush) {
    const halo = g.createRadialGradient(0, 0, 0, 0, 0, 62)
    halo.addColorStop(0, '#ffdc99aa')
    halo.addColorStop(1, '#ffbf6500')
    box(g, -64, -64, 128, 128, halo)
}

function paintTower(g: Brush) {
    for (let i = 0; i < 6; i++) {
        const a = 6 + i * 1.65
        const b = a + 1.65
        const y = 115 + i * 16
        path(g, wall, [-a, y, b, y + 16, -b, y + 16, a, y], 1.4)
    }
    for (const s of [-1, 1]) path(g, light, [s * 6, 114, s * 16, 213], 2.2)
    box(g, -14, 110, 28, 5, ink)
    box(g, -14, 110, 28, 1.5, light)
    box(g, -9, 94, 18, 16, ink)
    box(g, -6, 97, 12, 10, hot)
    box(g, -2, 97, 4, 10, light)
    path(g, wall, [-12, 94, 0, 85, 12, 94])
    box(g, -1, 78, 2, 10, light)
}

function paintBoat(g: Brush) {
    path(g, ink, [-54, -9, 48, -9, 38, 3, -40, 3])
    path(g, wall, [-54, -9, -38, -6, 32, -6, 48, -9], 2)
    box(g, -3, -96, 2, 89, wall)
    path(g, light, [-6, -89, -8, -16, -49, -14, -30, -44])
    path(g, wall, [1, -76, 34, -18, 2, -17])
    for (let j = 0; j < 13; j++) path(g, ink, [-7, -81 + j * 5, -11 - j * 3, -15], 1)
}

function paintFlag(g: Brush) {
    path(g, hot, [-2, -96, 19, -94, -2, -90])
}

function paintAtlas(scale: number) {
    const height = Math.ceil(180 * scale) + 96
    const { canvas, brush: g } = plate(ATLAS_WIDTH, height)
    const sprites = {} as Record<SpriteName, Sprite>
    let x = GAP
    let y = GAP
    let row = 0

    function place(name: SpriteName, width: number, tall: number, draw: () => void) {
        if (x + width + GAP > ATLAS_WIDTH) {
            x = GAP
            y += row + GAP
            row = 0
        }
        g.save()
        g.translate(x, y)
        draw()
        g.restore()
        sprites[name] = [x / ATLAS_WIDTH, y / height, width / ATLAS_WIDTH, tall / height]
        x += width + GAP
        row = Math.max(row, tall)
    }

    function stamp(
        name: SpriteName,
        [left, top, width, tall]: readonly [number, number, number, number],
        k: number,
        draw: (brush: Brush) => void
    ) {
        place(name, width * k, tall * k, () => {
            g.scale(k, k)
            g.translate(-left, -top)
            draw(g)
        })
    }

    stamp('tower', BOXES.tower, scale, paintTower)
    stamp('boat', BOXES.boat, scale, paintBoat)
    stamp('beam', BOXES.beam, scale, paintBeam)
    stamp('flag', BOXES.flag, scale, paintFlag)
    stamp('halo', BOXES.halo, 1, paintHalo)
    for (let pose = 0; pose < SKATER_POSES; pose++)
        stamp(`skater${pose}` as SpriteName, BOXES.skater, scale * 1.8, (brush) =>
            drawSkater(brush, 0, 0, 1, 1, pose / (SKATER_POSES - 1))
        )
    for (let i = 0; i < 3; i++) {
        const puff = makePuff()
        for (const tone of ['dark', 'light'] as const)
            place(`${tone}${i}` as SpriteName, PUFF_W / 2, PUFF_H / 2, () =>
                g.drawImage(puff[tone], 0, 0)
            )
    }
    place('flake', 16, 16, () => g.drawImage(makeFlake(), 0, 0))
    return { canvas, sprites }
}

/**
 * @name paintPlates
 * @description Paints everything in the linocut that never changes: the town, the grain on top and an atlas with the lighthouse, the boat, clouds and other loose parts.
 * @example const { shore, grain, atlas, sprites } = paintPlates({ width: 1190, scale: 2 });
 */
export function paintPlates({ width, scale }: PlateRequest): Plates<OffscreenCanvas> {
    const rand = createRandom(SEED)
    const [shore, grain] = [paintShore, paintGrain].map((paint) => {
        const { canvas, brush } = plate(Math.round(width * scale), Math.round(HEIGHT * scale))
        brush.scale(scale, scale)
        brush.translate(width / 2, 0)
        paint(brush, width, rand)
        return canvas
    })
    const { canvas: atlas, sprites } = paintAtlas(scale)
    return { width, scale, shore, grain, atlas, sprites }
}
