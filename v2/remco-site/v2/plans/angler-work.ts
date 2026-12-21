const PX_WIDTH = Number(process.argv[2] ?? 716)
const PX_RATIO = Number(process.argv[3] ?? 1)
const HZ = Number(process.argv[4] ?? 144)
const G: any = globalThis
let paths = 0
const surfaces: any[] = []

G.Path2D = class {
    constructor() {
        paths++
    }
    moveTo() {}
    lineTo() {}
    closePath() {}
    quadraticCurveTo() {}
    bezierCurveTo() {}
    ellipse() {}
    arc() {}
    addPath() {}
}

function canvas() {
    const node: any = {
        width: 1600,
        height: 1000,
        clientWidth: PX_WIDTH,
        calls: {},
        addEventListener() {},
        matches: () => false,
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 500 })
    }
    const ctx: any = new Proxy({ globalAlpha: 1, canvas: node } as any, {
        get(target, key: string) {
            if (key in target) return target[key]
            return (...args: any[]) => {
                node.calls[key] = (node.calls[key] ?? 0) + 1
                if (key === 'createImageData')
                    return { data: new Uint8ClampedArray(args[0] * args[1] * 4) }
                if (key === 'createRadialGradient') return { addColorStop() {} }
            }
        },
        set(target, key, value) {
            target[key] = value
            return true
        }
    })
    node.getContext = () => ctx
    surfaces.push(node)
    return node
}

G.document = { createElement: canvas, addEventListener() {}, hidden: false }
G.window = G
G.addEventListener = () => {}
G.devicePixelRatio = PX_RATIO
let show: any
let tick: any
G.IntersectionObserver = class {
    constructor(callback: any) {
        show = callback
    }
    observe() {}
    disconnect() {}
}
G.requestAnimationFrame = (callback: any) => {
    tick = callback
    return 1
}
G.cancelAnimationFrame = () => {}

const { mountAngler } = await import('../src/core/components/status/angler/motion')
const art = canvas()
await mountAngler(art, 'monospace')
const stored = surfaces.reduce((sum, node) => sum + node.width * node.height, 0)
console.log(`canvas memory ${((stored * 4) / 1e6).toFixed(1)} MB, art ${art.width}x${art.height}`)

show([{ isIntersecting: true }])
let now = 1000
tick(now)
for (const key in art.calls) delete art.calls[key]
paths = 0
const steps = HZ * 4
for (let i = 0; i < steps; i++) {
    now += 1000 / HZ
    tick(now)
}
const painted = art.calls.clearRect ?? 0
console.log(`paints per second at ${HZ} Hz: ${painted / 4}`)
for (const key of ['stroke', 'fill', 'lineTo', 'drawImage', 'createRadialGradient'])
    console.log(`${key} per paint: ${((art.calls[key] ?? 0) / painted).toFixed(0)}`)
console.log(`new Path2D per paint: ${(paths / painted).toFixed(0)}`)

export {}
