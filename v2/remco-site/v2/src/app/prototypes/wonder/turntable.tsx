import { useRef, type KeyboardEvent, type PointerEvent } from 'react'

import { Pulse } from '../objects/pulse'
import { add, clamp, mix, paint, times, type Solid, type Vec } from './engine'
import { Downloads, GithubLink, items, SiteLink, type Item } from './info'
import { doraModel, kiekjeModel, plinth, skriuwModel, spoarModel } from './models'
import { useStage, type Frame } from './use-stage'

const models: Record<string, (time: number) => Solid[]> = {
    skriuw: skriuwModel,
    dora: doraModel,
    spoar: spoarModel,
    kiekje: kiekjeModel
}

const floor = plinth()
const HOME = Math.PI / 4

type Props = {
    item: Item
    index: number
}

function Table({ item, index }: Props) {
    const canvas = useRef<HTMLCanvasElement>(null)
    const pose = useRef({
        yaw: HOME,
        pitch: 0.6,
        spin: 0,
        drag: false,
        x: 0,
        y: 0,
        lx: -0.7,
        ly: -0.4,
        intro: 0
    })
    const model = models[item.project.slug]

    function draw({ ctx, width, height, time, step, palette, pointer }: Frame) {
        const state = pose.current
        if (!state.drag) {
            state.yaw += state.spin * step
            state.spin *= Math.exp(-step * 2.2)
        }
        state.intro = Math.min(1, state.intro + step / 1.1)
        const settle = (1 - state.intro) ** 3
        const aimX = pointer ? clamp((pointer.x - width / 2) / width, -1.6, 1.6) : -0.7
        const aimY = pointer ? clamp((pointer.y - height / 2) / height, -1.4, 1.4) : -0.4
        const follow = 1 - Math.exp(-step * 7)
        state.lx = mix(state.lx, aimX, follow)
        state.ly = mix(state.ly, aimY, follow)
        const yaw = state.yaw + Math.sin(time * 0.5 + index * 1.7) * 0.09 - settle * 1.5
        const right: Vec = [Math.cos(yaw), -Math.sin(yaw), 0]
        const near: Vec = [Math.sin(yaw), Math.cos(yaw), 0]
        const view = {
            yaw,
            pitch: state.pitch,
            scale: width / 272,
            x: width / 2,
            y: height * 0.605
        }
        paint(
            {
                ctx,
                palette,
                view,
                floor,
                light: {
                    at: add(
                        add(times(right, state.lx * 210), times(near, state.ly * 170 + 50)),
                        [0, 0, 180]
                    ),
                    reach: 260,
                    power: 1.7,
                    ambient: 0.1
                }
            },
            [floor, ...model(time)]
        )
    }

    useStage(canvas, draw)

    function onPointerDown(event: PointerEvent<HTMLCanvasElement>) {
        event.currentTarget.setPointerCapture(event.pointerId)
        Object.assign(pose.current, { drag: true, spin: 0, x: event.clientX, y: event.clientY })
    }

    function onPointerMove(event: PointerEvent<HTMLCanvasElement>) {
        const state = pose.current
        if (!state.drag) return
        const turn = (event.clientX - state.x) * 0.011
        state.yaw += turn
        state.spin = mix(state.spin, turn * 60, 0.35)
        state.pitch = clamp(state.pitch + (event.clientY - state.y) * 0.006, 0.28, 0.95)
        state.x = event.clientX
        state.y = event.clientY
    }

    function onPointerUp() {
        pose.current.drag = false
    }

    function onKeyDown(event: KeyboardEvent<HTMLCanvasElement>) {
        const state = pose.current
        if (event.key === 'ArrowLeft') state.spin = -2.4
        else if (event.key === 'ArrowRight') state.spin = 2.4
        else if (event.key === 'ArrowUp') state.pitch = clamp(state.pitch + 0.08, 0.28, 0.95)
        else if (event.key === 'ArrowDown') state.pitch = clamp(state.pitch - 0.08, 0.28, 0.95)
        else return
        event.preventDefault()
    }

    return (
        <article className='group/object relative flex flex-col bg-(--color-page-bg)'>
            <div className='relative'>
                <Pulse slug={item.project.slug} />
                <canvas
                    aria-label={`3D model of ${item.project.title}. Use the arrow keys to turn it.`}
                    className='relative block aspect-[10/8] w-full cursor-grab touch-pan-y outline-none active:cursor-grabbing'
                    onKeyDown={onKeyDown}
                    onPointerCancel={onPointerUp}
                    onPointerDown={onPointerDown}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp}
                    ref={canvas}
                    role='img'
                    tabIndex={0}
                />
            </div>
            <div className='flex flex-1 flex-col px-6 pb-6'>
                <h3 className='font-serif text-[24px]/8 font-light tracking-[-0.01em]'>
                    {item.project.title}
                </h3>
                <p className='mt-0.5 text-[13px]/5 text-pretty text-muted-foreground'>
                    {item.line}
                </p>
                <div className='mt-auto flex items-center justify-between gap-3 pt-4 text-xs text-muted-foreground'>
                    <Downloads item={item} />
                    <span className='flex items-center gap-4'>
                        <SiteLink project={item.project} />
                        <GithubLink project={item.project} />
                    </span>
                </div>
            </div>
        </article>
    )
}

export function Turntable() {
    return (
        <div className='grid grid-cols-2 gap-px border-b border-(--color-border-subtle) bg-(--color-border-subtle) max-sm:grid-cols-1'>
            {items.map((item, index) => (
                <Table index={index} item={item} key={item.project.slug} />
            ))}
        </div>
    )
}
