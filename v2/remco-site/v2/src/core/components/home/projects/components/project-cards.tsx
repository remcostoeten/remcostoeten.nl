import stats from '../data/project-stats.json'
import { projects, type Project } from '../data/projects-data'
import { layoutGraph } from '../utils/git-graph-layout'
import { GitGraph } from './git-graph'
import { RowIcon } from './glyphs'

type Props = {
    project: Project
}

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

const monthFormat = new Intl.DateTimeFormat('en-GB', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
})

function ProjectCard({ project }: Props) {
    const data = stats.projects.find((entry) => entry.slug === project.slug)
    if (!data) return null
    const facts = [
        [data.commits, 'commits'],
        [data.merged, 'merged PRs'],
        [data.releases, 'releases']
    ] as const

    return (
        <article className='ps-card'>
            <i aria-hidden='true' className='ps-marks' />
            <div className='ps-card-in overflow-hidden'>
                <header className='flex items-start justify-between gap-6 px-3.5 pt-3.5'>
                    <div>
                        <h3 className='flex items-center gap-2.5 font-serif text-[26px]/8 font-light tracking-[-0.01em]'>
                            {project.title}
                            <span className='rounded-[3px] border border-(--color-border-subtle) px-1 font-mono text-[9px]/[14px] tracking-[0.06em] text-muted-foreground uppercase'>
                                {project.badge}
                            </span>
                        </h3>
                        <p className='mt-1 max-w-[46ch] text-[13px]/5 text-pretty text-muted-foreground'>
                            {project.description}
                        </p>
                        <p className='mt-2.5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10px]/4 text-muted-foreground'>
                            {facts.map(([count, label]) => (
                                <span key={label}>
                                    <b className='font-medium text-foreground'>
                                        {count.toLocaleString('en')}
                                    </b>{' '}
                                    {label}
                                </span>
                            ))}
                        </p>
                    </div>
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
                </header>
                <GitGraph graph={layoutGraph(data)} repo={data.repo} title={project.title} />
                <footer className='flex flex-wrap items-center justify-between gap-x-4 gap-y-3 p-3.5 text-xs'>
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
                </footer>
            </div>
        </article>
    )
}

export function ProjectCards() {
    return (
        <div className='mb-12 flex flex-col gap-5'>
            {projects.map((project) => (
                <ProjectCard key={project.slug} project={project} />
            ))}
        </div>
    )
}
