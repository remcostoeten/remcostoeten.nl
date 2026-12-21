import Link from 'next/link'

import { ContactLink, ResumeLink } from './footer-links'

const pages = [
    { href: '/about', label: 'About' },
    { href: '/blog', label: 'Blog' },
    { href: '/packages', label: 'Packages' },
    { href: '/components', label: 'Components' },
    { href: '/tools', label: 'Tools' }
]

type Props = {
    className: string
}

/**
 * @name FooterNav
 * @description The links of the site footer, shared by every footer scene.
 * @example <FooterNav className='lm-links' />
 */
export function FooterNav({ className }: Props) {
    return (
        <span className={className}>
            <ContactLink />
            <ResumeLink />
            {pages.map((page) => (
                <Link href={page.href} key={page.href}>
                    {page.label}
                </Link>
            ))}
            <a href='https://github.com/remcostoeten' rel='noopener'>
                GitHub
            </a>
        </span>
    )
}
