import Link from 'next/link'

import { IntentLink } from '@/core/components/ui/intent-link'
import { SectionBand } from '@/core/components/ui/section-band'
import { cn } from '@/core/utils/cn'

import { Lighthouse } from './lighthouse'

type Crumb = {
    href: `/${string}`
    label: string
}

type StatusPageProps = {
    action: React.ReactNode
    art?: React.ReactNode
    children: React.ReactNode
    crumb: string
    lead: string
    lit?: boolean
    meta?: string
    parents?: readonly Crumb[]
    storm?: boolean
    title: string
}

/**
 * @name StatusPage
 * @description Layout of the not-found and error pages: breadcrumb, lighthouse scene, title, lead and action, with the sections below it as children. In a storm the lamp is out unless lit is set. With art, that drawing replaces the lighthouse and the text is centered below it.
 * @example <StatusPage action={<BackLink href="/" label="Back home" />} crumb="Not found" lead="There is no page at this address." meta="404" title="Page not found"><Destinations /></StatusPage>
 */
export function StatusPage({
    action,
    art,
    children,
    crumb,
    lead,
    meta,
    parents = [],
    storm = false,
    lit = !storm,
    title
}: StatusPageProps) {
    return (
        <div className='min-h-[calc(100dvh-40px-clamp(440px,38.26vw,572px))]'>
            <header className='ps-sec' data-shown=''>
                <div className='flex h-12 items-center justify-between px-6 font-mono text-[11px] text-muted-foreground'>
                    <nav aria-label='Breadcrumb'>
                        <ol className='flex items-center gap-1.5'>
                            <li>
                                <Link className='ps-crumb' href='/'>
                                    Home
                                </Link>
                            </li>
                            {parents.map((parent) => (
                                <li className='flex items-center gap-1.5' key={parent.href}>
                                    <span aria-hidden='true'>/</span>
                                    <IntentLink className='ps-crumb' href={parent.href}>
                                        {parent.label}
                                    </IntentLink>
                                </li>
                            ))}
                            <li className='flex items-center gap-1.5'>
                                <span aria-hidden='true'>/</span>
                                <span aria-current='page' className='text-foreground'>
                                    {crumb}
                                </span>
                            </li>
                        </ol>
                    </nav>
                    {meta ? (
                        <span className='flex items-center gap-2'>
                            <i
                                aria-hidden='true'
                                className='size-[5px] rounded-full bg-[rgb(var(--glare))]'
                            />
                            {meta}
                        </span>
                    ) : null}
                </div>
                {art ? (
                    <div className='sm:px-6'>{art}</div>
                ) : (
                    <div className='relative border-y border-(--color-border-subtle)'>
                        <Lighthouse
                            label={
                                storm
                                    ? 'The lighthouse in Frisia in the rain, with its lamp out'
                                    : 'A lighthouse in Frisia sweeping its beam over the IJsselmeer at night'
                            }
                            lit={lit}
                            storm={storm}
                        />
                        <div
                            aria-hidden='true'
                            className='pointer-events-none absolute inset-x-6 inset-y-0'
                        >
                            <i className='ps-marks' />
                        </div>
                        <p className='pointer-events-none absolute inset-x-6 bottom-3 flex justify-between font-mono text-[10px] leading-4 text-muted-foreground'>
                            <span>Frisia, north of NL</span>
                            <span>52.84° N, 5.71° E</span>
                        </p>
                    </div>
                )}
                <div className={cn('px-6', art ? 'pt-3 pb-9 text-center' : 'pt-8 pb-7')}>
                    <h1
                        className={cn(
                            'font-reckless text-[44px] leading-none font-light tracking-[-0.025em] text-balance',
                            storm ? 'sm:text-[60px]' : 'sm:text-[76px]'
                        )}
                    >
                        {title}
                    </h1>
                    <p aria-live='polite' className='mt-3 text-[15px] text-muted-foreground'>
                        {lead}
                    </p>
                    <div
                        className={cn(
                            'mt-5 flex flex-wrap items-center gap-4',
                            art && 'justify-center'
                        )}
                    >
                        {action}
                    </div>
                </div>
            </header>
            <SectionBand />
            {children}
        </div>
    )
}
