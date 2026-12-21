import { GOLD, HEIGHT, MAX_DENSITY, WIDTH } from '../../data/portrait-scene'
import { clamp, TAU } from './math'
import type { Region } from './scene'

/**
 * @name context
 * @description Returns the 2D context of a canvas and throws when the browser has none.
 * @example const ctx = context(canvas)
 */
export function context(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D is not available')
    return ctx
}

/**
 * @name surface
 * @description Creates an offscreen canvas measured in pixels, by default as large as the sharpest version of the art.
 * @example const thumbnail = surface(156, 174)
 */
export function surface(width = WIDTH * MAX_DENSITY, height = HEIGHT * MAX_DENSITY) {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    return canvas
}

/**
 * @name createPen
 * @description Engraving tools that draw on whichever canvas begin selected last, with x measured from the center. The width of the art decides how many pixels one unit takes.
 * @example const pen = createPen(sky, 'monospace')
 * pen.star(0, 40, 5, GOLD, 1)
 */
export function createPen(canvas: HTMLCanvasElement, font: string, density = canvas.width / WIDTH) {
    let g = context(canvas)

    function sheet(width = WIDTH, height = HEIGHT) {
        return surface(2 * Math.round((width * density) / 2), Math.round(height * density))
    }

    function begin(target: HTMLCanvasElement) {
        g = context(target)
        g.setTransform(density, 0, 0, density, target.width / 2, 0)
        g.lineCap = 'round'
        g.lineJoin = 'round'
    }

    function blit(image: HTMLCanvasElement | ImageBitmap, replace = false) {
        g.save()
        g.setTransform(1, 0, 0, 1, 0, 0)
        if (replace) g.globalCompositeOperation = 'copy'
        g.drawImage(image, (g.canvas.width - image.width) / 2, 0)
        g.restore()
    }

    function blitRegion(image: HTMLCanvasElement, { x, y, w, h }: Region) {
        const left = Math.round((x + WIDTH / 2) * density)
        const top = Math.round(y * density)
        const width = Math.round(w * density)
        const height = Math.round(h * density)
        g.save()
        g.setTransform(1, 0, 0, 1, 0, 0)
        g.drawImage(image, left, top, width, height, left, top, width, height)
        g.restore()
    }

    function paint(p: Path2D, color: string, width: number, opacity: number, fill?: string) {
        const a = g.globalAlpha
        g.globalAlpha *= clamp(opacity)
        if (fill) {
            g.fillStyle = fill
            g.fill(p)
        }
        if (width > 0) {
            g.strokeStyle = color
            g.lineWidth = width
            g.stroke(p)
        }
        g.globalAlpha = a
    }

    function line(d: string, c = GOLD, w = 1, a = 1, fill?: string) {
        paint(new Path2D(d), c, w, a, fill)
    }

    function arc(x: number, y: number, r: number, c: string, w = 1, a = 1, fill?: string) {
        g.beginPath()
        g.arc(x, y, r, 0, TAU)
        const alpha = g.globalAlpha
        g.globalAlpha *= clamp(a)
        if (fill) {
            g.fillStyle = fill
            g.fill()
        }
        if (w) {
            g.strokeStyle = c
            g.lineWidth = w
            g.stroke()
        }
        g.globalAlpha = alpha
    }

    function dot(x: number, y: number, r: number, c: string, a = 1) {
        arc(x, y, r, c, 0, a, c)
    }

    function stroke(c: string, w = 1, a = 1) {
        const alpha = g.globalAlpha
        g.globalAlpha *= clamp(a)
        g.strokeStyle = c
        g.lineWidth = w
        g.stroke()
        g.globalAlpha = alpha
    }

    function segment(x: number, y: number, u: number, v: number, c: string, w = 1, a = 1) {
        g.beginPath()
        g.moveTo(x, y)
        g.lineTo(u, v)
        stroke(c, w, a)
    }

    function glow(x: number, y: number, r: number, c: string, a = 1) {
        const grad = g.createRadialGradient(x, y, 0, x, y, r)
        grad.addColorStop(0, c)
        grad.addColorStop(0.28, c + '89')
        grad.addColorStop(1, c + '00')
        const old = g.globalAlpha
        g.globalAlpha *= clamp(a)
        g.fillStyle = grad
        g.fillRect(x - r, y - r, 2 * r, 2 * r)
        g.globalAlpha = old
    }

    function both(draw: () => void) {
        for (const sign of [-1, 1]) {
            g.save()
            g.scale(sign, 1)
            draw()
            g.restore()
        }
    }

    function star(x: number, y: number, r: number, c: string, a: number) {
        segment(x - r, y, x + r, y, c, 0.85, a)
        segment(x, y - r * 1.35, x, y + r * 1.35, c, 0.85, a)
        dot(x, y, r * 0.2, c, a)
    }

    function lettering(s: string, x: number, y: number, size: number, c: string) {
        g.fillStyle = c
        g.font = `700 ${size}px ${font}`
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.fillText(s, x, y)
    }

    return {
        get g() {
            return g
        },
        density,
        sheet,
        begin,
        blit,
        blitRegion,
        paint,
        line,
        arc,
        dot,
        stroke,
        segment,
        glow,
        both,
        star,
        lettering
    }
}

export type Pen = ReturnType<typeof createPen>
