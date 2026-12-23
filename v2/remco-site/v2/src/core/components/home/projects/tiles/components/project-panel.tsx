import Link from 'next/link'
import type { ReactNode } from 'react'

import { LazyKiekjeTrigger as KiekjeTrigger } from '@/core/components/kiekje/components/lazy-trigger'
import { cn } from '@/core/utils/cn'

import type { Project } from '../../data/projects-data'

type Props = {
    project: Project
    post?: string
}

type QuietLinkProps = {
    href: string
    glyph: '→' | '↗'
    strong?: boolean
    children: ReactNode
}

const primary =
    'group/primary flex min-h-[46px] w-full cursor-pointer items-center border-t border-(--color-border-subtle) px-6 text-left text-[13.5px]/5 font-medium text-foreground outline-none transition-colors duration-150'

function QuietLink({ href, glyph, strong, children }: QuietLinkProps) {
    const external = href.startsWith('http')
    const className = cn(
        'group/link -m-1.5 inline-flex items-center gap-[5px] rounded-sm p-1.5 text-[12.5px]/[18px] text-muted-foreground transition-[color,background-color,scale] duration-150 outline-none hover:bg-foreground/5 hover:text-foreground focus-visible:bg-[color-mix(in_oklab,var(--tile-accent)_14%,transparent)] focus-visible:text-(--tile-accent) active:scale-[0.97]',
        strong && 'text-foreground/85'
    )
    const content = (
        <>
            {children}
            <span
                aria-hidden='true'
                className={cn(
                    'font-mono text-[11px] text-foreground/40 transition-[color,translate] duration-150 group-hover/link:translate-x-0.5 group-hover/link:text-(--tile-accent) group-focus-visible/link:text-(--tile-accent)',
                    glyph === '↗' && 'group-hover/link:-translate-y-0.5'
                )}
            >
                {glyph}
            </span>
        </>
    )
    return external ? (
        <a className={className} href={href} rel='noopener' target='_blank'>
            {content}
        </a>
    ) : (
        <Link className={className} href={href}>
            {content}
        </Link>
    )
}

export function ProjectPanel({ project, post }: Props) {
    const demo = project.slug === 'kiekje'
    const story = post ? (
        <QuietLink glyph='→' href={`/blog/${post}`}>
            Read the story
        </QuietLink>
    ) : null

    return (
        <div className='flex h-full flex-col'>
            <div className='flex flex-col gap-4 px-6 pt-6 pb-5'>
                <p className='text-[14px]/6 text-pretty text-foreground'>{project.description}</p>
                <ul className='grid gap-1.5'>
                    {project.highlights.map((highlight) => (
                        <li
                            className='flex items-start gap-2.5 text-[13px]/5 text-muted-foreground'
                            key={highlight}
                        >
                            <span
                                aria-hidden='true'
                                className='mt-2 size-1 shrink-0 rounded-full bg-(--tile-accent)'
                            />
                            {highlight}
                        </li>
                    ))}
                </ul>
            </div>
            <div className='mt-auto flex flex-col'>
                <dl className='flex flex-col border-t border-(--color-border-subtle)'>
                    <div className='grid grid-cols-[76px_minmax(0,1fr)] items-baseline gap-3 px-6 py-2.5'>
                        <dt className='font-mono text-[11px]/[18px] text-muted-foreground'>
                            Runs on
                        </dt>
                        <dd className='text-[13px]/[19px] text-foreground/85'>{project.runs}</dd>
                    </div>
                    <div className='grid grid-cols-[76px_minmax(0,1fr)] items-baseline gap-3 border-t border-[color-mix(in_oklab,var(--foreground)_6%,transparent)] px-6 py-2.5'>
                        <dt className='font-mono text-[11px]/[18px] text-muted-foreground'>
                            Built with
                        </dt>
                        <dd>
                            <ul className='flex flex-wrap items-baseline gap-y-0.5 font-mono text-[11.5px]/[19px] text-foreground/85'>
                                {project.stack.map((tech) => (
                                    <li
                                        className="not-last:after:mx-[7px] not-last:after:text-foreground/30 not-last:after:content-['·']"
                                        key={tech}
                                    >
                                        {tech}
                                    </li>
                                ))}
                            </ul>
                        </dd>
                    </div>
                </dl>
                {demo ? (
                    <KiekjeTrigger
                        className={cn(
                            primary,
                            'bg-[color-mix(in_oklab,var(--tile-accent)_5.5%,var(--color-page-bg))] hover:bg-[color-mix(in_oklab,var(--tile-accent)_11%,var(--color-page-bg))] focus-visible:bg-[color-mix(in_oklab,var(--tile-accent)_19%,var(--color-page-bg))] disabled:cursor-default'
                        )}
                    >
                        <span className='flex w-full items-center justify-between transition-transform duration-150 ease-out group-active/primary:scale-[0.985]'>
                            <span className='inline-flex items-center gap-[9px]'>
                                <svg
                                    aria-hidden='true'
                                    className='size-3.5 shrink-0 text-(--tile-accent)'
                                    fill='none'
                                    stroke='currentColor'
                                    strokeLinecap='square'
                                    strokeWidth='1.35'
                                    viewBox='0 0 16 16'
                                >
                                    <path d='M2.5 5.5V2.5h3M10.5 2.5h3v3M13.5 10.5v3h-3M5.5 13.5h-3v-3' />
                                    <circle
                                        cx='8'
                                        cy='8'
                                        fill='currentColor'
                                        r='1.5'
                                        stroke='none'
                                    />
                                </svg>
                                Try a capture
                            </span>
                            <span className='inline-flex items-center gap-2 font-mono text-[11px] font-normal text-muted-foreground'>
                                on this page
                                <span
                                    aria-hidden='true'
                                    className='text-[13px] text-(--tile-accent) transition-transform duration-150 group-hover/primary:translate-x-0.5 group-hover/primary:-translate-y-0.5'
                                >
                                    ↗
                                </span>
                            </span>
                        </span>
                    </KiekjeTrigger>
                ) : (
                    <a
                        className={cn(
                            primary,
                            'bg-[color-mix(in_oklab,var(--foreground)_3%,var(--color-page-bg))] hover:bg-[color-mix(in_oklab,var(--foreground)_7.5%,var(--color-page-bg))] focus-visible:bg-[color-mix(in_oklab,var(--tile-accent)_16%,var(--color-page-bg))]'
                        )}
                        href={project.site.href}
                        rel='noopener'
                        target='_blank'
                    >
                        <span className='flex w-full items-center justify-between transition-transform duration-150 ease-out group-active/primary:scale-[0.985]'>
                            {project.site.label}
                            <span
                                aria-hidden='true'
                                className='font-mono text-[13px] text-(--tile-accent) transition-transform duration-150 group-hover/primary:translate-x-0.5 group-hover/primary:-translate-y-0.5'
                            >
                                ↗
                            </span>
                        </span>
                    </a>
                )}
                <div className='flex min-h-[42px] items-center justify-between gap-3 border-t border-(--color-border-subtle) px-6'>
                    <div className='inline-flex min-w-0 items-center gap-3.5'>
                        {demo ? (
                            <>
                                <QuietLink glyph='↗' href={project.site.href} strong>
                                    {project.site.label}
                                </QuietLink>
                                {story ? (
                                    <span
                                        aria-hidden='true'
                                        className='text-[11px] text-foreground/20 select-none'
                                    >
                                        ·
                                    </span>
                                ) : null}
                            </>
                        ) : null}
                        {story}
                    </div>
                    <QuietLink glyph='↗' href={project.github}>
                        GitHub
                    </QuietLink>
                </div>
            </div>
        </div>
    )
}
