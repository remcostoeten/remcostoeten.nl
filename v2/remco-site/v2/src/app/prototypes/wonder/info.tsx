import { RowIcon } from '@/core/components/home/projects/components/glyphs'
import stats from '@/core/components/home/projects/data/project-stats.json'
import { projects, type Project } from '@/core/components/home/projects/data/projects-data'

const lines: Record<string, string> = {
    skriuw: 'Notes that stay on your own device, online or off.',
    dora: 'One desktop app for Postgres, SQLite, Redis and more.',
    spoar: 'Web analytics without cookies, in your own database.',
    kiekje: 'Freeze your Linux screen, select, annotate, save.'
}

export const items = projects
    .filter((project) => project.slug in lines)
    .map((project) => ({
        project,
        line: lines[project.slug],
        downloads: stats.projects.find((entry) => entry.slug === project.slug)?.downloads ?? 0
    }))

export type Item = (typeof items)[number]

export function GithubLink({ project }: { project: Project }) {
    return (
        <a
            aria-label={`${project.title} on GitHub`}
            className='relative z-10 -m-2 p-2 text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:text-foreground [&_svg]:size-4'
            href={project.github}
            rel='noopener'
            target='_blank'
        >
            <RowIcon kind='github' />
        </a>
    )
}

export function Downloads({ item }: { item: Item }) {
    return (
        <span>
            <b className='font-medium text-foreground tabular-nums'>
                {item.downloads.toLocaleString('en')}
            </b>{' '}
            downloads
        </span>
    )
}

export function SiteLink({ project }: { project: Project }) {
    return (
        <a
            aria-label={`${project.site.label}, ${project.title}`}
            className='flex items-center gap-1.5 text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:text-foreground [&_svg]:size-3.5'
            href={project.site.href}
            rel='noopener'
            target='_blank'
        >
            <RowIcon kind='web' />
            {project.site.label}
        </a>
    )
}
