'use client'

import { useRef, useState, type PointerEvent } from 'react'

import { projects } from '@/core/components/home/projects/data/projects-data'

import { Caption, ProjectImage } from './shared'

type Spot = {
    x: number
    y: number
    width: number
}

type Grab = {
    slug: string
    startX: number
    startY: number
    from: Spot
}

const start: Record<string, Spot> = {
    skriuw: { x: 4, y: 5, width: 62 },
    dora: { x: 34, y: 24, width: 62 },
    spoar: { x: 49, y: 4, width: 46 },
    kiekje: { x: 6, y: 45, width: 50 }
}

const placed = projects.filter((project) => project.slug in start)

function clamp(value: number, min: number, max: number) {
    return Math.min(Math.max(value, min), max)
}

export function Desktop() {
    const area = useRef<HTMLDivElement>(null)
    const grab = useRef<Grab | null>(null)
    const [spots, setSpots] = useState(start)
    const [order, setOrder] = useState(['spoar', 'kiekje', 'skriuw', 'dora'])
    const [large, setLarge] = useState<string | null>(null)
    const [dragging, setDragging] = useState(false)
    const front = placed.find((project) => project.slug === order.at(-1)) ?? placed[0]

    function raise(slug: string) {
        setOrder((current) => [...current.filter((item) => item !== slug), slug])
    }

    function onDown(event: PointerEvent<HTMLElement>, slug: string) {
        raise(slug)
        if (event.button !== 0 || large === slug) return
        event.currentTarget.setPointerCapture(event.pointerId)
        grab.current = { slug, startX: event.clientX, startY: event.clientY, from: spots[slug] }
    }

    function onMove(event: PointerEvent<HTMLElement>) {
        const held = grab.current
        const box = area.current?.getBoundingClientRect()
        if (!held || !box) return
        setDragging(true)
        const x = held.from.x + ((event.clientX - held.startX) / box.width) * 100
        const y = held.from.y + ((event.clientY - held.startY) / box.height) * 100
        setSpots((current) => ({
            ...current,
            [held.slug]: { ...held.from, x: clamp(x, 24 - held.from.width, 80), y: clamp(y, 0, 86) }
        }))
    }

    function onUp() {
        grab.current = null
        setDragging(false)
    }

    function toggleLarge(slug: string) {
        raise(slug)
        setLarge((current) => (current === slug ? null : slug))
    }

    return (
        <div className='mb-12'>
            <div className='overflow-clip rounded-md border border-(--color-border-subtle) bg-(--color-card-bg)'>
                <div
                    className='relative isolate aspect-[622/434] overflow-clip'
                    ref={area}
                    style={{ userSelect: 'none' }}
                >
                    {placed.map((project) => {
                        const { slug } = project
                        const spot = large === slug ? { x: 0, y: 0, width: 100 } : spots[slug]
                        return (
                            <div
                                className='group/window absolute overflow-clip rounded-md border border-(--color-border-subtle) bg-(--color-project-card-inner) shadow-[0_12px_32px_rgb(0_0_0/0.35)] transition-[left,top,width] duration-250 ease-(--ease-out-quint) data-held:transition-none'
                                data-front={slug === front.slug ? '' : undefined}
                                data-held={dragging ? '' : undefined}
                                key={slug}
                                style={{
                                    left: `${spot.x}%`,
                                    top: `${spot.y}%`,
                                    width: `${spot.width}%`,
                                    zIndex: order.indexOf(slug)
                                }}
                            >
                                <div
                                    className='flex h-7 cursor-grab touch-none items-center border-b border-(--color-border-subtle) bg-(--color-button-bg) pl-2.5 text-[11px] text-muted-foreground group-data-front/window:text-foreground active:cursor-grabbing'
                                    onDoubleClick={() => toggleLarge(slug)}
                                    onPointerCancel={onUp}
                                    onPointerDown={(event) => onDown(event, slug)}
                                    onPointerMove={onMove}
                                    onPointerUp={onUp}
                                >
                                    {project.title}
                                    <button
                                        aria-label={
                                            large === slug
                                                ? `Restore ${project.title}`
                                                : `Maximise ${project.title}`
                                        }
                                        className='ml-auto grid size-7 cursor-pointer place-items-center text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:text-foreground'
                                        onClick={() => toggleLarge(slug)}
                                        onDoubleClick={(event) => event.stopPropagation()}
                                        onPointerDown={(event) => event.stopPropagation()}
                                        type='button'
                                    >
                                        <svg
                                            aria-hidden='true'
                                            className='size-2.5'
                                            fill='none'
                                            stroke='currentColor'
                                            viewBox='0 0 10 10'
                                        >
                                            {large === slug ? (
                                                <path d='M2.5 2.5v-2h7v7h-2M.5 2.5h7v7h-7z' />
                                            ) : (
                                                <path d='M.5.5h9v9h-9z' />
                                            )}
                                        </svg>
                                    </button>
                                </div>
                                <div onPointerDown={() => raise(slug)}>
                                    <ProjectImage
                                        className='block aspect-[1600/1043] h-auto w-full object-cover object-top'
                                        project={project}
                                        sizes='(max-width: 639px) 100vw, 622px'
                                    />
                                </div>
                            </div>
                        )
                    })}
                </div>
                <div className='flex h-9 items-stretch border-t border-(--color-border-subtle) bg-(--color-project-card-inner) px-1'>
                    {placed.map((project) => (
                        <button
                            aria-pressed={project.slug === front.slug}
                            className='cursor-pointer px-3 text-xs text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:text-foreground aria-pressed:text-foreground'
                            key={project.slug}
                            onClick={() => {
                                raise(project.slug)
                                setLarge((current) => (current === null ? null : project.slug))
                            }}
                            type='button'
                        >
                            {project.title}
                        </button>
                    ))}
                    <button
                        className='ml-auto cursor-pointer px-3 text-xs text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:text-foreground'
                        onClick={() => {
                            setSpots(start)
                            setLarge(null)
                        }}
                        type='button'
                    >
                        Tidy up
                    </button>
                </div>
            </div>
            <div className='mt-4 min-h-26'>
                <Caption project={front} />
            </div>
        </div>
    )
}
