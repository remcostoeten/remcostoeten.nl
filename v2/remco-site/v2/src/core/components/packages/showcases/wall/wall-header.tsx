import Link from 'next/link'

import { IntentLink } from '@/core/components/ui/intent-link'
import { cn } from '@/core/utils/cn'

type Props = {
    name: string
    title: string
    framework: string
    color: string
    switched?: boolean
    aside?: React.ReactNode
    children: React.ReactNode
}

export const wallLinkClass =
    'text-foreground underline decoration-foreground/25 underline-offset-3 outline-none transition-colors duration-150 hover:decoration-foreground focus-visible:decoration-foreground'

export function WallHeader({
    name,
    title,
    framework,
    color,
    switched = false,
    aside,
    children
}: Props) {
    return (
        <header className='px-6 pt-6 pb-6'>
            <nav aria-label='Breadcrumb'>
                <ol className='flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground'>
                    <li>
                        <Link className='ps-crumb' href='/'>
                            Home
                        </Link>
                    </li>
                    <li className='flex gap-1.5'>
                        <span aria-hidden='true'>/</span>
                        <IntentLink className='ps-crumb' href='/components'>
                            Components
                        </IntentLink>
                    </li>
                    <li className='flex gap-1.5'>
                        <span aria-hidden='true'>/</span>
                        <span aria-current='page' className='text-foreground'>
                            {name}
                        </span>
                    </li>
                </ol>
            </nav>
            <div className='mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2'>
                <h1 className='font-reckless text-[28px] leading-9 font-light tracking-[-0.01em]'>
                    {title}{' '}
                    <span
                        className={cn(
                            'pk-ink inline-block font-mono text-[0.86em] tracking-[-0.04em] transition-[opacity,translate] duration-250 ease-(--ease-out-quint)',
                            color,
                            switched && 'starting:translate-y-1.5 starting:opacity-0'
                        )}
                        key={framework}
                    >
                        {framework}
                    </span>
                </h1>
                {aside}
            </div>
            <div
                className={cn(
                    'mt-3 max-w-[62ch] space-y-3 text-[13px] leading-[1.65] text-balance text-muted-foreground transition-opacity duration-200 ease-out',
                    switched && 'starting:opacity-0'
                )}
                key={framework}
            >
                {children}
            </div>
        </header>
    )
}
