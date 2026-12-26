import type { EditorIcon } from '../data/editor-icons'

export type Point = { x: number; y: number }
export type Mark = {
    tool: EditorIcon
    points: Point[]
    color: string
    size: number
    opacity: number
    text: string
}
export type Box = Point & { w: number; h: number }

export function bounds(points: Point[]): Box {
    let x = Infinity,
        y = Infinity,
        r = -Infinity,
        b = -Infinity
    for (const p of points) {
        x = Math.min(x, p.x)
        y = Math.min(y, p.y)
        r = Math.max(r, p.x)
        b = Math.max(b, p.y)
    }
    return { x, y, w: r - x, h: b - y }
}

export function paint(g: CanvasRenderingContext2D, m: Mark, under?: CanvasImageSource | null) {
    const { points, tool, color, size, text } = m
    const a = points[0],
        b = points[points.length - 1]
    const { x, y, w, h } = bounds(points)
    g.save()
    g.globalAlpha = m.opacity / 100
    g.fillStyle = g.strokeStyle = color
    g.lineWidth = size
    g.lineCap = g.lineJoin = 'round'
    g.beginPath()
    switch (tool) {
        case 'rectangle':
            g.rect(x, y, w, h)
            break
        case 'ellipse':
            g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2)
            break
        case 'pixelate': {
            if (!w || !h) break
            const tmp = document.createElement('canvas')
            tmp.width = Math.max(1, Math.round(w / 12))
            tmp.height = Math.max(1, Math.round(h / 12))
            const small = tmp.getContext('2d')
            if (under) small?.drawImage(under, x, y, w, h, 0, 0, tmp.width, tmp.height)
            small?.drawImage(g.canvas, x, y, w, h, 0, 0, tmp.width, tmp.height)
            g.imageSmoothingEnabled = false
            g.drawImage(tmp, x, y, w, h)
            break
        }
        case 'step':
            g.arc(a.x, a.y, size * 4, 0, 2 * Math.PI)
            g.fill()
            g.beginPath()
            g.fillStyle = color === '#ffffff' ? 'black' : 'white'
            g.textAlign = 'center'
            g.textBaseline = 'middle'
            g.font = 'bold ' + size * 4 + 'px sans-serif'
            g.fillText(text, a.x, a.y)
            break
        case 'text':
        case 'emoji':
            g.font = '600 ' + size * 6 + 'px Geist, sans-serif'
            g.textBaseline = 'top'
            g.fillText(text, a.x, a.y)
            break
        case 'check':
        case 'cross':
            g.translate(a.x, a.y)
            g.scale(size, size)
            if (tool === 'check') {
                g.moveTo(-3, 0)
                g.lineTo(-1, 2)
                g.lineTo(3, -2)
            } else {
                g.moveTo(-3, -3)
                g.lineTo(3, 3)
                g.moveTo(-3, 3)
                g.lineTo(3, -3)
            }
            break
        default:
            if (tool === 'highlight') {
                g.globalAlpha *= 0.38
                g.lineWidth *= 5
            }
            g.moveTo(a.x, a.y)
            for (const p of points) g.lineTo(p.x, p.y)
            if (tool === 'arrow') {
                const angle = Math.atan2(b.y - a.y, b.x - a.x)
                for (const offset of [-0.5, 0.5]) {
                    g.moveTo(b.x, b.y)
                    g.lineTo(
                        b.x - size * 4 * Math.cos(angle + offset),
                        b.y - size * 4 * Math.sin(angle + offset)
                    )
                }
            }
    }
    g.stroke()
    g.restore()
}
