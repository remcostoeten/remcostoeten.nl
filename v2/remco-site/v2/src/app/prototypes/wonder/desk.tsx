import { useRef, useState } from 'react'

import graphs from '../graphs/data.json'
import { clutter, desk, LAMP, lamp, laptop, mug, plant } from './desk-props'
import {
    clamp,
    mix,
    paint,
    pick,
    place,
    projector,
    shade,
    type Palette,
    type Solid
} from './engine'
import { Downloads, GithubLink, items, SiteLink } from './info'
import { doraModel, kiekjeModel, skriuwModel, spoarModel } from './models'
import { useStage, type Frame } from './use-stage'

const spots = {
    skriuw: { at: [-82, 52, 0], scale: 0.66, group: 'skriuw' },
    dora: { at: [72, -58, 0], scale: 0.58, group: 'dora' },
    spoar: { at: [104, 46, 0], scale: 0.64, group: 'spoar' },
    kiekje: { at: [12, 38, 0], scale: 0.62, group: 'kiekje', spin: 0.16 }
} as const

const order = ['skriuw', 'kiekje', 'spoar', 'dora']
const skyline = order.map((slug) => new Map(Object.entries(graphs.projects)).get(slug)?.weeks ?? [])

const stars = Array.from({ length: 46 }, (_, index) => ({
    x: (index * 0.6180339) % 1,
    y: ((index * 0.7548776) % 1) * 0.42,
    size: 0.4 + ((index * 7) % 5) * 0.16
}))

function drawSky(
    { ctx, width, height, time }: Frame,
    palette: Palette,
    drift: number,
    lit: number
) {
    for (const star of stars) {
        ctx.fillStyle = shade(palette, 0.24 + 0.2 * Math.sin(time * 1.3 + star.x * 40))
        ctx.beginPath()
        ctx.arc(star.x * width, star.y * height, star.size, 0, Math.PI * 2)
        ctx.fill()
    }
    const moonX = width * 0.82 - drift * 10
    ctx.fillStyle = shade(palette, mix(0.82, 0.3, lit))
    ctx.beginPath()
    ctx.arc(moonX, height * 0.13, 13, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = shade(palette, 0)
    ctx.beginPath()
    ctx.arc(moonX - 6, height * 0.13 - 4, 12, 0, Math.PI * 2)
    ctx.fill()
    skyline.forEach((weeks, layer) => {
        const peak = Math.max(...weeks)
        const ground = height * (0.4 + layer * 0.045)
        const wide = width / weeks.length
        const shift = -drift * (6 + layer * 7)
        ctx.beginPath()
        ctx.moveTo(-30, height * 0.75)
        ctx.lineTo(-30, ground)
        weeks.forEach((count, week) => {
            const top = ground - Math.sqrt(count / peak) * height * (0.17 - layer * 0.02)
            ctx.lineTo(week * wide + shift, top)
            ctx.lineTo((week + 0.86) * wide + shift, top)
        })
        ctx.lineTo(width + 30, ground)
        ctx.lineTo(width + 30, height * 0.75)
        ctx.closePath()
        ctx.fillStyle = shade(palette, 0.012 + layer * 0.012)
        ctx.fill()
        ctx.strokeStyle = shade(palette, 0.1 + layer * 0.035)
        ctx.lineWidth = 1
        ctx.stroke()
    })
    const fade = ctx.createLinearGradient(0, height * 0.4, 0, height * 0.7)
    const [red, green, blue] = palette.bg
    fade.addColorStop(0, `rgb(${red} ${green} ${blue} / 0)`)
    fade.addColorStop(1, `rgb(${red} ${green} ${blue})`)
    ctx.fillStyle = fade
    ctx.fillRect(0, height * 0.4, width, height * 0.6)
}

export function Desk() {
    const canvas = useRef<HTMLCanvasElement>(null)
    const [active, setActive] = useState('')
    const [on, setOn] = useState(true)
    const state = useRef({ yaw: 0, pitch: 0, lit: 0, hover: '', lifts: new Map<string, number>() })

    function draw(frame: Frame) {
        const { ctx, width, height, time, step, palette, pointer } = frame
        const now = state.current
        const follow = 1 - Math.exp(-step * 4)
        const px = pointer ? clamp((pointer.x - width / 2) / width, -0.7, 0.7) : 0
        const py = pointer ? clamp((pointer.y - height / 2) / height, -0.7, 0.7) : 0
        now.yaw = mix(now.yaw, px * 0.42 + Math.sin(time * 0.3) * 0.03, follow)
        now.pitch = mix(now.pitch, py * 0.16, follow)
        const flicker = on && time < 1.5 ? (Math.sin(time * 46) > -0.2 ? 1 : 0.25) : 1
        now.lit = mix(now.lit, on ? flicker : 0, 1 - Math.exp(-step * 14))
        const scale = width / 470
        const view = {
            yaw: 0.46 + now.yaw,
            pitch: 0.6 - now.pitch,
            scale,
            x: width * 0.5,
            y: height * 0.64
        }
        drawSky(frame, palette, now.yaw * 4, now.lit)

        const solids: Solid[] = [
            desk,
            ...clutter,
            ...place(lamp(now.lit), { group: 'lamp' }),
            ...place(laptop(time), { at: [-52, -52, 0], scale: 0.98 }),
            ...mug(time),
            ...plant(time),
            ...place(doraModel(time), spots.dora),
            ...place(skriuwModel(time), spots.skriuw),
            ...place(kiekjeModel(time + 2), spots.kiekje),
            ...place(spoarModel(time), spots.spoar)
        ]
        for (const { project } of items) {
            const lift = now.lifts.get(project.slug) ?? 0
            now.lifts.set(
                project.slug,
                mix(lift, (now.hover || active) === project.slug ? 1 : 0, 1 - Math.exp(-step * 11))
            )
        }

        const focus = now.hover && now.hover !== 'lamp' ? now.hover : active
        const sequence = paint(
            {
                ctx,
                palette,
                view,
                floor: desk,
                shadow: 0.62 * Math.max(now.lit, 0.3),
                move: (solid) => [0, 0, (now.lifts.get(solid.group) ?? 0) * 9],
                dim: (solid) => (focus && solid.group !== focus ? 0.62 : 1),
                light: {
                    at: LAMP,
                    reach: 190,
                    power: mix(0.25, 2.3, now.lit),
                    ambient: mix(0.12, 0.17, now.lit)
                }
            },
            solids
        )

        if (now.lit > 0.05) {
            const toScreen = projector(view)
            const [x, y] = toScreen([LAMP[0], LAMP[1], 0])
            const [hx, hy] = toScreen([-98, -20, 96])
            const [red, green, blue] = palette.hot
            const pool = ctx.createRadialGradient(x, y, 0, x, y, 190 * scale)
            pool.addColorStop(0, `rgb(${red} ${green} ${blue} / ${0.15 * now.lit})`)
            pool.addColorStop(1, `rgb(${red} ${green} ${blue} / 0)`)
            const bulb = ctx.createRadialGradient(hx, hy, 0, hx, hy, 46 * scale)
            bulb.addColorStop(0, `rgb(${red} ${green} ${blue} / ${0.4 * now.lit})`)
            bulb.addColorStop(1, `rgb(${red} ${green} ${blue} / 0)`)
            ctx.save()
            ctx.globalCompositeOperation = palette.dark ? 'screen' : 'multiply'
            ctx.translate(x, y)
            ctx.scale(1, 0.6)
            ctx.translate(-x, -y)
            ctx.fillStyle = pool
            ctx.fillRect(0, -height, width, height * 4)
            ctx.restore()
            ctx.save()
            ctx.globalCompositeOperation = palette.dark ? 'screen' : 'multiply'
            ctx.fillStyle = bulb
            ctx.fillRect(0, 0, width, height)
            ctx.restore()
        }

        const found = pointer?.inside ? pick(view, solids, sequence, [pointer.x, pointer.y]) : ''
        if (found !== now.hover) {
            now.hover = found
            setActive(found === 'lamp' ? '' : found)
            ctx.canvas.style.cursor = found ? 'pointer' : 'default'
        }
    }

    useStage(canvas, draw)

    function onClick() {
        const { hover } = state.current
        if (hover === 'lamp') setOn((value) => !value)
        const item = items.find(({ project }) => project.slug === hover)
        if (item) window.open(item.project.site.href, '_blank', 'noopener')
    }

    return (
        <div className='border-b border-(--color-border-subtle)'>
            <div className='relative'>
                <canvas
                    aria-label='A desk at night with a notebook for Skriuw, a camera for Kiekje, a trail of footprints for Spoar and a database for Dora'
                    className='block aspect-[67/52] w-full max-sm:aspect-[10/9]'
                    onClick={onClick}
                    ref={canvas}
                    role='img'
                />
                <button
                    aria-pressed={on}
                    className='absolute top-4 left-6 cursor-pointer text-xs text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:text-foreground'
                    onClick={() => setOn((value) => !value)}
                    type='button'
                >
                    {on ? 'Turn the lamp off' : 'Turn the lamp on'}
                </button>
            </div>
            <ul className='grid grid-cols-2 gap-px border-t border-(--color-border-subtle) bg-(--color-border-subtle) max-sm:grid-cols-1'>
                {items.map((item) => (
                    <li
                        className='bg-(--color-page-bg) px-6 py-5 transition-colors duration-150 data-active:bg-(--color-project-card-inner)'
                        data-active={active === item.project.slug ? '' : undefined}
                        key={item.project.slug}
                        onBlur={() => setActive('')}
                        onFocus={() => setActive(item.project.slug)}
                        onPointerEnter={() => setActive(item.project.slug)}
                        onPointerLeave={() => setActive('')}
                    >
                        <div className='flex items-baseline justify-between gap-3 text-xs text-muted-foreground'>
                            <h3 className='font-serif text-[22px]/7 font-light tracking-[-0.01em] text-foreground'>
                                {item.project.title}
                            </h3>
                            <Downloads item={item} />
                        </div>
                        <p className='mt-0.5 text-[13px]/5 text-pretty text-muted-foreground'>
                            {item.line}
                        </p>
                        <p className='mt-3 flex items-center gap-4 text-xs'>
                            <SiteLink project={item.project} />
                            <GithubLink project={item.project} />
                        </p>
                    </li>
                ))}
            </ul>
        </div>
    )
}
