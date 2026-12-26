import Image from 'next/image'
import Link from 'next/link'

import { getPost } from '@/core/components/blog/data/posts'
import { PageHeader } from '@/core/components/ui/page-header'
import { SectionBand } from '@/core/components/ui/section-band'
import { site } from '@/core/configs/site-config'
import { pageSEO } from '@/core/seo/metadata'
import { personJsonLd } from '@/core/seo/structured-data'
import type { Href } from '@/types/semantics'

export const metadata = pageSEO({
    title: 'About',
    description:
        'About Remco Stoeten: a Dutch software engineer who started in graphic design and has spent ten years in front-end, mostly React, TypeScript and Next.js.',
    path: '/about'
})

const skillGroups = [
    { label: 'Frontend', skills: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Motion'] },
    {
        label: 'Data and APIs',
        skills: ['Node.js', 'PostgreSQL', 'SQLite', 'Drizzle ORM', 'GraphQL']
    },
    { label: 'Native', skills: ['Rust', 'Tauri', 'GTK4', 'Go'] },
    { label: 'Workflow', skills: ['Bun', 'Docker', 'Cloudflare', 'Linux', 'Figma'] }
] as const

const projects: readonly { name: string; description: string; href: Href; status?: string }[] = [
    {
        name: 'Skriuw',
        description: 'A Notion-like desktop app.',
        href: 'https://skriuw.com',
        status: 'Beta'
    },
    {
        name: 'DoraDB',
        description: 'A cross-platform database manager.',
        href: 'https://doradb.app',
        status: 'Beta'
    },
    {
        name: 'Kiekje',
        description: 'A screenshot tray app for KDE Plasma and Hyprland.',
        href: 'https://github.com/remcostoeten/kiekje',
        status: 'Alpha'
    },
    {
        name: 'npm packages',
        description:
            'use-shortcut, Auth Drawer and a few more, so I never have to build the same UI twice.',
        href: '/packages'
    }
]

const profiles = [
    { label: 'GitHub', href: site.links.github },
    { label: 'LinkedIn', href: site.links.linkedin },
    { label: 'X', href: site.links.x }
] as const

const ROW_STAGGER = ['pl-0', 'sm:pl-4', 'sm:pl-8', 'sm:pl-12'] as const

const ARROW_POST = 'stop-using-arrow-functions'

type SpecProps = {
    label: string
    children: React.ReactNode
}

function Spec({ label, children }: SpecProps) {
    return (
        <div className='grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 border-b border-dashed border-(--color-border-subtle) py-2 last:border-b-0'>
            <dt className='font-mono text-[10px] leading-5 tracking-[0.06em] text-muted-foreground uppercase'>
                {label}
            </dt>
            <dd className='text-[13px] leading-5 text-foreground'>{children}</dd>
        </div>
    )
}

type ProjectLinkProps = {
    href: Href
    children: React.ReactNode
}

function ProjectLink({ href, children }: ProjectLinkProps) {
    if (href.startsWith('/')) return <Link href={href}>{children}</Link>
    return (
        <a href={href} rel='noopener noreferrer' target='_blank'>
            {children}
        </a>
    )
}

export default function AboutPage() {
    const arrowPost = getPost(ARROW_POST)

    return (
        <>
            <script
                dangerouslySetInnerHTML={{ __html: personJsonLd('/about') }}
                type='application/ld+json'
            />
            <PageHeader
                lead='Dutch software engineer who started in graphic design and ended up ten years deep in front-end.'
                meta={`${site.jobTitle} · Netherlands`}
                title='About'
                trail={[{ href: '/about', label: 'About' }]}
            />
            <SectionBand />
            <section className='ps-sec' data-shown=''>
                <header className='ps-head'>
                    <h2>Remco Stoeten</h2>
                    <span className='ps-meta flex gap-3'>
                        {profiles.map((profile) => (
                            <a
                                className='ps-crumb'
                                href={profile.href}
                                key={profile.label}
                                rel='noopener noreferrer'
                                target='_blank'
                            >
                                {profile.label}
                            </a>
                        ))}
                    </span>
                </header>
                <div className='ps-body grid gap-8'>
                    <div className='grid gap-6 sm:grid-cols-[9rem_minmax(0,1fr)] sm:items-start'>
                        <figure className='relative w-36'>
                            <span aria-hidden='true' className='ps-marks' />
                            <Image
                                alt='Portrait of Remco Stoeten'
                                className='aspect-square w-full rounded-[3px] object-cover grayscale transition-[filter] duration-500 hover:grayscale-0'
                                height={224}
                                sizes='144px'
                                src='/about/remco-stoeten.webp'
                                width={224}
                            />
                            <figcaption className='mt-2 flex justify-between font-mono text-[9px] text-muted-foreground'>
                                <span>FIG. 01</span>
                                <span>1:1</span>
                            </figcaption>
                        </figure>
                        <dl>
                            <Spec label='Name'>Remco Stoeten</Spec>
                            <Spec label='Role'>{site.jobTitle}</Spec>
                            <Spec label='Based'>
                                Netherlands{' '}
                                <span className='font-mono text-[11px] text-muted-foreground'>
                                    52.84° N, 5.71° E
                                </span>
                            </Spec>
                            <Spec label='Trained as'>
                                Graphic designer, then ten years of front-end
                            </Spec>
                            <Spec label='Shipped for'>
                                E-commerce, SaaS, government, e-learning, film and TV, automotive
                            </Spec>
                            <Spec label='Codebases'>
                                Greenfield and legacy, so I&apos;ve seen my share of both
                            </Spec>
                            <Spec label='Day job'>NextGen Automotive Group</Spec>
                            <Spec label='Arrow functions'>
                                Against.
                                {arrowPost ? (
                                    <>
                                        {' '}
                                        See{' '}
                                        <Link
                                            className='underline decoration-foreground/25 underline-offset-3 transition-colors hover:decoration-foreground'
                                            href={`/blog/${arrowPost.slug}`}
                                        >
                                            the post
                                        </Link>
                                    </>
                                ) : null}
                            </Spec>
                        </dl>
                    </div>
                    <div className='ps-prose'>
                        <p>
                            Most of my work is React, TypeScript, and Next.js. I care about
                            interfaces that feel instant and type systems that actually pull their
                            weight. I hold unreasonably strong opinions about small things, like
                            whether you should ever write an arrow function.
                        </p>
                    </div>
                </div>
            </section>
            <SectionBand />
            <section className='ps-sec' data-shown=''>
                <header className='ps-head'>
                    <h2>What I&apos;m working on</h2>
                </header>
                <div className='ps-body space-y-5'>
                    <div className='ps-prose'>
                        <h3 className='!mt-0'>NextGen Automotive Group</h3>
                        <p>
                            By day, I work full-stack on customer portals and internal tooling for
                            the automotive business.
                        </p>
                        <p>The rest of the time I overengineer open source. I&apos;m in no rush.</p>
                    </div>
                    <div className='ps-card'>
                        <ul className='ps-card-in divide-y divide-(--color-border-subtle)'>
                            {projects.map((project) => (
                                <li
                                    className='grid gap-1 px-4 py-3 text-[13px] sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-x-4'
                                    key={project.name}
                                >
                                    <span className='flex items-baseline gap-2 text-foreground underline-offset-3 [&_a]:underline [&_a]:decoration-foreground/25 hover:[&_a]:decoration-foreground'>
                                        <ProjectLink href={project.href}>
                                            {project.name}
                                        </ProjectLink>
                                        {project.status ? (
                                            <span className='font-mono text-[11px] text-muted-foreground'>
                                                {project.status}
                                            </span>
                                        ) : null}
                                    </span>
                                    <span className='text-muted-foreground'>
                                        {project.description}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>
            <SectionBand />
            <section className='ps-sec' data-shown=''>
                <header className='ps-head'>
                    <h2>Tools I use</h2>
                </header>
                <div className='ps-body'>
                    <div className='grid gap-3 rounded-[8px] border border-(--color-border-subtle) bg-(--color-card-bg) p-4'>
                        {skillGroups.map((group, index) => (
                            <div
                                className={`grid gap-2 sm:grid-cols-[7rem_minmax(0,1fr)] sm:items-center sm:gap-3 ${ROW_STAGGER[index] ?? ''}`}
                                key={group.label}
                            >
                                <h3 className='font-mono text-[10px] tracking-[0.06em] text-muted-foreground uppercase'>
                                    {group.label}
                                </h3>
                                <ul
                                    aria-label={`${group.label} skills`}
                                    className='flex flex-wrap gap-1.5'
                                >
                                    {group.skills.map((skill) => (
                                        <li
                                            className='cursor-default rounded-[5px] border border-b-[3px] border-(--color-border-subtle) border-b-black/50 bg-(--color-page-bg) px-2.5 pt-1 pb-0.5 font-mono text-[12px] text-foreground/85 transition-[translate,border-bottom-width,background-color,color] duration-100 select-none hover:bg-(--color-project-card-inner) hover:text-foreground active:translate-y-[2px] active:border-b'
                                            key={skill}
                                        >
                                            {skill}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                    <p className='mt-3 font-mono text-[10px] text-muted-foreground'>
                        Rows staggered like a keyboard. Go on, press one.
                    </p>
                </div>
            </section>
            <SectionBand />
            <section className='ps-sec' data-shown=''>
                <header className='ps-head'>
                    <h2>Education</h2>
                    <span className='ps-meta'>2012 to 2016</span>
                </header>
                <div className='ps-body ps-prose'>
                    <h3 className='!mt-0'>Interactive Graphic Design, ROC Friese Poort</h3>
                    <p>
                        The final two years were interactive web design. That&apos;s where the code
                        took over.
                    </p>
                    <p>
                        More React and TypeScript on <Link href='/blog'>my blog</Link>, and the code
                        on{' '}
                        <a href={site.links.github} rel='noopener noreferrer' target='_blank'>
                            GitHub
                        </a>
                        .
                    </p>
                </div>
            </section>
        </>
    )
}
