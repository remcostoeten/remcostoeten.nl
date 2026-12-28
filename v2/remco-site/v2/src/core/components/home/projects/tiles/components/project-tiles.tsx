import type { ReactNode } from 'react'

import { getPost } from '@/core/components/blog/data/posts'

import { RowIcon } from '../../components/glyphs'
import stats from '../../data/project-stats.json'
import { projects } from '../../data/projects-data'
import { DoraBase, DoraScene } from './dora'
import { DownloadCount } from './download-count'
import { KiekjeBase, KiekjeScene } from './kiekje'
import { KuizerBase, KuizerScene } from './kuizer'
import { ProjectPanel } from './project-panel'
import { Pulse } from './pulse'
import { SkriuwBase, SkriuwScene } from './skriuw'
import { SpoarBase, SpoarScene } from './spoar'
import { TileGrid, type TileItem } from './tile-grid'

import '../styles/tiles.css'

type Entry = {
    base: ReactNode
    scene: ReactNode
    line: string
    origin: string
}

const entries: Record<string, Entry> = {
    skriuw: {
        base: <SkriuwBase />,
        scene: <SkriuwScene />,
        line: 'Notes, journal and tasks. Works offline.',
        origin: 'Skriuw is a Frisian verb: to write.'
    },
    dora: {
        base: <DoraBase />,
        scene: <DoraScene />,
        line: 'One client for eleven databases.',
        origin: 'Dora is a name: the explorah.'
    },
    spoar: {
        base: <SpoarBase />,
        scene: <SpoarScene />,
        line: 'Web analytics without cookies.',
        origin: 'Spoar is a Frisian noun: a trail.'
    },
    kiekje: {
        base: <KiekjeBase />,
        scene: <KiekjeScene />,
        line: 'Capture, mark up and record your Linux screen.',
        origin: 'Kiekje is a Dutch noun: a snapshot.'
    },
    kuizer: {
        base: <KuizerBase />,
        scene: <KuizerScene />,
        line: 'Finds the build output and caches you can delete.',
        origin: 'Kuizer is a name from Flemish kuisen: a cleaner.'
    }
}

const day = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' })

function latestRelease(tag?: { name: string; at: string }) {
    const version = tag?.name.match(/\d+\.\d+\.\d+(?:-[\w.]+)?$/)?.[0]
    return tag && version ? { version: `v${version}`, at: tag.at } : null
}

export function ProjectTiles() {
    const items: TileItem[] = projects.map((project) => {
        const entry = entries[project.slug]
        const data = stats.projects.find((item) => item.slug === project.slug)
        const release = latestRelease(data?.tags[0])
        return {
            slug: project.slug,
            title: project.title,
            panel: (
                <ProjectPanel
                    languages={data?.languages}
                    post={getPost(project.post)?.slug}
                    project={project}
                />
            ),
            tile: (
                <>
                    <div className='relative -mx-6 mb-1 flex h-[39.29cqw] items-center overflow-hidden [content-visibility:auto] max-sm:h-[78.57cqw] sm:group-data-open/object:h-auto sm:group-data-open/object:min-h-[39.29cqw] sm:group-data-open/object:grow'>
                        <Pulse slug={project.slug} />
                        <div
                            className='relative h-[39.29cqw] w-full shrink-0 max-sm:h-[78.57cqw]'
                            data-tile-art=''
                        >
                            <svg
                                aria-hidden='true'
                                className='ob absolute inset-0 size-full'
                                viewBox='-140 -118 280 220'
                            >
                                {entry.base}
                            </svg>
                            <svg
                                aria-hidden='true'
                                className='ob relative block size-full will-change-transform'
                                viewBox='-140 -118 280 220'
                            >
                                {entry.scene}
                            </svg>
                        </div>
                    </div>
                    <div
                        className='flex grow flex-col sm:group-data-open/object:grow-0'
                        data-tile-caption=''
                    >
                        <div className='flex items-center'>
                            <h3 className='grow font-serif text-[26px]/9 font-light tracking-[-0.01em]'>
                                {project.title}
                            </h3>
                            <a
                                aria-label={`${project.title} on GitHub`}
                                className='relative z-10 -m-2 p-2 text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:text-foreground [&_svg]:size-4'
                                href={project.github}
                                rel='noopener'
                                target='_blank'
                            >
                                <RowIcon kind='github' />
                            </a>
                        </div>
                        <p className='mt-0.5 text-[13px]/5'>{entry.line}</p>
                        <p className='sr-only'>{entry.origin}</p>
                        <div className='mt-auto flex items-center justify-between pt-4 text-xs/5 text-muted-foreground'>
                            <DownloadCount value={data?.downloads ?? 0} />
                            {release ? (
                                <span className='flex items-center gap-2 font-mono text-[11px]'>
                                    <span
                                        aria-hidden='true'
                                        className='size-1.5 rounded-full bg-(--tile-accent)'
                                    />
                                    <span className='text-foreground/80'>{release.version}</span>
                                    <time dateTime={release.at}>
                                        {day.format(new Date(release.at))}
                                    </time>
                                </span>
                            ) : null}
                        </div>
                    </div>
                </>
            )
        }
    })
    return <TileGrid items={items} />
}
