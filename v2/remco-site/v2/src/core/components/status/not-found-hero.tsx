import Link from 'next/link'

type Props = {
    art: React.ReactNode
}

const destinations = [
    { href: '/', label: 'Home' },
    { href: '/blog', label: 'Blog' },
    { href: '/tools', label: 'Tools' },
    { href: '/about', label: 'About' }
]

export function NotFoundHero({ art }: Props) {
    return (
        <section className='flex grow flex-col justify-center text-center'>
            <div className='relative max-h-[500px] grow basis-[240px] overflow-hidden'>{art}</div>
            <div className='px-6'>
                <h1 className='font-reckless text-3xl font-light tracking-tight text-balance md:text-4xl'>
                    Page not found
                </h1>
                <p className='mx-auto mt-2 text-[15px] leading-6 text-balance text-muted-foreground'>
                    There is no page at this address. It may have moved, or the link has a typo.
                </p>
                <nav
                    aria-label='Other destinations'
                    className='mt-2 flex flex-wrap justify-center gap-x-6 text-sm'
                >
                    {destinations.map(({ href, label }) => (
                        <Link
                            className='py-2 text-muted-foreground transition-colors duration-150 first:text-foreground hover:text-foreground focus-visible:text-foreground focus-visible:outline-none'
                            href={href}
                            key={href}
                        >
                            {label}
                        </Link>
                    ))}
                </nav>
            </div>
        </section>
    )
}
