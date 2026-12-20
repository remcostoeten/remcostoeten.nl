'use client'

import { useEffect, useRef, useState } from 'react'

const RAMP = ' .,-~:;=!*#$@'
const CELL_W = 7
const CELL_H = 12
const HOLD_MS = 5200
const SWAP_MS = 650

type Part = 'body' | 'hot' | 'spin' | 'orbit'

type Mesh = {
    name: string
    line: string
    points: Float32Array
    parts: Uint8Array
}

const PART: Record<Part, number> = { body: 0, hot: 1, spin: 2, orbit: 3 }

type Builder = {
    push: (p: number[], n: number[], part: Part) => void
    done: (name: string, line: string) => Mesh
}

function builder(): Builder {
    const points: number[] = []
    const parts: number[] = []
    return {
        push(p, n, part) {
            const length = Math.hypot(n[0], n[1], n[2]) || 1
            points.push(p[0], p[1], p[2], n[0] / length, n[1] / length, n[2] / length)
            parts.push(PART[part])
        },
        done(name, line) {
            return { name, line, points: Float32Array.from(points), parts: Uint8Array.from(parts) }
        }
    }
}

function torus(b: Builder, R: number, r: number, part: Part, z = 0, steps = 140) {
    for (let i = 0; i < steps; i += 1) {
        const u = (i / steps) * Math.PI * 2
        for (let j = 0; j < 22; j += 1) {
            const v = (j / 22) * Math.PI * 2
            const nx = Math.cos(u) * Math.cos(v)
            const ny = Math.sin(u) * Math.cos(v)
            const nz = Math.sin(v)
            b.push(
                [Math.cos(u) * R + nx * r, Math.sin(u) * R + ny * r, z + nz * r],
                [nx, ny, nz],
                part
            )
        }
    }
}

function box(
    b: Builder,
    sx: number,
    sy: number,
    sz: number,
    part: Part,
    center = [0, 0, 0],
    top?: Part
) {
    const density = 34
    const faces: [number, number][] = [
        [0, 1],
        [0, -1],
        [1, 1],
        [1, -1],
        [2, 1],
        [2, -1]
    ]
    const size = [sx, sy, sz]
    for (const [axis, sign] of faces) {
        const a = (axis + 1) % 3
        const c = (axis + 2) % 3
        const na = Math.max(4, Math.round(size[a] * density))
        const nc = Math.max(4, Math.round(size[c] * density))
        for (let i = 0; i <= na; i += 1) {
            for (let j = 0; j <= nc; j += 1) {
                const p = [0, 0, 0]
                p[axis] = (sign * size[axis]) / 2
                p[a] = (i / na - 0.5) * size[a]
                p[c] = (j / nc - 0.5) * size[c]
                const n = [0, 0, 0]
                n[axis] = sign
                const face = top && axis === 2 && sign === -1 ? top : part
                b.push([p[0] + center[0], p[1] + center[1], p[2] + center[2]], n, face)
            }
        }
    }
}

function sphere(b: Builder, r: number, center: number[], part: Part, steps = 26) {
    for (let i = 0; i <= steps; i += 1) {
        const phi = (i / steps) * Math.PI
        for (let j = 0; j < steps * 2; j += 1) {
            const theta = (j / (steps * 2)) * Math.PI * 2
            const n = [
                Math.sin(phi) * Math.cos(theta),
                Math.sin(phi) * Math.sin(theta),
                Math.cos(phi)
            ]
            b.push([center[0] + n[0] * r, center[1] + n[1] * r, center[2] + n[2] * r], n, part)
        }
    }
}

function fan() {
    const b = builder()
    torus(b, 1.05, 0.1, 'body', 0, 200)
    for (let blade = 0; blade < 7; blade += 1) {
        const base = (blade / 7) * Math.PI * 2
        for (let s = 0; s <= 30; s += 1) {
            const radius = 0.2 + (s / 30) * 0.78
            for (let t = 0; t <= 14; t += 1) {
                const k = t / 14 - 0.5
                const angle = base + k * 0.62 + radius * 0.35
                const z = k * 0.22
                b.push(
                    [Math.cos(angle) * radius, Math.sin(angle) * radius, z],
                    [Math.sin(angle) * 0.4, -Math.cos(angle) * 0.4, -1],
                    'spin'
                )
            }
        }
    }
    for (let i = 0; i < 40; i += 1) {
        for (let j = 0; j < 12; j += 1) {
            const u = (i / 40) * Math.PI * 2
            const r = (j / 12) * 0.2
            b.push([Math.cos(u) * r, Math.sin(u) * r, -0.08], [0, 0, -1], 'hot')
        }
    }
    return b.done('waaier', 'fan daemon, curves per header, gpu floor 50%')
}

function keycap() {
    const b = builder()
    box(b, 1.5, 1.5, 0.5, 'body', [0, 0, 0.1])
    const steps = 40
    for (let i = 0; i <= steps; i += 1) {
        for (let j = 0; j <= steps; j += 1) {
            const x = (i / steps - 0.5) * 1.1
            const y = (j / steps - 0.5) * 1.1
            const dish = (x * x + y * y) * 0.12
            b.push([x, y, -0.32 + dish], [-x * 0.25, -y * 0.25, -1], 'hot')
        }
    }
    return b.done('kearn', 'keybinds, devices and the zoom65 that sent meta')
}

function phone() {
    const b = builder()
    box(b, 1, 2, 0.12, 'body', [0, 0, 0], 'body')
    box(b, 0.84, 1.8, 0.02, 'body', [0, 0, -0.07])
    torus(b, 0.13, 0.04, 'hot', -0.12 + 0.24, 60)
    for (let i = 0; i < 40; i += 1) {
        for (let j = 0; j < 8; j += 1) {
            const u = (i / 40) * Math.PI * 2
            const r = (j / 8) * 0.1
            b.push([Math.cos(u) * r + 0.28, Math.sin(u) * r - 0.72, 0.1], [0, 0, 1], 'hot')
        }
    }
    return b.done('phonedrop', 'iphone as a webcam, webrtc into v4l2, 26 MB idle')
}

function monitor() {
    const b = builder()
    box(b, 2.3, 1.35, 0.1, 'body', [0, -0.2, 0])
    box(b, 0.14, 0.6, 0.14, 'body', [0, 0.72, 0.18])
    box(b, 0.9, 0.08, 0.5, 'body', [0, 1.04, 0.18])
    const corners = [
        [-0.55, -0.6],
        [0.6, -0.6],
        [0.6, 0.1],
        [-0.55, 0.1]
    ]
    for (let edge = 0; edge < 4; edge += 1) {
        const [x1, y1] = corners[edge]
        const [x2, y2] = corners[(edge + 1) % 4]
        for (let i = 0; i <= 60; i += 1) {
            if (i % 10 > 6) continue
            const t = i / 60
            sphere(b, 0.025, [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, -0.35], 'hot', 4)
        }
    }
    return b.done('kiekje', 'freeze the screen, pick the part you want')
}

function agents() {
    const b = builder()
    box(b, 0.62, 0.62, 0.62, 'body', [0, 0, 0], 'hot')
    for (let agent = 0; agent < 7; agent += 1) {
        const angle = (agent / 7) * Math.PI * 2
        sphere(b, 0.13, [Math.cos(angle) * 1.15, Math.sin(angle) * 1.15, 0], 'orbit', 14)
    }
    torus(b, 1.15, 0.012, 'orbit', 0, 240)
    return b.done('epicctl', 'a milestone handed to agents, in waves')
}

/**
 * @name Ascii
 * @description Hero variant: the post's tools as 3D objects rendered in characters, turning with the pointer and cycling one by one.
 * @example <Ascii />
 */
export function Ascii() {
    const ref = useRef<HTMLCanvasElement>(null)
    const meshes = useRef<Mesh[]>([])
    const [index, setIndex] = useState(0)
    const chosen = useRef({ index: 0, at: 0 })

    function pick(next: number) {
        chosen.current = { index: next, at: performance.now() }
        setIndex(next)
    }

    useEffect(() => {
        const canvas = ref.current
        const context = canvas?.getContext('2d')
        if (!canvas || !context) return
        const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
        if (meshes.current.length === 0)
            meshes.current = [fan(), keycap(), monitor(), phone(), agents()]

        let width = 0
        let height = 0
        let columns = 0
        let rows = 0
        let depth = new Float32Array(0)
        let glyph = new Uint8Array(0)
        let tone = new Uint8Array(0)
        let frame = 0
        let last = 0
        let shown = chosen.current.index
        let swapStart = -Infinity
        let visible = true
        let colors = { ink: '', dim: '', hot: '' }
        const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
        const font = `11px ${getComputedStyle(canvas).fontFamily}`
        let lastChoice = chosen.current.at
        let cycleFrom = performance.now()

        function resize() {
            const rect = canvas!.getBoundingClientRect()
            const ratio = Math.min(2, devicePixelRatio || 1)
            width = rect.width
            height = rect.height
            canvas!.width = Math.round(width * ratio)
            canvas!.height = Math.round(height * ratio)
            context!.setTransform(ratio, 0, 0, ratio, 0, 0)
            columns = Math.ceil(width / CELL_W)
            rows = Math.ceil(height / CELL_H)
            depth = new Float32Array(columns * rows)
            glyph = new Uint8Array(columns * rows)
            tone = new Uint8Array(columns * rows)
        }

        function paint() {
            const dark = document.documentElement.classList.contains('dark')
            const style = getComputedStyle(canvas!)
            colors = {
                ink: style.color,
                dim: style.getPropertyValue('--muted-foreground').trim() || style.color,
                hot: dark ? '#f0883e' : '#d9621c'
            }
        }

        function render(now: number) {
            if (chosen.current.at !== lastChoice) {
                lastChoice = chosen.current.at
                cycleFrom = now
                swapStart = now
            } else if (!calm && now - cycleFrom > HOLD_MS) {
                cycleFrom = now
                swapStart = now
                chosen.current.index = (chosen.current.index + 1) % meshes.current.length
                setIndex(chosen.current.index)
            }
            const swap = Math.min(1, (now - swapStart) / SWAP_MS)
            if (swap >= 0.5) shown = chosen.current.index
            const noise = swap < 1 ? 1 - Math.abs(swap - 0.5) * 2 : 0

            pointer.x += (pointer.tx - pointer.x) * 0.08
            pointer.y += (pointer.ty - pointer.y) * 0.08
            const time = calm ? 0 : now / 1000
            const yaw = time * 0.55 + pointer.x * 1.3
            const pitch = -0.5 + pointer.y * 0.6 + Math.sin(time * 0.4) * 0.12
            const spin = time * 4.2
            const orbit = time * 0.9
            const cy = Math.cos(yaw)
            const sy = Math.sin(yaw)
            const cp = Math.cos(pitch)
            const sp = Math.sin(pitch)
            const cs = Math.cos(spin)
            const ss = Math.sin(spin)
            const co = Math.cos(orbit)
            const so = Math.sin(orbit)
            const narrow = width < 640
            const centerX = width * (narrow ? 0.5 : 0.66)
            const centerY = height * (narrow ? 0.3 : 0.34)
            const scale = Math.min(width * (narrow ? 0.3 : 0.2), height * 0.25)
            const light = [-0.45, -0.55, -0.7]

            depth.fill(0)
            glyph.fill(0)
            const mesh = meshes.current[shown]
            const { points, parts } = mesh
            for (let index = 0; index < parts.length; index += 1) {
                const o = index * 6
                let x = points[o]
                let y = points[o + 1]
                let z = points[o + 2]
                let nx = points[o + 3]
                let ny = points[o + 4]
                let nz = points[o + 5]
                const part = parts[index]
                if (part === 2 || part === 3) {
                    const c = part === 2 ? cs : co
                    const s = part === 2 ? ss : so
                    const rx = x * c - y * s
                    y = x * s + y * c
                    x = rx
                    const rnx = nx * c - ny * s
                    ny = nx * s + ny * c
                    nx = rnx
                }
                const x1 = x * cy + z * sy
                const z1 = -x * sy + z * cy
                const y1 = y * cp - z1 * sp
                const z2 = y * sp + z1 * cp
                const nx1 = nx * cy + nz * sy
                const nz1 = -nx * sy + nz * cy
                const ny1 = ny * cp - nz1 * sp
                const nz2 = ny * sp + nz1 * cp
                const perspective = 3.4 / (3.4 + z2)
                const column = Math.round((centerX + x1 * scale * perspective) / CELL_W)
                const row = Math.round((centerY + y1 * scale * perspective) / CELL_H)
                if (column < 0 || column >= columns || row < 0 || row >= rows) continue
                const cell = row * columns + column
                const closeness = 1 / (z2 + 4)
                if (closeness <= depth[cell]) continue
                depth[cell] = closeness
                const facing = nx1 * light[0] + ny1 * light[1] + nz2 * light[2]
                const lum = Math.max(0.08, Math.min(1, facing * 0.9 + 0.15))
                glyph[cell] = 1 + Math.floor(lum * (RAMP.length - 2))
                tone[cell] = part === 1 ? 2 : lum > 0.62 ? 1 : 0
            }

            context!.clearRect(0, 0, width, height)
            context!.font = font
            context!.textBaseline = 'top'
            const buckets: [string, number][] = [
                [colors.dim, 0],
                [colors.ink, 1],
                [colors.hot, 2]
            ]
            for (const [color, wanted] of buckets) {
                context!.fillStyle = color
                for (let cell = 0; cell < glyph.length; cell += 1) {
                    if (!glyph[cell] || tone[cell] !== wanted) continue
                    let char = RAMP[glyph[cell]]
                    if (noise > 0 && Math.random() < noise * 0.85) {
                        char = RAMP[1 + Math.floor(Math.random() * (RAMP.length - 1))]
                    }
                    context!.fillText(
                        char,
                        (cell % columns) * CELL_W,
                        Math.floor(cell / columns) * CELL_H
                    )
                }
            }
        }

        function tick(now: number) {
            if (now - last > 33) {
                last = now
                render(now)
            }
            frame = requestAnimationFrame(tick)
        }

        function move(event: PointerEvent) {
            const rect = canvas!.getBoundingClientRect()
            pointer.tx = ((event.clientX - rect.left) / rect.width - 0.5) * 2
            pointer.ty = ((event.clientY - rect.top) / rect.height - 0.5) * 2
        }

        function leave() {
            pointer.tx = 0
            pointer.ty = 0
        }

        resize()
        paint()
        const sizes = new ResizeObserver(() => {
            resize()
            render(performance.now())
        })
        sizes.observe(canvas)
        const themes = new MutationObserver(paint)
        themes.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
        const views = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting
            cancelAnimationFrame(frame)
            if (visible && !calm) frame = requestAnimationFrame(tick)
            else render(performance.now())
        })
        views.observe(canvas)
        const surface = canvas.parentElement ?? canvas
        surface.addEventListener('pointermove', move)
        surface.addEventListener('pointerleave', leave)

        return () => {
            cancelAnimationFrame(frame)
            sizes.disconnect()
            themes.disconnect()
            views.disconnect()
            surface.removeEventListener('pointermove', move)
            surface.removeEventListener('pointerleave', leave)
        }
    }, [])

    const names = ['waaier', 'kearn', 'kiekje', 'phonedrop', 'epicctl']
    const lines = [
        'fan daemon, curves per header, gpu floor 50%',
        'keybinds, devices and the zoom65 that sent meta',
        'freeze the screen, pick the part you want',
        'iphone as a webcam, webrtc into v4l2, 26 MB idle',
        'a milestone handed to agents, in waves'
    ]

    return (
        <div className='psx absolute inset-0'>
            <canvas
                aria-hidden='true'
                className='absolute inset-0 size-full font-mono text-foreground'
                ref={ref}
            />
            <div className='absolute top-2 left-6 max-w-[16rem] font-mono text-[11px]/5 text-muted-foreground max-sm:hidden'>
                <p className='tabular-nums'>
                    <span className='text-(--hot)'>{String(index + 1).padStart(2, '0')}</span> / 05,
                    users: 1
                </p>
                <p className='mt-3 font-reckless text-[28px]/8 font-light tracking-[-0.01em] text-foreground'>
                    {names[index]}
                </p>
                <p className='mt-1 text-pretty'>{lines[index]}</p>
                <div className='mt-4 flex gap-1'>
                    {names.map((name, item) => (
                        <button
                            aria-label={`Show ${name}`}
                            className='group relative h-5 w-7 cursor-pointer'
                            key={name}
                            onClick={() => pick(item)}
                            type='button'
                        >
                            <span
                                className={`absolute inset-x-0 top-1/2 h-px transition-colors duration-150 ${item === index ? 'bg-(--hot)' : 'bg-muted-foreground/40 group-hover:bg-foreground'}`}
                            />
                        </button>
                    ))}
                </div>
            </div>
        </div>
    )
}
