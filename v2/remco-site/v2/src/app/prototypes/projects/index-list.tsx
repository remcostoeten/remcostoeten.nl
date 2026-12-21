'use client'

import { useState } from 'react'

import { projects } from '@/core/components/home/projects/data/projects-data'

import { Badge, Links, ProjectImage, Stack } from './shared'

const crops: Record<string, string> = {
    skriuw: 'w-[196%] -translate-x-[13.5%] -translate-y-[30.2%]',
    dora: 'w-[190%] -translate-x-[30%] -translate-y-[10%]',
    spoar: 'w-[122%] -translate-y-[13%]',
    kiekje: 'w-[178%] -translate-x-[10%] -translate-y-[37%]'
}

const listed = projects.filter((project) => project.slug in crops)

export function Index() {
    const [active, setActive] = useState(0)
    const project = listed[active]

    return (
        <div className='mb-12 grid grid-cols-[176px_minmax(0,1fr)] gap-x-6 max-sm:grid-cols-1 max-sm:gap-y-5'>
            <ul className='flex flex-col max-sm:flex-row max-sm:flex-wrap max-sm:gap-x-5'>
                {listed.map((item, index) => (
                    <li key={item.slug}>
                        <button
                            aria-pressed={index === active}
                            className='w-full cursor-pointer py-1 text-left font-serif text-[38px]/[46px] font-light tracking-[-0.02em] text-foreground/30 transition-colors duration-150 outline-none hover:text-foreground focus-visible:text-foreground aria-pressed:text-foreground max-sm:text-[28px]/9'
                            onClick={() => setActive(index)}
                            onFocus={() => setActive(index)}
                            onPointerEnter={(event) =>
                                event.pointerType === 'mouse' && setActive(index)
                            }
                            type='button'
                        >
                            {item.title}
                        </button>
                    </li>
                ))}
                <li className='mt-auto flex flex-col items-start gap-2 max-sm:hidden'>
                    <Badge>{project.badge}</Badge>
                    <Stack project={project} />
                </li>
            </ul>
            <div>
                <div className='relative aspect-[16/11] overflow-clip rounded-md border border-(--color-border-subtle) bg-(--color-project-card-inner)'>
                    {listed.map((item, index) => (
                        <div
                            aria-hidden={index !== active}
                            className='absolute inset-0 opacity-0 transition-opacity duration-150 ease-out data-active:opacity-100'
                            data-active={index === active ? '' : undefined}
                            key={item.slug}
                        >
                            <ProjectImage
                                className={`absolute top-0 left-0 h-auto max-w-none ${crops[item.slug]}`}
                                project={item}
                                sizes='800px'
                            />
                        </div>
                    ))}
                </div>
                <p className='mt-3 min-h-15 text-[13px]/5 text-pretty text-muted-foreground'>
                    {project.description}
                </p>
                <div className='mt-2'>
                    <Links project={project} />
                </div>
            </div>
        </div>
    )
}
