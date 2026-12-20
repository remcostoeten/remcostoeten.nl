import { getImageProps } from 'next/image'

import { projects, type ProjectShot } from '../data/projects-data'
import { RowIcon } from './glyphs'
import { ProjectStage } from './project-stage'

const linkClass =
    'flex items-center gap-1.5 text-muted-foreground outline-none transition-colors duration-150 hover:text-foreground focus-visible:text-foreground [&_svg]:size-3.5'

function Shot({ shot }: { shot: ProjectShot }) {
    const { props } = getImageProps({
        alt: shot.alt,
        className:
            'h-auto w-full rounded-md border border-(--color-border-subtle) transition-colors duration-150 group-hover/project:border-foreground/30',
        height: shot.height,
        quality: 75,
        sizes: '(max-width: 639px) calc(100vw - 50px), 303px',
        src: shot.src,
        width: shot.width
    })
    return <img {...props} alt={shot.alt} />
}

export function FeaturedProjects() {
    return (
        <div className='mb-12 grid grid-cols-2 gap-x-4 gap-y-10 max-sm:grid-cols-1'>
            {projects.map((project) => (
                <article
                    className='group/project relative flex flex-col data-wide:col-span-full'
                    data-wide={project.scene ? '' : undefined}
                    key={project.slug}
                >
                    {project.scene ? (
                        <ProjectStage scene={project.scene} />
                    ) : (
                        <Shot shot={project.shot} />
                    )}
                    <h3 className='mt-4 flex items-center gap-2 text-[15px] font-medium'>
                        {project.title}
                        <span className='rounded-[3px] border border-(--color-border-subtle) px-1 font-mono text-[9px]/[14px] font-normal tracking-[0.06em] text-muted-foreground uppercase'>
                            {project.badge}
                        </span>
                    </h3>
                    <p className='mt-1 max-w-[65ch] text-[13px]/5 text-pretty text-muted-foreground'>
                        {project.description}
                    </p>
                    <div className='mt-auto flex flex-col gap-2 pt-3 text-xs sm:group-data-wide/project:flex-row sm:group-data-wide/project:items-center sm:group-data-wide/project:justify-between'>
                        <p className='font-mono text-[10px] text-muted-foreground'>
                            {project.stack.join(' · ')}
                        </p>
                        <p className='flex gap-4'>
                            <a
                                aria-label={`${project.site.label}, ${project.title}`}
                                className={`${linkClass} group-hover/project:text-foreground after:absolute after:inset-0`}
                                href={project.site.href}
                                rel='noopener'
                                target='_blank'
                            >
                                <RowIcon kind='web' />
                                {project.site.label}
                            </a>
                            <a
                                aria-label={`GitHub, ${project.title}`}
                                className={`${linkClass} relative z-10`}
                                href={project.github}
                                rel='noopener'
                                target='_blank'
                            >
                                <RowIcon kind='github' />
                                GitHub
                            </a>
                        </p>
                    </div>
                </article>
            ))}
        </div>
    )
}
