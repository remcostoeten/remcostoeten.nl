import type { ReactNode } from 'react'

import { RowIcon } from '@/core/components/home/projects/components/glyphs'
import stats from '@/core/components/home/projects/data/project-stats.json'
import { projects, type Project } from '@/core/components/home/projects/data/projects-data'

import graphs from './data.json'

const linkClass =
    'flex items-center gap-1.5 text-muted-foreground outline-none transition-colors duration-150 hover:text-foreground focus-visible:text-foreground [&_svg]:size-3.5'

const dots: Record<string, string> = {
    Rust: 'bg-orange-500',
    Tauri: 'bg-amber-300',
    React: 'bg-sky-300',
    SQLite: 'bg-cyan-600',
    Monaco: 'bg-indigo-400',
    TypeScript: 'bg-blue-500',
    Hono: 'bg-red-400',
    Postgres: 'bg-blue-400',
    'GTK 4': 'bg-lime-400',
    Wayland: 'bg-yellow-500'
}

const graphData = new Map(Object.entries(graphs.projects))

export const firstWeek = Date.parse(graphs.start)

const monthFormat = new Intl.DateTimeFormat('en-GB', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
})

export const entries = projects.flatMap((project) => {
    const data = stats.projects.find((entry) => entry.slug === project.slug)
    const graph = graphData.get(project.slug)
    return data && graph ? [{ project, data, graph }] : []
})

export type Entry = (typeof entries)[number]

export function Lead({ children }: { children?: ReactNode }) {
    return <p className='ps-lead'>Tools I wanted for myself and built after hours. {children}</p>
}

export function Badge({ project }: { project: Project }) {
    return (
        <span className='rounded-[3px] border border-(--color-border-subtle) px-1 font-mono text-[9px]/[14px] tracking-[0.06em] text-muted-foreground uppercase'>
            {project.badge}
        </span>
    )
}

export function Stack({ project }: { project: Project }) {
    return (
        <ul className='flex flex-wrap gap-1.5'>
            {project.stack.map((tool) => (
                <li className='tag' key={tool}>
                    <span
                        className={`size-2 rounded-full ${dots[tool] ?? 'bg-muted-foreground'}`}
                    />
                    {tool}
                </li>
            ))}
        </ul>
    )
}

export function Links({ project }: { project: Project }) {
    return (
        <p className='flex gap-4'>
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

export function Total({ entry: { project, data } }: { entry: Entry }) {
    return (
        <p className='shrink-0 text-right'>
            <span className='block font-serif text-[26px]/8 font-light tracking-[-0.01em] tabular-nums'>
                {data.downloads.toLocaleString('en')}
            </span>
            <span className='mt-1 block font-mono text-[10px]/5 text-muted-foreground'>
                {project.badge === 'sdk' ? 'npm downloads' : 'downloads'}
                <br />
                since {monthFormat.format(new Date(data.since))}
            </span>
        </p>
    )
}

export function Facts({ entry: { data } }: { entry: Entry }) {
    const facts = [
        [data.commits, 'commits'],
        [data.merged, 'merged PRs'],
        [data.releases, 'releases']
    ] as const
    return (
        <p className='mt-2.5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10px]/4 text-muted-foreground'>
            {facts.map(([count, label]) => (
                <span key={label}>
                    <b className='font-medium text-foreground'>{count.toLocaleString('en')}</b>{' '}
                    {label}
                </span>
            ))}
        </p>
    )
}

export function Readout({ left, right }: { left: string; right: string }) {
    return (
        <p
            aria-live='polite'
            className='flex items-baseline justify-between gap-3 border-y border-(--color-border-subtle) px-3.5 py-2 font-mono text-[10px]/4 text-muted-foreground'
        >
            <span className='min-w-0 truncate text-foreground'>{left}</span>
            <span className='shrink-0 tabular-nums'>{right}</span>
        </p>
    )
}

type CardsProps = {
    children: (entry: Entry) => ReactNode
}

export function Cards({ children }: CardsProps) {
    return (
        <div className='mb-12 flex flex-col gap-5'>
            {entries.map((entry) => (
                <article className='ps-card' key={entry.project.slug}>
                    <i aria-hidden='true' className='ps-marks' />
                    <div className='ps-card-in overflow-hidden'>
                        <header className='flex items-start justify-between gap-6 px-3.5 pt-3.5'>
                            <div>
                                <h3 className='flex items-center gap-2.5 font-serif text-[26px]/8 font-light tracking-[-0.01em]'>
                                    {entry.project.title}
                                    <Badge project={entry.project} />
                                </h3>
                                <p className='mt-1 max-w-[46ch] text-[13px]/5 text-pretty text-muted-foreground'>
                                    {entry.project.description}
                                </p>
                                <Facts entry={entry} />
                            </div>
                            <Total entry={entry} />
                        </header>
                        {children(entry)}
                        <footer className='flex flex-wrap items-center justify-between gap-x-4 gap-y-3 p-3.5 text-xs'>
                            <Stack project={entry.project} />
                            <Links project={entry.project} />
                        </footer>
                    </div>
                </article>
            ))}
        </div>
    )
}
