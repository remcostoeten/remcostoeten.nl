'use client'

import { useRef, useState } from 'react'

import { projects } from '@/core/components/home/projects/data/projects-data'

import { Caption, ProjectImage } from './shared'

export function Reel() {
    const track = useRef<HTMLDivElement>(null)
    const [active, setActive] = useState(0)

    function onScroll() {
        const node = track.current
        if (!node) return
        const middle = node.scrollLeft + node.clientWidth / 2
        const distances = Array.from(node.children, (child) =>
            child instanceof HTMLElement
                ? Math.abs(child.offsetLeft + child.offsetWidth / 2 - middle)
                : Number.POSITIVE_INFINITY
        )
        setActive(distances.indexOf(Math.min(...distances)))
    }

    function show(index: number) {
        const node = track.current
        const slide = node?.children[index]
        if (!node || !(slide instanceof HTMLElement)) return
        node.scrollTo({
            left: slide.offsetLeft + slide.offsetWidth / 2 - node.clientWidth / 2,
            behavior: 'smooth'
        })
    }

    return (
        <div className='mb-12'>
            <div
                className='relative -mx-6 flex snap-x snap-mandatory scrollbar-none gap-3 overflow-x-auto overscroll-x-contain px-[8%]'
                onScroll={onScroll}
                ref={track}
            >
                {projects.map((project, index) => (
                    <button
                        aria-label={`Show ${project.title}`}
                        className='w-full shrink-0 cursor-pointer snap-center overflow-clip rounded-md border border-(--color-border-subtle) opacity-35 transition-[opacity,border-color] duration-250 ease-out outline-none hover:border-foreground/30 focus-visible:border-foreground/50 data-active:cursor-grab data-active:opacity-100'
                        data-active={index === active ? '' : undefined}
                        key={project.slug}
                        onClick={() => show(index)}
                        type='button'
                    >
                        <ProjectImage
                            className='block aspect-[1600/1043] h-auto w-full object-cover object-top'
                            project={project}
                            sizes='(max-width: 639px) 100vw, 566px'
                        />
                    </button>
                ))}
            </div>
            <div className='mt-4 mb-4 flex gap-5 border-b border-(--color-border-subtle)'>
                {projects.map((project, index) => (
                    <button
                        aria-pressed={index === active}
                        className='-mb-px cursor-pointer border-b border-transparent pb-2 text-[13px] text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:text-foreground aria-pressed:border-foreground aria-pressed:text-foreground'
                        key={project.slug}
                        onClick={() => show(index)}
                        type='button'
                    >
                        {project.title}
                    </button>
                ))}
            </div>
            <div className='min-h-26'>
                <Caption project={projects[active]} />
            </div>
        </div>
    )
}
