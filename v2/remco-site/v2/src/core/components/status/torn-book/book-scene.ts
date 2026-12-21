export const BOOK_WIDTH = 416
export const BOOK_HEIGHT = 252

const spine = BOOK_WIDTH / 2
const headroom = 28
const sceneHeight = BOOK_HEIGHT - headroom
const textureWidth = 161
const textureHeight = 141
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

type Page = 'left' | 'right' | 'title'

type Options = {
    context: CanvasRenderingContext2D
    dark: boolean
    font: string
}

type Frame = {
    progress: number
    sway: number
}

function createRandom(start: number) {
    let seed = start
    return () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
        return seed / 4294967296
    }
}

function grainAt(x: number, y: number) {
    return ((y + sceneHeight) % sceneHeight) * BOOK_WIDTH + x
}

function pixelAt(x: number, y: number) {
    return ((y + headroom) * BOOK_WIDTH + x) * 4
}

function arch(part: number) {
    return 29 * Math.sin(part * 2.52) + 8 * (1 - Math.exp(-part * 12)) - 10 * part
}

function createTear(random: () => number) {
    let fracture = 0
    return Float32Array.from({ length: textureWidth }, (_, x) => {
        fracture = fracture * 0.83 + (random() - 0.5) * 5
        const wave = 3 * Math.sin(x * 0.17) + 5 * Math.sin(x * 0.05)
        return 146 - 0.55 * x + fracture + wave + random() * 3
    })
}

function printTitle(context: CanvasRenderingContext2D, font: string) {
    context.textAlign = 'center'
    context.font = `62px ${font}`
    context.fillText('404', 78, 73)
    context.fillRect(51, 85, 21, 1)
    context.fillRect(84, 85, 21, 1)
    for (let x = -3; x <= 3; x++) {
        context.fillRect(78 + x, 82 + Math.abs(x), 1, 7 - 2 * Math.abs(x))
    }
}

function printText(
    context: CanvasRenderingContext2D,
    font: string,
    initial: string,
    random: () => number
) {
    context.textAlign = 'left'
    context.font = `bold 25px ${font}`
    context.fillText(initial, 18, 42)
    for (let row = 0; row < 19; row++) {
        const indent = row === 10 ? 27 : 18
        const end = row === 9 || row === 18 ? 94 : 142 - random() * 5
        const y = 24 + row * 5 + (row >= 10 ? 5 : 0)
        let x = row < 4 ? 40 : indent
        while (x < end) {
            const length = Math.min(end - x, 3 + random() * 15)
            for (let index = 0; index < length; index++) {
                context.fillStyle = random() > 0.36 ? '#252525' : '#878787'
                context.fillRect(x + index, y - random() * 0.7, 1, 1.3 + random() * 1.25)
            }
            x += length + 2 + random() * 2
        }
    }
    context.fillStyle = '#252525'
    context.fillRect(74, 130, 12, 1)
}

function printPage(
    context: CanvasRenderingContext2D,
    font: string,
    page: Page,
    random: () => number
) {
    context.fillStyle = '#fff'
    context.fillRect(0, 0, textureWidth, textureHeight)
    context.fillStyle = '#111010'
    context.fillRect(18, 14, 124, 1)
    context.fillRect(18, 16, 124, 1)
    if (page === 'title') printTitle(context, font)
    else printText(context, font, page === 'left' ? 'R' : 'S', random)
    return context.getImageData(0, 0, textureWidth, textureHeight).data
}

/**
 * @name createBook
 * @description Prepares the dithered open book for one theme and font. Returns a paint function that only recomputes the ribbon and the torn page on each frame: progress 0 shows the page on the right, 1 has it turned to the left, and sway moves the end of the ribbon in pixels.
 * @example
 * const paint = createBook({ context, dark: true, font: 'serif' });
 * paint({ progress: 0, sway: 0 });
 */
export function createBook({ context, dark, font }: Options) {
    const image = context.createImageData(BOOK_WIDTH, BOOK_HEIGHT)
    const pixels = image.data
    const random = createRandom(404)
    const grain = Float32Array.from({ length: BOOK_WIDTH * sceneHeight }, () => random())
    const tear = createTear(random)
    const left = printPage(context, font, 'left', random)
    const right = printPage(context, font, 'right', random)
    const title = printPage(context, font, 'title', random)
    const backdrop = dark ? 1 : 0

    function isLit(x: number, y: number, tone: number) {
        const threshold = (bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16
        return tone > 0.73 * threshold + 0.27 * grain[grainAt(x, y)]
    }

    function dot(x: number, y: number, tone: number, alpha = 255) {
        const index = pixelAt(x, y)
        const value = isLit(x, y, tone) ? 246 : 25
        pixels[index] = value
        pixels[index + 1] = value
        pixels[index + 2] = value
        pixels[index + 3] = alpha
    }

    function ribbonDot(x: number, y: number, tone: number) {
        const index = pixelAt(x, y)
        const lit = isLit(x, y, tone)
        pixels[index] = lit ? 255 : 126
        pixels[index + 1] = lit ? 140 : 66
        pixels[index + 2] = lit ? 60 : 26
        pixels[index + 3] = 255
    }

    function drawGuides(x: number, y: number, distance: number) {
        const onRow = y === 46 || y === 180
        const dottedRow = onRow && x > 12 && x < 404 && x % 5 === 0
        const dottedColumn =
            (distance === 150 || distance === 0) && y > 11 && y < 210 && y % 5 === 0
        const crossRow = onRow && Math.abs(distance - 150) < 5
        const crossColumn = distance === 150 && (Math.abs(y - 46) < 5 || Math.abs(y - 180) < 5)
        if (dottedRow || dottedColumn || crossRow || crossColumn) dot(x, y, backdrop, 85)
    }

    function drawShadow(x: number, y: number, distance: number) {
        const shadow = 1 - (distance / 193) ** 2 - ((y - 186) / 19) ** 2
        const dust = grain[grainAt(x, y)]
        if (shadow > 0 && dust < shadow * (dark ? 0.36 : 0.75)) {
            dot(x, y, backdrop, dark ? 82 : 140)
        }
    }

    function drawBlock(x: number, y: number, distance: number) {
        const curve = arch(Math.min(1, distance / 154))
        const top = 57 - curve
        const down = (y - top) / 124
        const edge = 134 + 20 * down
        const depth = Math.max(y - 181 + curve, (distance - edge) * 2.1)
        if (y >= top && depth <= 19) {
            const layer = depth + Math.sin(distance * 0.06 + depth * 0.16) * 1.3
            const stripes = 0.19 * Math.sin(layer * 2.7) + 0.09 * Math.sin(layer * 5.7)
            const cover = depth < 14 || depth > 18 ? 0.65 : 0.05
            const tone = depth > 13 ? cover : 0.25 + 0.42 * (1 - depth / 19) + stripes
            dot(x, y, tone * (0.3 + 0.7 * Math.min(1, distance / 24)))
        }
        const spineEnd = 204 - distance * distance * 0.033
        if (distance < 15 && y >= 181 && y < spineEnd) {
            dot(x, y, y > spineEnd - 2 ? 0.65 : 0.12)
        }
        if (down >= 0 && down <= 1 && distance <= edge) {
            drawPrint(x, y, distance / edge, down, edge - distance < 1)
        }
    }

    function drawPrint(x: number, y: number, across: number, down: number, isEdge: boolean) {
        const onRight = x >= spine
        const column = Math.floor(160 * (onRight ? across : 1 - across))
        const row = Math.floor(down * 140)
        const paper = (onRight ? right : left)[(row * textureWidth + column) * 4] / 255
        const gutter = 1 - 0.93 * Math.exp((-across * (134 + 20 * down)) / 9)
        const side = onRight ? 0.09 : -0.09
        const shade = onRight ? 0.79 : 1
        const light = (0.44 + 0.5 * Math.sin(across * 2.95) + side - 0.16 * down) * gutter * shade
        const isBorder = isEdge || down < 0.008 || down > 0.992
        const tone = (isBorder ? 0.94 : light) * (0.19 + 0.81 * paper)
        dot(x, y, tone + 0.04 * Math.sin(x + y * 1.6))
    }

    function drawBase() {
        for (let y = 0; y < sceneHeight; y++) {
            for (let x = 0; x < BOOK_WIDTH; x++) {
                const distance = Math.abs(x - spine)
                drawGuides(x, y, distance)
                drawShadow(x, y, distance)
                drawBlock(x, y, distance)
            }
        }
        return pixels.slice()
    }

    function drawRibbon(sway: number) {
        for (let y = 157; y < 214; y++) {
            const bend = sway * ((y - 157) / 50) ** 2
            const start = 156 - (y - 159) * 0.19 + bend
            for (let x = Math.ceil(start); x < start + 13; x++) {
                const across = x - start
                if (y >= 207 + Math.abs(across - 6)) continue
                const isEdge = across < 1 || across > 12
                const body = y < 165 ? 0.42 : 0.88 + 0.12 * Math.sin(across)
                ribbonDot(x, y, isEdge ? 0.1 : body)
            }
        }
    }

    function drawLeaf(progress: number, isShadow: boolean) {
        const width = Math.cos(progress * Math.PI)
        const lift = Math.sin(progress * Math.PI)
        const side = width < 0 ? -1 : 1
        const stretch = Math.max(0.007, Math.abs(width)) + (isShadow ? 0.18 * lift : 0)
        for (let distance = 0; distance <= 154 * stretch; distance++) {
            const x = spine + side * distance
            const part = distance / (154 * stretch)
            const raise = isShadow ? 0 : lift * (42 * part + 14 * Math.sin(Math.PI * part))
            const top = 57 - arch(part) - 7 * Math.sin(part * 2.1) - raise
            for (let y = Math.max(-headroom, Math.floor(top)); y <= 183; y++) {
                const down = (y - top) / 124
                const across = distance / ((134 + 20 * down) * stretch)
                if (across > 1 || down < 0 || down > 1) continue
                const column = Math.floor(across * 160)
                const row = Math.floor(down * 140)
                const rag = tear[column] - row
                if (rag < 0) continue
                if (isShadow) {
                    const below = y + Math.round((6 + 8 * lift) * Math.min(1, part * 7))
                    const isCovered = pixels[pixelAt(x, below) + 3] > 0
                    if (isCovered && grain[grainAt(x, below)] > 0.2 + 0.34 * lift) {
                        dot(x, below, 0.06)
                    }
                    continue
                }
                const ink = side > 0 ? title[(row * textureWidth + column) * 4] / 255 : 1
                const isEdge = rag < 2.1 || down < 0.009 || across > 0.994
                const bevel = rag < 5 ? 0.18 : 0
                const sheen = 0.63 + 0.37 * Math.sin(across * 3.35) - 0.09 * down - 0.23 * lift
                const light = isEdge ? 1 : sheen * (1 - 0.96 * Math.exp(-across * 15)) - bevel
                dot(x, y, light * (0.04 + 0.96 * ink) + 0.035 * Math.sin(x + y * 1.6))
            }
        }
    }

    const base = drawBase()

    return function paint({ progress, sway }: Frame) {
        pixels.set(base)
        drawRibbon(sway)
        drawLeaf(progress, true)
        drawLeaf(progress, false)
        context.putImageData(image, 0, 0)
    }
}
