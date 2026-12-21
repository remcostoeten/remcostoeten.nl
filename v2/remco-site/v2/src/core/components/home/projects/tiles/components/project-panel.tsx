import { LazyKiekjeTrigger as KiekjeTrigger } from '@/core/components/kiekje/components/lazy-trigger'

import type { Project } from '../../data/projects-data'

type Props = {
    project: Project
}

export function ProjectPanel({ project }: Props) {
    return (
        <div className='flex h-full flex-col p-6'>
            <p className='text-[14px]/6 text-foreground'>{project.description}</p>
            {project.slug === 'kiekje' && (
                <div className='mt-4'>
                    <KiekjeTrigger />
                </div>
            )}
            <ul className='mt-3.5 grid gap-y-1 text-[13px]/5 text-muted-foreground'>
                {project.highlights.map((highlight) => (
                    <li className='flex gap-2.5' key={highlight}>
                        <span
                            aria-hidden='true'
                            className='mt-2 size-1 shrink-0 rounded-full bg-(--tile-accent)'
                        />
                        {highlight}
                    </li>
                ))}
            </ul>
            <dl className='mt-4 grid gap-3 border-t border-[color-mix(in_oklab,var(--foreground)_8%,transparent)] pt-4'>
                <div className='grid gap-1'>
                    <dt className='text-[12px]/4 text-muted-foreground'>Runs on</dt>
                    <dd className='text-[13px]/5 text-foreground/80'>{project.runs}</dd>
                </div>
                <div className='grid gap-1.5'>
                    <dt className='text-[12px]/4 text-muted-foreground'>Built with</dt>
                    <dd>
                        <ul className='flex flex-wrap gap-1.5'>
                            {project.stack.map((tech) => (
                                <li
                                    className='rounded-sm bg-[color-mix(in_oklab,var(--foreground)_7%,var(--color-page-bg))] px-2 py-0.5 font-mono text-[11px]/5 text-foreground/80'
                                    key={tech}
                                >
                                    {tech}
                                </li>
                            ))}
                        </ul>
                    </dd>
                </div>
            </dl>
            <div className='mt-auto flex flex-wrap gap-2 pt-4'>
                <a
                    className='inline-flex h-9 items-center gap-2 rounded-sm bg-foreground px-3.5 text-[13px] text-background transition-[opacity,scale] duration-150 ease-out outline-none hover:opacity-90 focus-visible:opacity-90 active:scale-[0.97]'
                    href={project.site.href}
                    rel='noopener'
                    target='_blank'
                >
                    {project.site.label}
                    <span aria-hidden='true'>↗</span>
                </a>
                <a
                    className='inline-flex h-9 items-center gap-2 rounded-sm bg-[color-mix(in_oklab,var(--foreground)_10%,var(--color-page-bg))] px-3.5 text-[13px] transition-[background-color,scale] duration-150 ease-out outline-none hover:bg-[color-mix(in_oklab,var(--foreground)_16%,var(--color-page-bg))] focus-visible:bg-[color-mix(in_oklab,var(--foreground)_16%,var(--color-page-bg))] active:scale-[0.97]'
                    href={project.github}
                    rel='noopener'
                    target='_blank'
                >
                    GitHub
                    <span aria-hidden='true'>↗</span>
                </a>
            </div>
        </div>
    )
}
