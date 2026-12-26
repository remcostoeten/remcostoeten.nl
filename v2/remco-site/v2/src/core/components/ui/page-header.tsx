import Link from 'next/link'

import { cn } from '@/core/utils/cn'

import { IntentLink } from './intent-link'

type Crumb = {
    href: `/${string}`
    label: string
}

type Props = {
    title: string
    lead?: React.ReactNode
    meta?: React.ReactNode
    trail?: readonly Crumb[]
    art?: React.ReactNode
    entry?: React.ReactNode
}

/**
 * @name PageHeader
 * @description Top section of a subpage: breadcrumb back to home, serif title, optional meta and lead. With art, the title sits on the left and the art fills the right of the header.
 * With entry, a dictionary entry for the page's subject sits before the lead.
 * @example <PageHeader title="Blog" lead="Notes on building software." trail={[{ href: "/blog", label: "Blog" }]} />
 */
export function PageHeader({ title, lead, meta, trail = [], art, entry }: Props) {
    const repeatsTitle = trail.at(-1)?.label === title
    const crumbs = repeatsTitle ? trail.slice(0, -1) : trail

    const breadcrumb = (
        <nav aria-label='Breadcrumb' className='px-6 pt-6'>
            <ol className='flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-muted-foreground'>
                <li>
                    <Link className='ps-crumb' href='/'>
                        Home
                    </Link>
                </li>
                {crumbs.map((crumb, index) => (
                    <li className='flex items-center gap-1.5' key={crumb.href}>
                        <span aria-hidden='true'>/</span>
                        {!repeatsTitle && index === crumbs.length - 1 ? (
                            <span aria-current='page' className='text-foreground'>
                                {crumb.label}
                            </span>
                        ) : (
                            <IntentLink className='ps-crumb' href={crumb.href}>
                                {crumb.label}
                            </IntentLink>
                        )}
                    </li>
                ))}
            </ol>
        </nav>
    )

    if (art) {
        return (
            <header className='ps-sec' data-shown=''>
                {breadcrumb}
                <div className='relative mt-4 h-[420px] overflow-hidden md:h-[484px]'>
                    {art}
                    <div className='pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-(--color-page-bg) to-transparent' />
                    <h1 className='pointer-events-none absolute inset-x-0 bottom-0 px-6 pb-6 font-reckless text-[min(44px,12vw)] leading-[1.02] font-light tracking-[-0.025em] text-balance md:text-[76px]'>
                        {title}
                    </h1>
                </div>
                {entry}
                <div
                    className={cn(
                        'flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 px-6 pb-6',
                        entry ? 'pt-5' : 'pt-2'
                    )}
                >
                    {lead ? <p className='ps-lead m-0 max-w-[68ch] text-[15px]'>{lead}</p> : null}
                    {meta ? <p className='ps-meta'>{meta}</p> : null}
                </div>
            </header>
        )
    }

    return (
        <header className='ps-sec' data-shown=''>
            {breadcrumb}
            <div className='ps-head'>
                <h1 className='font-reckless text-[28px] leading-9 font-light tracking-[-0.01em] text-balance'>
                    {title}
                </h1>
                {meta ? <span className='ps-meta'>{meta}</span> : null}
            </div>
            {entry ? <div className='pt-5'>{entry}</div> : null}
            {lead ? (
                <div className='px-6 pt-5'>
                    <p className='ps-lead'>{lead}</p>
                </div>
            ) : null}
        </header>
    )
}
