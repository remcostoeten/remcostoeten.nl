import { IntentLink } from '@/core/components/ui/intent-link'

import { Glyph } from './glyph'

const pages = [
    {
        href: '/',
        label: 'Home',
        description: 'Profile, projects, experience and current work.',
        icon: 'M3 10l9-7 9 7v11h-7v-7h-4v7H3Z'
    },
    {
        href: '/blog',
        label: 'Blog',
        description: 'Notes on React, TypeScript, Postgres and tooling.',
        icon: 'M5 3h11l3 3v15H5ZM8 9h8M8 13h8M8 17h5'
    },
    {
        href: '/packages',
        label: 'Packages',
        description: 'npm packages for React and TypeScript.',
        icon: 'M12 2l9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5m-9 5v10M8 5l9 5'
    },
    {
        href: '/components',
        label: 'Components',
        description: 'Empty states and animated icons to copy.',
        icon: 'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z'
    },
    {
        href: '/tools',
        label: 'Tools',
        description: 'Small browser tools for JSON, text, maps and media.',
        icon: 'M3 7h5m5 0h8M3 17h9m5 0h4M8 5h5v4H8ZM12 15h5v4h-5Z'
    },
    {
        href: '/about',
        label: 'About',
        description: 'Background, stack and education.',
        icon: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 0 1 16 0Z'
    }
] as const

type Props = {
    title?: string
}

/**
 * @name Destinations
 * @description Section that links to the main parts of the site, used on the not-found and error pages.
 * @example <Destinations title="Go somewhere else" />
 */
export function Destinations({ title = 'Pages on this site' }: Props) {
    return (
        <section aria-labelledby='destinations' className='ps-sec' data-shown=''>
            <header className='ps-head'>
                <h2 id='destinations'>{title}</h2>
                <span className='ps-meta'>{String(pages.length).padStart(2, '0')}</span>
            </header>
            <div className='ps-body'>
                <div className='ps-card'>
                    <i aria-hidden='true' className='ps-marks' />
                    <ul className='ps-card-in divide-y divide-(--color-border-subtle)'>
                        {pages.map((page) => (
                            <li key={page.href}>
                                <IntentLink
                                    className='group/row grid grid-cols-[1rem_minmax(0,1fr)_0.875rem] items-center gap-x-3 gap-y-1 px-4 py-3 text-[13px] text-muted-foreground transition-colors duration-150 outline-none hover:bg-(--color-button-bg-hover) focus-visible:bg-(--color-button-bg-hover) sm:grid-cols-[1rem_6.25rem_minmax(0,1fr)_0.875rem]'
                                    href={page.href}
                                >
                                    <Glyph
                                        className='size-4 transition-colors duration-150 group-hover/row:text-foreground group-focus-visible/row:text-foreground'
                                        path={page.icon}
                                    />
                                    <span className='font-medium text-foreground'>
                                        {page.label}
                                    </span>
                                    <span className='col-start-2 row-start-2 sm:col-start-3 sm:row-start-1'>
                                        {page.description}
                                    </span>
                                    <Glyph
                                        className='col-start-3 row-start-1 size-3.5 opacity-60 transition duration-200 ease-(--ease-out-quint) group-hover/row:translate-x-[3px] group-hover/row:opacity-100 group-focus-visible/row:translate-x-[3px] group-focus-visible/row:opacity-100 sm:col-start-4'
                                        path='M4 12h16m-7-7 7 7-7 7'
                                    />
                                </IntentLink>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    )
}
