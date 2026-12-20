import { useRef, useState } from 'react'

import { useInView } from '@/core/hooks/use-in-view'

import { clamp, mix, paint, projector, shade, type Solid, type Vec } from './engine'
import { Downloads, GithubLink, items, SiteLink, type Item } from './info'
import { doraModel, kiekjeModel, plinth, skriuwModel, spoarBase, spoarModel } from './models'
import { useStage, type Frame } from './use-stage'

type Layer = {
    tech: string
    role: string
    anchor: Vec
    lift: number
}

type Kit = {
    model: (time: number) => Solid[]
    layers: readonly Layer[]
}

const spoarParts = [spoarBase()]

const kits: Record<string, Kit> = {
    skriuw: {
        model: skriuwModel,
        layers: [
            { tech: 'Tauri', role: 'desktop shell', anchor: [60, -40, 2], lift: 0 },
            { tech: 'SQLite', role: 'storage', anchor: [56, -38, 9], lift: 30 },
            { tech: 'React', role: 'interface', anchor: [56, -38, 16], lift: 66 },
            { tech: 'Rust', role: 'core', anchor: [40, -30, 88], lift: 78 }
        ]
    },
    dora: {
        model: doraModel,
        layers: [
            { tech: 'Rust', role: 'core', anchor: [32, -32, 14], lift: 0 },
            { tech: 'Tauri', role: 'desktop shell', anchor: [36, -28, 31], lift: 18 },
            { tech: 'Monaco', role: 'SQL editor', anchor: [94, -26, 53], lift: 46 },
            { tech: 'React', role: 'interface', anchor: [32, -32, 66], lift: 74 }
        ]
    },
    spoar: {
        model: (time) => [...spoarParts, ...spoarModel(time)],
        layers: [
            { tech: 'Postgres', role: 'storage', anchor: [70, -60, -4], lift: 0 },
            { tech: 'Hono', role: 'API', anchor: [66, -58, 3], lift: 34 },
            { tech: 'TypeScript', role: 'SDK', anchor: [60, -48, 50], lift: 62 }
        ]
    },
    kiekje: {
        model: kiekjeModel,
        layers: [
            { tech: 'Wayland', role: 'screen capture', anchor: [48, -24, 12], lift: 0 },
            { tech: 'Rust', role: 'core', anchor: [44, -20, 48], lift: 26 },
            { tech: 'GTK 4', role: 'interface', anchor: [40, -16, 76], lift: 58 }
        ]
    }
}

const floor = plinth()

type Props = {
    item: Item
    flip: boolean
}

function Kit({ item, flip }: Props) {
    const row = useRef<HTMLElement>(null)
    const canvas = useRef<HTMLCanvasElement>(null)
    const pose = useRef({ open: [0, 0, 0, 0], speed: [0, 0, 0, 0], yaw: 0.72, clock: 0 })
    const [closed, setClosed] = useState(false)
    const seen = useInView(row, { threshold: 0.45 })
    const open = seen && !closed
    const { model, layers } = kits[item.project.slug]

    function draw({ ctx, width, height, time, step, palette, pointer }: Frame) {
        const state = pose.current
        state.clock = open ? state.clock + step : 0
        layers.forEach((_, index) => {
            const order = layers.length - 1 - index
            const goal = open && state.clock > order * 0.09 ? 1 : 0
            const pull = (goal - state.open[index]) * 70 - state.speed[index] * 12
            state.speed[index] += pull * step
            state.open[index] += state.speed[index] * step
        })
        const aim = pointer?.inside ? 0.72 + ((pointer.x - width / 2) / width) * 1.1 : 0.72
        state.yaw = mix(state.yaw, aim, 1 - Math.exp(-step * 5))
        const scale = Math.min(width / 385, height / 252)
        const view = {
            yaw: state.yaw + Math.sin(time * 0.45) * 0.05,
            pitch: 0.52,
            scale,
            x: width * 0.35,
            y: height * 0.77
        }

        function liftOf(layer: number) {
            const own = layers[layer]
            return own
                ? own.lift * state.open[layer] +
                      Math.sin(time * 1.1 + layer) * 1.2 * clamp(state.open[layer])
                : 0
        }

        const base = item.project.slug === 'spoar' ? 10 : 0
        const solids = model(time)
        paint(
            {
                ctx,
                palette,
                view,
                floor,
                move: (solid) => (solid === floor ? [0, 0, 0] : [0, 0, liftOf(solid.layer) + base]),
                light: { at: [-150, 120, 320], reach: 420, power: 1.6, ambient: 0.1 }
            },
            [floor, ...solids]
        )

        const toScreen = projector(view)
        const font = getComputedStyle(ctx.canvas).fontFamily
        const column = width * 0.74
        let lowest = Infinity
        layers.forEach((layer, index) => {
            const shown = clamp(state.open[index] * 1.4 - 0.4)
            const part = solids.findLast((solid) => solid.layer === index)
            const follows =
                layer.tech === 'Monaco' || (item.project.slug === 'skriuw' && index === 3)
            const from =
                follows && part
                    ? index === 3
                        ? part.points[part.points.length - 1]
                        : ([part.max[0], part.min[1] + 2, part.max[2]] as const)
                    : layer.anchor
            const [x, y] = toScreen([from[0], from[1], from[2] + liftOf(index) + base])
            const line = Math.min(y, lowest - 38)
            lowest = line
            if (shown <= 0) return
            ctx.globalAlpha = shown
            ctx.strokeStyle = shade(palette, 0.42)
            ctx.fillStyle = shade(palette, 0.6, 1)
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(x, y)
            ctx.lineTo(mix(x, column - 14, shown), mix(y, line, shown))
            ctx.lineTo(mix(x, column - 4, shown), mix(y, line, shown))
            ctx.stroke()
            ctx.beginPath()
            ctx.arc(x, y, 2.4, 0, Math.PI * 2)
            ctx.fill()
            ctx.fillStyle = shade(palette, 0.96)
            ctx.font = `500 12px ${font}`
            ctx.fillText(layer.tech, column + 2, line + 1)
            ctx.fillStyle = shade(palette, 0.6)
            ctx.font = `400 10px ${font}`
            ctx.fillText(layer.role, column + 2, line + 15)
            ctx.globalAlpha = 1
        })
    }

    useStage(canvas, draw)

    return (
        <article
            className={`flex border-b border-(--color-border-subtle) max-sm:flex-col-reverse ${flip ? 'flex-row-reverse' : ''}`}
            ref={row}
        >
            <div className='flex w-[212px] shrink-0 flex-col justify-center px-6 py-6 max-sm:w-full max-sm:pt-0'>
                <h3 className='font-serif text-[28px]/9 font-light tracking-[-0.01em]'>
                    {item.project.title}
                </h3>
                <p className='mt-1 text-[13px]/5 text-pretty text-muted-foreground'>{item.line}</p>
                <p className='mt-4 text-xs text-muted-foreground'>
                    <Downloads item={item} />
                </p>
                <p className='mt-4 flex items-center gap-4 text-xs'>
                    <SiteLink project={item.project} />
                    <GithubLink project={item.project} />
                </p>
            </div>
            <button
                aria-expanded={open}
                aria-label={`${open ? 'Put together' : 'Take apart'} ${item.project.title}: ${layers.map((layer) => `${layer.tech}, ${layer.role}`).join('; ')}`}
                className='relative min-w-0 flex-1 cursor-pointer outline-none'
                onClick={() => setClosed((value) => !value)}
                type='button'
            >
                <canvas
                    aria-hidden='true'
                    className='block h-[350px] w-full font-mono'
                    ref={canvas}
                />
            </button>
        </article>
    )
}

export function Exploded() {
    return (
        <div>
            {items.map((item, index) => (
                <Kit flip={index % 2 === 1} item={item} key={item.project.slug} />
            ))}
        </div>
    )
}
