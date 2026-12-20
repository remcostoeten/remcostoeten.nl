'use client'

import { useEffect, useRef, useState } from 'react'

const RAMP = ' .,:;-=+*#%@'
const CELL_W = 6
const CELL_H = 11
const HOLD_MS = 6000
const SWAP_MS = 700
const FOCAL = 4.2
const BOUND = 1.8

let mat = 0

function outer3(a: number, b: number, c: number) {
    const x = Math.max(a, 0)
    const y = Math.max(b, 0)
    const z = Math.max(c, 0)
    return Math.sqrt(x * x + y * y + z * z) + Math.min(Math.max(a, b, c), 0)
}

function outer2(a: number, b: number) {
    const x = Math.max(a, 0)
    const y = Math.max(b, 0)
    return Math.sqrt(x * x + y * y) + Math.min(Math.max(a, b), 0)
}

function roundBox(x: number, y: number, z: number, bx: number, by: number, bz: number, r: number) {
    return outer3(Math.abs(x) - bx + r, Math.abs(y) - by + r, Math.abs(z) - bz + r) - r
}

function cylinder(x: number, y: number, z: number, r: number, h: number) {
    return outer2(Math.sqrt(x * x + y * y) - r, Math.abs(z) - h)
}

function torus(x: number, y: number, z: number, big: number, small: number) {
    const q = Math.sqrt(x * x + y * y) - big
    return Math.sqrt(q * q + z * z) - small
}

function sphere(x: number, y: number, z: number, r: number) {
    return Math.sqrt(x * x + y * y + z * z) - r
}

function frame(x: number, y: number, z: number, bx: number, by: number, bz: number, e: number) {
    const px = Math.abs(x) - bx
    const py = Math.abs(y) - by
    const pz = Math.abs(z) - bz
    const qx = Math.abs(px + e) - e
    const qy = Math.abs(py + e) - e
    const qz = Math.abs(pz + e) - e
    return Math.min(outer3(px, qy, qz), outer3(qx, py, qz), outer3(qx, qy, pz))
}

function fan(x: number, y: number, z: number, t: number) {
    const housing = Math.max(
        roundBox(x, y, z, 1.12, 1.12, 0.14, 0.1),
        -cylinder(x, y, z, 1.0, 0.3),
        -cylinder(Math.abs(x) - 0.92, Math.abs(y) - 0.92, z, 0.06, 0.3)
    )
    const hub = cylinder(x, y, z, 0.3, 0.13)
    const radius = Math.sqrt(x * x + y * y)
    const sector = (Math.PI * 2) / 7
    let angle = Math.atan2(y, x) - t * 3.2
    angle = (((angle % sector) + sector) % sector) - sector / 2
    const bx = Math.cos(angle) * radius
    const by = Math.sin(angle) * radius
    const pitch = 0.55
    const ty = by * Math.cos(pitch) - z * Math.sin(pitch) - (bx - 0.3) * (bx - 0.3) * 0.35
    const tz = by * Math.sin(pitch) + z * Math.cos(pitch)
    const blade =
        Math.max(roundBox(bx - 0.62, ty, tz, 0.36, 0.17, 0.012, 0.008), radius - 0.97) * 0.8
    const body = Math.min(housing, blade)
    mat = hub < body ? 1 : 0
    return Math.min(body, hub)
}

function cap(x: number, y: number, z: number) {
    const taper = 1 + Math.max(0, 0.3 - z) * 0.32
    const shell = roundBox(x * taper, y * taper, z, 0.5, 0.5, 0.3, 0.1) / taper
    return Math.max(shell, -sphere(x, y, z + 2.15, 1.92))
}

function keys(x: number, y: number, z: number) {
    const meta = cap(x + 0.66, y, z)
    const alt = cap(x - 0.66, y, z)
    const shaft = roundBox(x + 0.04, y + 0.74, z + 0.1, 0.18, 0.025, 0.025, 0.02)
    const head = Math.max(
        roundBox(x - 0.12, y + 0.74, z + 0.1, 0.09, 0.09, 0.025, 0.02),
        Math.abs(y + 0.74) - (0.21 - x)
    )
    const sign = Math.min(shaft, head)
    mat = alt < meta || sign < meta ? 1 : 0
    return Math.min(meta, alt, sign)
}

function monitor(x: number, y: number, z: number) {
    let body = roundBox(x, y + 0.22, z, 1.32, 0.8, 0.05, 0.04)
    body = Math.max(body, -roundBox(x, y + 0.26, z + 0.07, 1.22, 0.7, 0.04, 0.01))
    const back = roundBox(x, y + 0.15, z - 0.12, 0.6, 0.42, 0.09, 0.07)
    const stand = roundBox(x, y - 0.86, z - 0.14, 0.08, 0.3, 0.05, 0.03)
    const foot = roundBox(x, y - 1.16, z - 0.14, 0.52, 0.03, 0.32, 0.025)
    const solid = Math.min(body, back, stand, foot)
    const select = frame(x - 0.18, y + 0.32, z + 0.22, 0.62, 0.34, 0.03, 0.055)
    const handles = roundBox(
        Math.abs(x - 0.18) - 0.62,
        Math.abs(y + 0.32) - 0.34,
        z + 0.22,
        0.09,
        0.09,
        0.04,
        0.01
    )
    const lit = Math.min(select, handles)
    mat = lit < solid ? 1 : 0
    return Math.min(solid, lit)
}

function phone(x: number, y: number, z: number) {
    const plate = outer2(Math.abs(x) - 0.36, Math.abs(y) - 0.92) - 0.2
    let body = outer2(plate + 0.03, Math.abs(z) - 0.03) - 0.03
    body = Math.max(body, -roundBox(x, y, z + 0.075, 0.5, 1.06, 0.02, 0.12))
    const island = roundBox(x - 0.26, y + 0.78, z - 0.08, 0.22, 0.22, 0.03, 0.08)
    const lensA = cylinder(x - 0.34, y + 0.86, z - 0.11, 0.075, 0.035)
    const lensB = cylinder(x - 0.18, y + 0.7, z - 0.11, 0.075, 0.035)
    const solid = Math.min(body, island)
    const lit = Math.min(lensA, lensB)
    mat = lit < solid ? 1 : 0
    return Math.min(solid, lit)
}

function agents(x: number, y: number, z: number, t: number) {
    const tilt = 1.1
    const c = Math.cos(tilt)
    const s = Math.sin(tilt)
    const oy = y * c + z * s
    const oz = -y * s + z * c
    const core = roundBox(x, y, z, 0.38, 0.38, 0.38, 0.1)
    const ring = torus(x, oy, oz, 1.15, 0.035)
    let orbiters = 10
    for (let item = 0; item < 6; item += 1) {
        const angle = (item / 6) * Math.PI * 2 + t * 0.7
        orbiters = Math.min(
            orbiters,
            sphere(x - Math.cos(angle) * 1.15, oy - Math.sin(angle) * 1.15, oz, 0.2)
        )
    }
    const body = Math.min(ring, orbiters)
    mat = core < body ? 1 : 0
    return Math.min(body, core)
}

type Scene = {
    name: string
    line: string
    sdf: (x: number, y: number, z: number, t: number) => number
    turn: 'spin' | 'sway'
    pitch: number
}

const scenes: Scene[] = [
    {
        name: 'waaier',
        line: 'fan daemon, curves per header, gpu floor 50%',
        sdf: fan,
        turn: 'sway',
        pitch: -0.35
    },
    {
        name: 'kearn',
        line: 'keybinds, devices and the zoom65 that sent meta',
        sdf: keys,
        turn: 'sway',
        pitch: -0.75
    },
    {
        name: 'kiekje',
        line: 'freeze the screen, pick the part you want',
        sdf: monitor,
        turn: 'sway',
        pitch: -0.15
    },
    {
        name: 'phonedrop',
        line: 'iphone as a webcam, webrtc into v4l2, 26 MB idle',
        sdf: phone,
        turn: 'spin',
        pitch: -0.2
    },
    {
        name: 'epicctl',
        line: 'a milestone handed to agents, in waves',
        sdf: agents,
        turn: 'spin',
        pitch: -0.3
    }
]

/**
 * @name Ascii
 * @description Hero variant: the post's tools raymarched as 3D objects into characters, turning with the pointer and cycling one by one.
 * @example <Ascii />
 */
export function Ascii() {
    const ref = useRef<HTMLCanvasElement>(null)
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

        let width = 0
        let height = 0
        let columns = 0
        let rows = 0
        let glyph = new Uint8Array(0)
        let tone = new Uint8Array(0)
        let frame = 0
        let last = 0
        let shown = chosen.current.index
        let swapStart = -Infinity
        let colors = { ink: '', dim: '', hot: '' }
        let lastChoice = chosen.current.at
        let cycleFrom = performance.now()
        const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
        const font = `10px ${getComputedStyle(canvas).fontFamily}`
        const origin = [0, 0, 0]
        const dir = [0, 0, 0]
        const light = [0, 0, 0]
        const rotation = { cy: 1, sy: 0, cp: 1, sp: 0 }

        function toObject(vx: number, vy: number, vz: number, out: number[]) {
            const y1 = vy * rotation.cp - vz * rotation.sp
            const z1 = vy * rotation.sp + vz * rotation.cp
            out[0] = vx * rotation.cy + z1 * rotation.sy
            out[1] = y1
            out[2] = -vx * rotation.sy + z1 * rotation.cy
        }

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
                chosen.current.index = (chosen.current.index + 1) % scenes.length
                setIndex(chosen.current.index)
            }
            const swap = Math.min(1, (now - swapStart) / SWAP_MS)
            if (swap >= 0.5) shown = chosen.current.index
            const noise = swap < 1 ? 1 - Math.abs(swap - 0.5) * 2 : 0

            pointer.x += (pointer.tx - pointer.x) * 0.08
            pointer.y += (pointer.ty - pointer.y) * 0.08
            const scene = scenes[shown]
            const time = calm ? 0 : now / 1000
            const yaw =
                (scene.turn === 'spin' ? time * 0.7 : Math.sin(time * 0.6) * 0.65) + pointer.x * 0.9
            const pitch = scene.pitch + pointer.y * 0.5 + Math.sin(time * 0.45) * 0.08
            rotation.cy = Math.cos(-yaw)
            rotation.sy = Math.sin(-yaw)
            rotation.cp = Math.cos(-pitch)
            rotation.sp = Math.sin(-pitch)

            const narrow = width < 640
            const centerX = width * (narrow ? 0.5 : 0.64)
            const centerY = height * (narrow ? 0.3 : 0.33)
            const scale = Math.min(width * (narrow ? 0.3 : 0.21), height * 0.22)
            toObject(-0.5, -0.75, -0.6, light)
            const lightLength = Math.hypot(light[0], light[1], light[2])
            light[0] /= lightLength
            light[1] /= lightLength
            light[2] /= lightLength
            toObject(0, 0, -FOCAL, origin)

            glyph.fill(0)
            const reach = BOUND * scale
            const firstColumn = Math.max(0, Math.floor((centerX - reach) / CELL_W))
            const lastColumn = Math.min(columns - 1, Math.ceil((centerX + reach) / CELL_W))
            const firstRow = Math.max(0, Math.floor((centerY - reach) / CELL_H))
            const lastRow = Math.min(rows - 1, Math.ceil((centerY + reach) / CELL_H))
            const sdf = scene.sdf
            const c = FOCAL * FOCAL - BOUND * BOUND

            for (let row = firstRow; row <= lastRow; row += 1) {
                for (let column = firstColumn; column <= lastColumn; column += 1) {
                    const u = (column * CELL_W + CELL_W / 2 - centerX) / scale
                    const v = (row * CELL_H + CELL_H / 2 - centerY) / scale
                    const length = Math.hypot(u, v, FOCAL)
                    toObject(u / length, v / length, FOCAL / length, dir)
                    const b = origin[0] * dir[0] + origin[1] * dir[1] + origin[2] * dir[2]
                    const h = b * b - c
                    if (h < 0) continue
                    let distance = Math.max(0, -b - Math.sqrt(h))
                    const far = -b + Math.sqrt(h)
                    let hit = false
                    let px = 0
                    let py = 0
                    let pz = 0
                    for (let step = 0; step < 70; step += 1) {
                        px = origin[0] + dir[0] * distance
                        py = origin[1] + dir[1] * distance
                        pz = origin[2] + dir[2] * distance
                        const d = sdf(px, py, pz, time)
                        if (d < 0.0015 * distance) {
                            hit = true
                            break
                        }
                        distance += d * 0.9
                        if (distance > far) break
                    }
                    if (!hit) continue
                    sdf(px, py, pz, time)
                    const material = mat
                    const e = 0.0025
                    const k1 = sdf(px + e, py - e, pz - e, time)
                    const k2 = sdf(px - e, py - e, pz + e, time)
                    const k3 = sdf(px - e, py + e, pz - e, time)
                    const k4 = sdf(px + e, py + e, pz + e, time)
                    let nx = k1 - k2 - k3 + k4
                    let ny = -k1 - k2 + k3 + k4
                    let nz = -k1 + k2 - k3 + k4
                    const nl = Math.hypot(nx, ny, nz) || 1
                    nx /= nl
                    ny /= nl
                    nz /= nl
                    const lit = nx * light[0] + ny * light[1] + nz * light[2]
                    const diffuse = Math.max(0, lit)
                    const facing = Math.max(0, -(nx * dir[0] + ny * dir[1] + nz * dir[2]))
                    const rx = 2 * lit * nx - light[0]
                    const ry = 2 * lit * ny - light[1]
                    const rz = 2 * lit * nz - light[2]
                    const specular = Math.max(0, -(rx * dir[0] + ry * dir[1] + rz * dir[2])) ** 18
                    const rim = (1 - facing) ** 3 * 0.25
                    const lum = Math.min(1, 0.07 + diffuse * 0.78 + specular * 0.55 + rim)
                    const cell = row * columns + column
                    glyph[cell] = 1 + Math.round(lum * (RAMP.length - 2))
                    tone[cell] = material === 1 ? 2 : lum > 0.5 ? 1 : 0
                }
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
                for (let row = firstRow; row <= lastRow; row += 1) {
                    for (let column = firstColumn; column <= lastColumn; column += 1) {
                        const cell = row * columns + column
                        if (!glyph[cell] || tone[cell] !== wanted) continue
                        let char = RAMP[glyph[cell]]
                        if (noise > 0 && Math.random() < noise * 0.9) {
                            char = RAMP[1 + Math.floor(Math.random() * (RAMP.length - 1))]
                        }
                        context!.fillText(char, column * CELL_W, row * CELL_H)
                    }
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
            cancelAnimationFrame(frame)
            if (entry.isIntersecting && !calm) frame = requestAnimationFrame(tick)
            else render(performance.now())
        })
        views.observe(canvas)
        const surface = canvas.parentElement ?? document.body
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

    return (
        <div className='psx absolute inset-0'>
            <canvas
                aria-hidden='true'
                className='absolute inset-0 size-full font-mono text-foreground'
                ref={ref}
            />
            <div className='absolute top-2 left-6 max-w-[15rem] font-mono text-[11px]/5 text-muted-foreground max-sm:hidden'>
                <p className='tabular-nums'>
                    <span className='text-(--hot)'>{String(index + 1).padStart(2, '0')}</span> / 05,
                    users: 1
                </p>
                <p className='mt-3 font-reckless text-[28px]/8 font-light tracking-[-0.01em] text-foreground'>
                    {scenes[index].name}
                </p>
                <p className='mt-1 text-pretty'>{scenes[index].line}</p>
                <div className='mt-4 flex gap-1'>
                    {scenes.map((scene, item) => (
                        <button
                            aria-label={`Show ${scene.name}`}
                            className='group relative h-5 w-7 cursor-pointer'
                            key={scene.name}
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
