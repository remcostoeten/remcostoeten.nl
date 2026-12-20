import { IntentLink } from '@/core/components/ui/intent-link'

const destinations = [
    { href: '/', label: 'Home', description: 'Profile, projects, experience and current work.' },
    {
        href: '/blog',
        label: 'Blog',
        description: 'Notes on React, TypeScript, Postgres and tooling.'
    },
    { href: '/packages', label: 'Packages', description: 'npm packages for React and TypeScript.' },
    {
        href: '/components',
        label: 'Components',
        description: 'Empty states and animated icons to copy.'
    },
    {
        href: '/tools',
        label: 'Tools',
        description: 'Small browser tools for JSON, text, maps and media.'
    },
    { href: '/about', label: 'About', description: 'Background, stack and education.' }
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
            </header>
            <div className='ps-body'>
                <div className='ps-card'>
                    <ul className='ps-card-in divide-y divide-(--color-border-subtle)'>
                        {destinations.map((destination) => (
                            <li key={destination.href}>
                                <IntentLink
                                    className='grid gap-1 px-4 py-3 text-[13px] text-muted-foreground transition-colors duration-150 outline-none hover:bg-(--color-button-bg-hover) focus-visible:bg-(--color-button-bg-hover) sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-x-4'
                                    href={destination.href}
                                >
                                    <span className='text-foreground'>{destination.label}</span>
                                    <span>{destination.description}</span>
                                </IntentLink>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    )
}
