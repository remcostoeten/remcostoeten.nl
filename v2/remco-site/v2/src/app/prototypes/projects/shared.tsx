import Image from 'next/image'
import type { CSSProperties } from 'react'

import { RowIcon } from '@/core/components/home/projects/components/glyphs'
import type { Project } from '@/core/components/home/projects/data/projects-data'

type ThemeMode = 'site' | 'dark' | 'light'

type Props = {
    project: Project
    sizes: string
    mode?: ThemeMode
    className?: string
    style?: CSSProperties
}

export function ProjectImage({ project, sizes, mode = 'site', className = '', style }: Props) {
    const { scene, shot } = project
    const shared = { sizes, style, quality: 75, draggable: false, loading: 'eager' as const }

    if (shot)
        return (
            <Image
                {...shared}
                alt={shot.alt}
                className={className}
                height={shot.height}
                src={shot.src}
                width={shot.width}
            />
        )

    const size = { width: scene.width, height: scene.height }
    return (
        <>
            {mode === 'light' ? null : (
                <Image
                    {...shared}
                    {...size}
                    alt={scene.alt}
                    className={`${className} ${mode === 'site' ? 'not-dark:hidden' : ''}`}
                    src={scene.dark}
                />
            )}
            {mode === 'dark' ? null : (
                <Image
                    {...shared}
                    {...size}
                    alt={scene.alt}
                    className={`${className} ${mode === 'site' ? 'dark:hidden' : ''}`}
                    src={scene.light}
                />
            )}
        </>
    )
}

const linkClass =
    'flex items-center gap-1.5 text-muted-foreground outline-none transition-colors duration-150 hover:text-foreground focus-visible:text-foreground [&_svg]:size-3.5'

export function Badge({ children }: { children: string }) {
    return (
        <span className='rounded-[3px] border border-(--color-border-subtle) px-1 font-mono text-[9px]/[14px] font-normal tracking-[0.06em] text-muted-foreground uppercase'>
            {children}
        </span>
    )
}

export function Links({ project }: { project: Project }) {
    return (
        <p className='flex gap-4 text-xs'>
            <a
                aria-label={`${project.site.label}, ${project.title}`}
                className={linkClass}
                href={project.site.href}
                rel='noopener'
                target='_blank'
            >
                <RowIcon kind='web' />
                {project.site.label}
            </a>
            <a
                aria-label={`GitHub, ${project.title}`}
                className={linkClass}
                href={project.github}
                rel='noopener'
                target='_blank'
            >
                <RowIcon kind='github' />
                GitHub
            </a>
        </p>
    )
}

export function Stack({ project }: { project: Project }) {
    return (
        <p className='font-mono text-[10px] text-muted-foreground'>{project.stack.join(' · ')}</p>
    )
}

export function Caption({ project, narrow }: { project: Project; narrow?: boolean }) {
    return (
        <div>
            <h3 className='flex items-center gap-2 text-[15px] font-medium'>
                {project.title}
                <Badge>{project.badge}</Badge>
            </h3>
            <p className='mt-1 max-w-[65ch] text-[13px]/5 text-pretty text-muted-foreground'>
                {project.description}
            </p>
            <div
                className={`mt-3 flex gap-x-4 gap-y-2 ${narrow ? 'flex-col' : 'flex-wrap items-center justify-between'}`}
            >
                <Stack project={project} />
                <Links project={project} />
            </div>
        </div>
    )
}
