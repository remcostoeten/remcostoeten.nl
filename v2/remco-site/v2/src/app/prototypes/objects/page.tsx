import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { RowIcon } from '@/core/components/home/projects/components/glyphs'
import { MoreProjects } from '@/core/components/home/projects/components/more-projects'
import stats from '@/core/components/home/projects/data/project-stats.json'
import { projects } from '@/core/components/home/projects/data/projects-data'
import { Resources } from '@/core/components/home/resources/components/resources'
import { SectionBand } from '@/core/components/ui/section-band'

import { Pulse } from './pulse'
import { DoraScene, KiekjeScene, SkriuwScene, SpoarScene } from './scenes'

import '@/core/components/home/projects/styles/projects.css'
import './objects.css'

export const metadata: Metadata = {
    title: 'Project objects prototype',
    robots: { index: false, follow: false }
}

type Scene = {
    scene: ReactNode
    line: string
}

const scenes: Record<string, Scene> = {
    skriuw: { scene: <SkriuwScene />, line: 'Notes that stay on your own device, online or off.' },
    dora: { scene: <DoraScene />, line: 'One desktop app for Postgres, SQLite, Redis and more.' },
    spoar: { scene: <SpoarScene />, line: 'Web analytics without cookies, in your own database.' },
    kiekje: { scene: <KiekjeScene />, line: 'Freeze your Linux screen, select, annotate, save.' }
}

export default function Page() {
    return (
        <>
            <section className='ps-sec' data-shown='' id='projects'>
                <header className='ps-head'>
                    <h2>Projects</h2>
                    <span className='ps-meta'>Built after hours</span>
                </header>
                <div className='grid grid-cols-2 gap-px bg-(--color-border-subtle) max-sm:grid-cols-1'>
                    {projects.map((project) => {
                        if (!(project.slug in scenes)) return null
                        const entry = scenes[project.slug]
                        const data = stats.projects.find((item) => item.slug === project.slug)
                        return (
                            <article
                                className='group/object relative flex flex-col bg-(--color-page-bg) px-6 pt-2 pb-6'
                                key={project.slug}
                            >
                                <div className='relative -mx-6'>
                                    <Pulse slug={project.slug} />
                                    <svg
                                        aria-hidden='true'
                                        className='ob relative h-auto w-full px-6'
                                        viewBox='-140 -118 280 220'
                                    >
                                        {entry.scene}
                                    </svg>
                                </div>
                                <h3 className='font-serif text-[24px]/8 font-light tracking-[-0.01em]'>
                                    {project.title}
                                </h3>
                                <p className='mt-0.5 text-[13px]/5 text-pretty text-muted-foreground transition-colors duration-150 group-hover/object:text-foreground'>
                                    {entry.line}
                                </p>
                                <p className='mt-auto flex items-center justify-between pt-4 text-xs text-muted-foreground'>
                                    <span>
                                        <b className='font-medium text-foreground tabular-nums'>
                                            {data?.downloads.toLocaleString('en')}
                                        </b>{' '}
                                        downloads, {project.stack.slice(0, 2).join(' and ')}
                                    </span>
                                    <a
                                        aria-label={`${project.title} on GitHub`}
                                        className='relative z-10 -m-2 p-2 transition-colors duration-150 outline-none hover:text-foreground focus-visible:text-foreground [&_svg]:size-4'
                                        href={project.github}
                                        rel='noopener'
                                        target='_blank'
                                    >
                                        <RowIcon kind='github' />
                                    </a>
                                </p>
                                <a
                                    aria-label={`${project.title}, ${project.site.label}`}
                                    className='absolute inset-0 outline-none focus-visible:bg-foreground/3'
                                    href={project.site.href}
                                    rel='noopener'
                                    target='_blank'
                                />
                            </article>
                        )
                    })}
                </div>
                <div className='border-t border-(--color-border-subtle) px-6 pb-6'>
                    <MoreProjects offset={projects.length} />
                </div>
            </section>
            <SectionBand />
            <Resources />
        </>
    )
}
